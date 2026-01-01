import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { getAllTransactions, deleteTransaction, getSetting, getMonthlyTotals } from '../../database';
import { groupTransactionsByDate } from '../../utils/dateHelpers';
import BudgetProgressBar from '../../components/BudgetProgressBar';
import TransactionItem from '../../components/TransactionItem';
import { useFocusEffect } from '@react-navigation/native';

export default function HomeScreen() {
    const router = useRouter();
    const [transactions, setTransactions] = useState([]);
    const [groupedTransactions, setGroupedTransactions] = useState({});
    const [budget, setBudget] = useState(0);
    const [monthlySpent, setMonthlySpent] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        try {
            // Load transactions
            const allTransactions = await getAllTransactions();
            setTransactions(allTransactions);
            setGroupedTransactions(groupTransactionsByDate(allTransactions));

            // Load budget
            const savedBudget = await getSetting('monthly_budget');
            setBudget(savedBudget ? parseFloat(savedBudget) : 0);

            // Load monthly totals
            const totals = await getMonthlyTotals();
            setMonthlySpent(totals.expenses);
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const handleDelete = async (id) => {
        const success = await deleteTransaction(id);
        if (success) {
            await loadData();
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <BudgetProgressBar spent={monthlySpent} budget={budget} />

                {Object.keys(groupedTransactions).length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyTitle}>No transactions yet</Text>
                        <Text style={styles.emptyText}>Tap the + button to add your first transaction</Text>
                    </View>
                ) : (
                    <View style={styles.transactionsContainer}>
                        {Object.entries(groupedTransactions).map(([date, items]) => (
                            <View key={date} style={styles.dateGroup}>
                                <Text style={styles.dateHeader}>{date}</Text>
                                {items.map((transaction) => (
                                    <TransactionItem
                                        key={transaction.id}
                                        transaction={transaction}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </View>
                        ))}
                    </View>
                )}

                <View style={{ height: 100 }} />
            </ScrollView>

            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/add-transaction')}
                activeOpacity={0.8}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollView: {
        flex: 1,
    },
    transactionsContainer: {
        marginTop: 8,
    },
    dateGroup: {
        marginBottom: 16,
    },
    dateHeader: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6B7280',
        marginLeft: 16,
        marginBottom: 8,
        marginTop: 8,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabText: {
        fontSize: 32,
        color: '#fff',
        fontWeight: 'bold',
    },
});
