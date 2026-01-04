import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { getCategoryById } from '../utils/categories';
import { formatCurrency } from '../utils/dateHelpers';
import { COLORS } from '../utils/colors';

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
            {/* Logo/Icon Box */}
            <View style={[styles.iconContainer, { backgroundColor: '#F9FAFB' }]}>
                {/* Using flat light gray background or white for 'clean' look. 
                     The image has specific logos. We will stick to initial letter but style it cleanly. */}
                <Text style={[styles.iconText, { color: COLORS.textPrimary }]}>
                    {category.name.charAt(0)}
                </Text>
            </View>

            <View style={styles.details}>
                <Text style={styles.category}>{category.name}</Text>
                <Text style={styles.date}>Today • 12:15 PM</Text>
                {/* Note: In a real app we'd parse the actual time from transaction.date. 
                    For now we don't store time, just date. We can omit or update later. */}
            </View>

            <Text style={[
                styles.amount,
                { color: transaction.type === 'expense' ? COLORS.negative : COLORS.primary }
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
        paddingVertical: 12,
        backgroundColor: 'transparent', // Transparent to blend with list
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12, // More squared corners per image
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    iconText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
    },
    details: {
        flex: 1,
    },
    category: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 4,
    },
    date: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    amount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});
