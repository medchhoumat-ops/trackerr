import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

let db = null;
let isInitialized = false;

// Check if we're on web
const isWeb = Platform.OS === 'web';

// Initialize database
export const initDatabase = async () => {
    if (isInitialized) {
        return true;
    }

    try {
        if (isWeb) {
            // Web: use localStorage
            if (!localStorage.getItem('spending_tracker_transactions')) {
                localStorage.setItem('spending_tracker_transactions', JSON.stringify([]));
            }
            if (!localStorage.getItem('spending_tracker_settings')) {
                localStorage.setItem('spending_tracker_settings', JSON.stringify({}));
            }
        } else {
            // Mobile: use SQLite
            db = await SQLite.openDatabaseAsync('spendingtracker.db');

            await db.execAsync(`
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          amount REAL NOT NULL,
          type TEXT NOT NULL,
          category TEXT NOT NULL,
          note TEXT,
          date TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await db.execAsync(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);
        }

        isInitialized = true;
        console.log('Database initialized successfully');
        return true;
    } catch (error) {
        console.error('Error initializing database:', error);
        isInitialized = false;
        return false;
    }
};

// Transaction CRUD operations
export const addTransaction = async (transaction) => {
    try {
        await initDatabase();

        if (isWeb) {
            const transactions = JSON.parse(localStorage.getItem('spending_tracker_transactions') || '[]');
            const newTransaction = {
                ...transaction,
                id: Date.now(),
                created_at: new Date().toISOString(),
            };
            transactions.push(newTransaction);
            localStorage.setItem('spending_tracker_transactions', JSON.stringify(transactions));
            return newTransaction.id;
        } else {
            const result = await db.runAsync(
                'INSERT INTO transactions (amount, type, category, note, date) VALUES (?, ?, ?, ?, ?)',
                [transaction.amount, transaction.type, transaction.category, transaction.note || '', transaction.date]
            );
            return result.lastInsertRowId;
        }
    } catch (error) {
        console.error('Error adding transaction:', error);
        throw error;
    }
};

export const getAllTransactions = async () => {
    try {
        await initDatabase();

        if (isWeb) {
            const transactions = JSON.parse(localStorage.getItem('spending_tracker_transactions') || '[]');
            return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else {
            const transactions = await db.getAllAsync('SELECT * FROM transactions ORDER BY date DESC, created_at DESC');
            return transactions;
        }
    } catch (error) {
        console.error('Error getting transactions:', error);
        return [];
    }
};

export const getTransactionsByMonth = async (startDate, endDate) => {
    try {
        await initDatabase();

        if (isWeb) {
            const transactions = JSON.parse(localStorage.getItem('spending_tracker_transactions') || '[]');
            return transactions.filter(t => {
                const date = new Date(t.date);
                return date >= startDate && date <= endDate;
            }).sort((a, b) => new Date(b.date) - new Date(a.date));
        } else {
            const transactions = await db.getAllAsync(
                'SELECT * FROM transactions WHERE date >= ? AND date <= ? ORDER BY date DESC',
                [startDate.toISOString(), endDate.toISOString()]
            );
            return transactions;
        }
    } catch (error) {
        console.error('Error getting transactions by month:', error);
        return [];
    }
};

export const deleteTransaction = async (id) => {
    try {
        await initDatabase();

        if (isWeb) {
            const transactions = JSON.parse(localStorage.getItem('spending_tracker_transactions') || '[]');
            const filtered = transactions.filter(t => t.id !== id);
            localStorage.setItem('spending_tracker_transactions', JSON.stringify(filtered));
            return true;
        } else {
            await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
            return true;
        }
    } catch (error) {
        console.error('Error deleting transaction:', error);
        return false;
    }
};

export const clearAllTransactions = async () => {
    try {
        await initDatabase();

        if (isWeb) {
            localStorage.setItem('spending_tracker_transactions', JSON.stringify([]));
            return true;
        } else {
            await db.runAsync('DELETE FROM transactions');
            return true;
        }
    } catch (error) {
        console.error('Error clearing transactions:', error);
        return false;
    }
};

// Settings operations
export const getSetting = async (key) => {
    try {
        await initDatabase();

        if (isWeb) {
            const settings = JSON.parse(localStorage.getItem('spending_tracker_settings') || '{}');
            return settings[key] || null;
        } else {
            const result = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', [key]);
            return result ? result.value : null;
        }
    } catch (error) {
        console.error('Error getting setting:', error);
        return null;
    }
};

export const setSetting = async (key, value) => {
    try {
        await initDatabase();

        if (isWeb) {
            const settings = JSON.parse(localStorage.getItem('spending_tracker_settings') || '{}');
            settings[key] = value;
            localStorage.setItem('spending_tracker_settings', JSON.stringify(settings));
            return true;
        } else {
            await db.runAsync(
                'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
                [key, value]
            );
            return true;
        }
    } catch (error) {
        console.error('Error setting value:', error);
        return false;
    }
};

// Calculate monthly totals
export const getMonthlyTotals = async () => {
    try {
        await initDatabase();
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        if (isWeb) {
            const transactions = await getTransactionsByMonth(startOfMonth, endOfMonth);
            const expenses = transactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
            const income = transactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
            return { expenses, income };
        } else {
            const startISO = startOfMonth.toISOString();
            const endISO = endOfMonth.toISOString();

            const expenses = await db.getFirstAsync(
                'SELECT SUM(amount) as total FROM transactions WHERE type = ? AND date >= ? AND date <= ?',
                ['expense', startISO, endISO]
            );

            const income = await db.getFirstAsync(
                'SELECT SUM(amount) as total FROM transactions WHERE type = ? AND date >= ? AND date <= ?',
                ['income', startISO, endISO]
            );

            return {
                expenses: expenses?.total || 0,
                income: income?.total || 0,
            };
        }
    } catch (error) {
        console.error('Error getting monthly totals:', error);
        return { expenses: 0, income: 0 };
    }
};

// Get spending by category for current month
export const getSpendingByCategory = async () => {
    try {
        await initDatabase();
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        if (isWeb) {
            const transactions = await getTransactionsByMonth(startOfMonth, endOfMonth);
            const expenses = transactions.filter(t => t.type === 'expense');
            const categoryTotals = {};
            expenses.forEach(t => {
                if (!categoryTotals[t.category]) {
                    categoryTotals[t.category] = 0;
                }
                categoryTotals[t.category] += t.amount;
            });
            return Object.entries(categoryTotals).map(([category, total]) => ({
                category,
                total,
            }));
        } else {
            const startISO = startOfMonth.toISOString();
            const endISO = endOfMonth.toISOString();

            const result = await db.getAllAsync(
                'SELECT category, SUM(amount) as total FROM transactions WHERE type = ? AND date >= ? AND date <= ? GROUP BY category',
                ['expense', startISO, endISO]
            );
            return result;
        }
    } catch (error) {
        console.error('Error getting spending by category:', error);
        return [];
    }
};

export const clearUserSession = async () => {
    try {
        await initDatabase();
        if (isWeb) {
            localStorage.removeItem('spending_tracker_settings');
            // Re-initialize empty settings
            localStorage.setItem('spending_tracker_settings', JSON.stringify({}));
            return true;
        } else {
            await db.runAsync('DELETE FROM settings WHERE key IN (?, ?)', ['user_name', 'user_pin']);
            return true;
        }
    } catch (error) {
        console.error('Error clearing session:', error);
        return false;
    }
};
