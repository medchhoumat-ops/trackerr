import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { getCategoryById } from '../utils/categories';
import { formatCurrency } from '../utils/dateHelpers';

export default function TransactionItem({ transaction, onDelete }) {
    const category = getCategoryById(transaction.category, transaction.type);

    const handleLongPress = () => {
        Alert.alert(
            'Delete Transaction',
            'Are you sure you want to delete this transaction?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => onDelete(transaction.id)
                },
            ]
        );
    };

    return (
        <TouchableOpacity
            style={styles.container}
            onLongPress={handleLongPress}
            activeOpacity={0.7}
        >
            <View style={[styles.iconContainer, { backgroundColor: category.color + '20' }]}>
                <Text style={[styles.iconText, { color: category.color }]}>
                    {category.name.charAt(0)}
                </Text>
            </View>

            <View style={styles.details}>
                <Text style={styles.category}>{category.name}</Text>
                {transaction.note ? (
                    <Text style={styles.note} numberOfLines={1}>{transaction.note}</Text>
                ) : null}
            </View>

            <Text style={[
                styles.amount,
                { color: transaction.type === 'expense' ? '#EF4444' : '#10B981' }
            ]}>
                {transaction.type === 'expense' ? '-' : '+'}{formatCurrency(transaction.amount)}
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 4,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    iconText: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    details: {
        flex: 1,
    },
    category: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 2,
    },
    note: {
        fontSize: 14,
        color: '#6B7280',
    },
    amount: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
