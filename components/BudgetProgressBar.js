import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '../utils/dateHelpers';

export default function BudgetProgressBar({ spent, budget }) {
    const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
    const remaining = Math.max(budget - spent, 0);

    // Determine color based on percentage
    let progressColor = '#10B981'; // Green
    if (percentage > 90) {
        progressColor = '#EF4444'; // Red
    } else if (percentage > 70) {
        progressColor = '#F59E0B'; // Orange
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Monthly Budget</Text>
                <Text style={styles.percentage}>{percentage.toFixed(0)}%</Text>
            </View>

            <View style={styles.progressBarContainer}>
                <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: progressColor }]} />
            </View>

            <View style={styles.footer}>
                <View>
                    <Text style={styles.label}>Spent</Text>
                    <Text style={[styles.amount, { color: '#EF4444' }]}>{formatCurrency(spent)}</Text>
                </View>
                <View style={styles.rightAlign}>
                    <Text style={styles.label}>Budget</Text>
                    <Text style={styles.amount}>{formatCurrency(budget)}</Text>
                </View>
            </View>

            <Text style={styles.remaining}>
                {formatCurrency(remaining)} remaining
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        padding: 20,
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 8,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
    },
    percentage: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#6B7280',
    },
    progressBarContainer: {
        height: 12,
        backgroundColor: '#F3F4F6',
        borderRadius: 6,
        overflow: 'hidden',
        marginBottom: 16,
    },
    progressBar: {
        height: '100%',
        borderRadius: 6,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    rightAlign: {
        alignItems: 'flex-end',
    },
    label: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 4,
    },
    amount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    remaining: {
        fontSize: 14,
        color: '#10B981',
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 4,
    },
});
