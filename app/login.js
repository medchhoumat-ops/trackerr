import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { getSetting, clearUserSession, clearAllTransactions } from '../database';

export default function LoginScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [pin, setPin] = useState('');
    const [storedPin, setStoredPin] = useState('');

    useEffect(() => {
        loadUserProfile();
    }, []);

    const loadUserProfile = async () => {
        const savedName = await getSetting('user_name');
        const savedPin = await getSetting('user_pin');
        setName(savedName || 'User');
        setStoredPin(savedPin);
    };

    const handleLogin = () => {
        if (pin === storedPin) {
            router.replace('/(tabs)');
        } else {
            Alert.alert('Error', 'Incorrect PIN');
            setPin('');
        }
    };

    const handleReset = () => {
        const confirmReset = async () => {
            await clearAllTransactions();
            await clearUserSession();
            router.replace('/setup');
        };

        if (Platform.OS === 'web') {
            if (window.confirm("Start Over? This will delete all your data and create a new account.")) {
                confirmReset();
            }
        } else {
            Alert.alert(
                "Create New Account",
                "This will DELETE all your current data (transactions and settings). Are you sure?",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "Delete & Start Over", style: "destructive", onPress: confirmReset }
                ]
            );
        }
    };

    // ... UI Render (handled by previous tool call) ...
    // Note: I need to output the FULL file or target specific blocks carefully. 
    // The previous tool call only replaced the buttons.
    // This tool call logic is flawed because I need to replace the IMPORTS and the LOGIC blocks separately or use a larger REPLACE.
    // I will use a larger replacement for the top of the file.


    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{name.charAt(0)}</Text>
                    </View>
                    <Text style={styles.welcomeText}>Welcome back,</Text>
                    <Text style={styles.nameText}>{name}</Text>
                </View>

                <View style={styles.form}>
                    <Text style={styles.label}>Enter PIN</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="****"
                        value={pin}
                        onChangeText={setPin}
                        keyboardType="numeric"
                        maxLength={4}
                        secureTextEntry
                        autoFocus
                    />

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.buttonText}>Unlock</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={handleReset}
                        activeOpacity={0.6}
                    >
                        <Text style={styles.secondaryButtonText}>Create New Account</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    avatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    welcomeText: {
        fontSize: 16,
        color: '#6B7280',
        marginBottom: 4,
    },
    nameText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
    },
    form: {
        gap: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 4,
        textAlign: 'center',
    },
    input: {
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        padding: 16,
        fontSize: 24,
        color: '#111827',
        textAlign: 'center',
        letterSpacing: 8,
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: '#10B981',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 24,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButton: {
        marginTop: 16,
        padding: 12,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#10B981',
        fontSize: 16,
        fontWeight: '600',
    },
});
