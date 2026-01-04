import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, Image, StatusBar } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { getAllTransactions, deleteTransaction, getSetting, getMonthlyTotals } from '../../database';
import { groupTransactionsByDate, formatCurrency } from '../../utils/dateHelpers';
import TransactionItem from '../../components/TransactionItem';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../utils/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, Search, TrendingUp, TrendingDown, Plus } from 'lucide-react-native';

export default function HomeScreen() {
    const router = useRouter();
    const [transactions, setTransactions] = useState([]);
    const [groupedTransactions, setGroupedTransactions] = useState({});
    const [userName, setUserName] = useState('User');
    const [monthlySpent, setMonthlySpent] = useState(0);
    const [monthlyIncome, setMonthlyIncome] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        try {
            // Load transactions
            const allTransactions = await getAllTransactions();
            setTransactions(allTransactions);
            setGroupedTransactions(groupTransactionsByDate(allTransactions));

            // Load user name
            const name = await getSetting('user_name');
            if (name) setUserName(name);

            // Load monthly totals
            const totals = await getMonthlyTotals();
            setMonthlySpent(totals.expenses);
            setMonthlyIncome(totals.income);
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

    const totalBalance = monthlyIncome - monthlySpent;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <View style={styles.avatarRow}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{userName.charAt(0)}</Text>
                            </View>
                            <View>
                                <Text style={styles.greeting}>Hi {userName} 👋</Text>
                                <Text style={styles.subGreeting}>let's continue what left</Text>
                            </View>
                        </View>
                    </View>
                    <View style={styles.headerIcons}>
                        <TouchableOpacity style={styles.iconButton}>
                            <Search size={20} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton}>
                            <Bell size={20} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Main Card */}
                <LinearGradient
                    colors={[COLORS.lightGradientStart, COLORS.lightGradientEnd]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.balanceCard}
                >
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardLabel}>Total Balance</Text>
                        <TouchableOpacity style={styles.eyeButton}>
                            {/* Eye icon placeholder */}
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.balanceAmount}>{formatCurrency(totalBalance)}</Text>
                    <Text style={styles.balanceSubtitle}>+12% than last month</Text>

                    {/* Decorative shapes */}
                    <View style={styles.circle1} />
                    <View style={styles.circle2} />
                </LinearGradient>

                {/* Savings / Stats Row */}
                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: '#ECFDF5' }]}>
                            <TrendingUp size={20} color={COLORS.primary} />
                        </View>
                        <Text style={styles.statLabel}>Income</Text>
                        <Text style={styles.statAmount}>{formatCurrency(monthlyIncome)}</Text>
                    </View>
                    <View style={styles.statCard}>
                        <View style={[styles.statIcon, { backgroundColor: '#FEF2F2' }]}>
                            <TrendingDown size={20} color={COLORS.negative} />
                        </View>
                        <Text style={styles.statLabel}>Expenses</Text>
                        <Text style={styles.statAmount}>{formatCurrency(monthlySpent)}</Text>
                    </View>
                </View>

                {/* Recent Activity */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent activity</Text>
                    <TouchableOpacity>
                        {/* Optional 'See All' link */}
                    </TouchableOpacity>
                </View>

                {Object.keys(groupedTransactions).length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyTitle}>No recent activity</Text>
                        <Text style={styles.emptyText}>Tap + to add a transaction</Text>
                    </View>
                ) : (
                    <View style={styles.transactionsContainer}>
                        {Object.entries(groupedTransactions).map(([date, items]) => (
                            <View key={date}>
                                {/* Only show date header if it's not today/yesterday to keep it clean, 
                                    or style it very subtly like the image if desired. 
                                    The image shows list directly. We'll keep headers but make them subtle. */}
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
                <Plus size={32} color={COLORS.white} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 24,
    },
    avatarRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.darkAccent,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    greeting: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
    },
    subGreeting: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    headerIcons: {
        flexDirection: 'row',
        gap: 12,
    },
    iconButton: {
        padding: 8,
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
    },
    balanceCard: {
        borderRadius: 24,
        padding: 24,
        marginBottom: 24,
        position: 'relative',
        overflow: 'hidden',
        height: 180,
        justifyContent: 'center',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    cardLabel: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 16,
        fontWeight: '500',
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    balanceSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
    },
    circle1: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(255,255,255,0.1)',
        top: -80,
        right: -60,
    },
    circle2: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.1)',
        bottom: -40,
        left: 20,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 32,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff', // Or slightly off-white if needed
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statLabel: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    statAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
    },
    dateHeader: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary,
        marginBottom: 8,
        marginTop: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    transactionsContainer: {
        marginBottom: 20,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.textPrimary,
        marginBottom: 4,
    },
    emptyText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 90,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.textPrimary, // Black/Dark button from image
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
});
