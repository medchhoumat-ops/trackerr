import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { addTransaction } from '../database';
import CategoryPicker from '../components/CategoryPicker';

export default function AddTransactionScreen() {
    const router = useRouter();
    const [type, setType] = useState('expense');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState(null);
    const [note, setNote] = useState('');
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);

    const handleSave = async () => {
        // Validation
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0');
            return;
        }

        if (!category) {
            Alert.alert('Missing Category', 'Please select a category');
            return;
        }

        try {
            await addTransaction({
                amount: parseFloat(amount),
                type,
                category: category.id,
                note: note.trim(),
                date: new Date().toISOString(),
            });

            router.back();
        } catch (error) {
            Alert.alert('Error', 'Failed to save transaction. Please try again.');
            console.error('Error saving transaction:', error);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView}>
                {/* Type Tabs */}
                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, type === 'expense' && styles.tabActive]}
                        onPress={() => {
                            setType('expense');
                            setCategory(null);
                        }}
                    >
                        <Text style={[styles.tabText, type === 'expense' && styles.tabTextActive]}>
                            Expense
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, type === 'income' && styles.tabActive]}
                        onPress={() => {
                            setType('income');
                            setCategory(null);
                        }}
                    >
                        <Text style={[styles.tabText, type === 'income' && styles.tabTextActive]}>
                            Income
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Amount Input */}
                <View style={styles.section}>
                    <Text style={styles.label}>Amount</Text>
                    <View style={styles.amountContainer}>
                        <Text style={styles.currencySymbol}>$</Text>
                        <TextInput
                            style={styles.amountInput}
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="decimal-pad"
                            placeholder="0.00"
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>
                </View>

                {/* Category Picker */}
                <View style={styles.section}>
                    <Text style={styles.label}>Category</Text>
                    <TouchableOpacity
                        style={styles.categoryButton}
                        onPress={() => setShowCategoryPicker(true)}
                    >
                        <Text style={[styles.categoryButtonText, !category && styles.placeholderText]}>
                            {category ? category.name : 'Select a category'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Note Input */}
                <View style={styles.section}>
                    <Text style={styles.label}>Note (Optional)</Text>
                    <TextInput
                        style={styles.noteInput}
                        value={note}
                        onChangeText={setNote}
                        placeholder="Add a note..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={3}
                    />
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: type === 'expense' ? '#EF4444' : '#10B981' }]}
                    onPress={handleSave}
                >
                    <Text style={styles.saveButtonText}>Save Transaction</Text>
                </TouchableOpacity>

                {/* Cancel Button */}
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
            </ScrollView>

            <CategoryPicker
                visible={showCategoryPicker}
                onClose={() => setShowCategoryPicker(false)}
                onSelect={setCategory}
                type={type}
            />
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
    tabs: {
        flexDirection: 'row',
        backgroundColor: '#E5E7EB',
        margin: 16,
        borderRadius: 12,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 8,
    },
    tabActive: {
        backgroundColor: '#fff',
    },
    tabText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6B7280',
    },
    tabTextActive: {
        color: '#111827',
    },
    section: {
        marginHorizontal: 16,
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 2,
        borderColor: '#E5E7EB',
    },
    currencySymbol: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#111827',
        marginRight: 8,
    },
    amountInput: {
        flex: 1,
        fontSize: 32,
        fontWeight: 'bold',
        color: '#111827',
        paddingVertical: 16,
    },
    categoryButton: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        borderWidth: 2,
        borderColor: '#E5E7EB',
    },
    categoryButtonText: {
        fontSize: 16,
        color: '#111827',
    },
    placeholderText: {
        color: '#9CA3AF',
    },
    noteInput: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#111827',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        minHeight: 100,
        textAlignVertical: 'top',
    },
    saveButton: {
        marginHorizontal: 16,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    saveButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    cancelButton: {
        marginHorizontal: 16,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        marginBottom: 32,
    },
    cancelButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#6B7280',
    },
});
