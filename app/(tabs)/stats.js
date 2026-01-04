import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { useState, useEffect } from 'react';
import { PieChart } from 'react-native-chart-kit';
import { getSpendingByCategory } from '../../database';
import { getCategoryById } from '../../utils/categories';
import { formatCurrency } from '../../utils/dateHelpers';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { COLORS } from '../../utils/colors';

export default function StatsScreen() {
    const [categoryData, setCategoryData] = useState([]);
    const [totalSpent, setTotalSpent] = useState(0);

    const loadStats = async () => {
        try {
            const data = await getSpendingByCategory();

            if (data.length === 0) {
                setCategoryData([]);
                setTotalSpent(0);
                return;
            }

            const total = data.reduce((sum, item) => sum + item.total, 0);
            setTotalSpent(total);

            const chartData = data.map((item) => {
                const category = getCategoryById(item.category, 'expense');
                return {
                    name: category.name,
                    amount: item.total,
                    color: category.color,
                    legendFontColor: COLORS.textSecondary,
                    legendFontSize: 14,
                };
            });

            setCategoryData(chartData);
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [])
    );

    const screenWidth = Dimensions.get('window').width;

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Monthly Spending</Text>
                <Text style={styles.total}>{formatCurrency(totalSpent)}</Text>
            </View>

            {categoryData.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>No expenses yet</Text>
                    <Text style={styles.emptyText}>Start adding expenses to see your spending breakdown</Text>
                </View>
            ) : (
                <>
                    <View style={styles.chartContainer}>
                        <PieChart
                            data={categoryData}
                            width={screenWidth - 32}
                            height={220}
                            chartConfig={{
                                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            }}
                            accessor="amount"
                            backgroundColor="transparent"
                            paddingLeft="15"
                            absolute
                        />
                    </View>

                    <View style={styles.categoriesContainer}>
                        <Text style={styles.categoriesTitle}>Breakdown by Category</Text>
                        {categoryData.map((item, index) => {
                            const percentage = ((item.amount / totalSpent) * 100).toFixed(1);
                            return (
                                <View key={index} style={styles.categoryRow}>
                                    <View style={styles.categoryLeft}>
                                        <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                                        <Text style={styles.categoryName}>{item.name}</Text>
                                    </View>
                                    <View style={styles.categoryRight}>
                                        <Text style={styles.categoryAmount}>{formatCurrency(item.amount)}</Text>
                                        <Text style={styles.categoryPercentage}>{percentage}%</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </>
            )}

            <View style={{ height: 100 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        backgroundColor: COLORS.white,
        padding: 20,
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    title: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    total: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.negative,
    },
    chartContainer: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    categoriesContainer: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 16,
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    categoriesTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 16,
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    categoryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12,
    },
    categoryName: {
        fontSize: 16,
        color: COLORS.textPrimary,
        fontWeight: '500',
    },
    categoryRight: {
        alignItems: 'flex-end',
    },
    categoryAmount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: 2,
    },
    categoryPercentage: {
        fontSize: 14,
        color: COLORS.textSecondary,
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
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
});
