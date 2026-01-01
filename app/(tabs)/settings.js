import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { getSetting, setSetting, clearAllTransactions } from '../../database';
import { formatCurrency } from '../../utils/dateHelpers';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

export default function SettingsScreen() {
    const [budget, setBudget] = useState('');
    const [savedBudget, setSavedBudget] = useState(0);

    const loadSettings = async () => {
        const savedBudgetValue = await getSetting('monthly_budget');
        if (savedBudgetValue) {
            setSavedBudget(parseFloat(savedBudgetValue));
            setBudget(savedBudgetValue);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadSettings();
        }, [])
    );

    const handleSaveBudget = async () => {
        if (!budget || parseFloat(budget) <= 0) {
            Alert.alert('Invalid Budget', 'Please enter a valid budget amount greater than 0');
            return;
        }

        const success = await setSetting('monthly_budget', budget);
        if (success) {
            setSavedBudget(parseFloat(budget));
            Alert.alert('Success', 'Monthly budget saved successfully');
        } else {
            Alert.alert('Error', 'Failed to save budget. Please try again.');
        }
    };

    const handleClearData = () => {
        Alert.alert(
            'Clear All Data',
            'Are you sure you want to delete all transactions? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete All',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await clearAllTransactions();
                        if (success) {
                            Alert.alert('Success', 'All transactions have been deleted');
                        } else {
                            Alert.alert('Error', 'Failed to clear data. Please try again.');
                        }
                    },
                },
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            {/* Budget Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Monthly Budget</Text>

                {savedBudget > 0 && (
                    <View style={styles.currentBudget}>
                        <Text style={styles.currentBudgetLabel}>Current Budget</Text>
                        <Text style={styles.currentBudgetAmount}>{formatCurrency(savedBudget)}</Text>
                    </View>
                )}

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Set New Budget</Text>
                    <View style={styles.amountContainer}>
                        <Text style={styles.currencySymbol}>$</Text>
                        <TextInput
                            style={styles.input}
                            value={budget}
                            onChangeText={setBudget}
                            keyboardType="decimal-pad"
                            placeholder="0.00"
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveBudget}>
                    <Text style={styles.saveButtonText}>Save Budget</Text>
                </TouchableOpacity>
            </View>

            {/* Data Management Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Data Management</Text>

                <TouchableOpacity style={styles.dangerButton} onPress={handleClearData}>
                    <Text style={styles.dangerButtonText}>Clear All Data</Text>
                </TouchableOpacity>

                <Text style={styles.warningText}>
                    This will permanently delete all your transactions. This action cannot be undone.
                </Text>
            </View>

            {/* App Info Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>App Version</Text>
                    <Text style={styles.infoValue}>1.0.0</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Platform</Text>
                    <Text style={styles.infoValue}>Expo</Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    section: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 16,
    },
    currentBudget: {
        backgroundColor: '#F0FDF4',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        alignItems: 'center',
    },
    currentBudgetLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 4,
    },
    currentBudgetAmount: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#10B981',
    },
    inputContainer: {
        marginBottom: 16,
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
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 2,
        borderColor: '#E5E7EB',
    },
    currencySymbol: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        paddingVertical: 12,
    },
    saveButton: {
        backgroundColor: '#10B981',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    dangerButton: {
        backgroundColor: '#FEE2E2',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#EF4444',
    },
    dangerButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#EF4444',
    },
    warningText: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 12,
        textAlign: 'center',
        lineHeight: 20,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    infoLabel: {
        fontSize: 16,
        color: '#6B7280',
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
    },
});
