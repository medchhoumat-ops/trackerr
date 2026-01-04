import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { setSetting } from '../database';

export default function SetupScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');

    const handleSetup = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Please enter your name');
            return;
        }
        if (pin.length !== 4) {
            Alert.alert('Error', 'PIN must be 4 digits');
            return;
        }
        if (pin !== confirmPin) {
            Alert.alert('Error', 'PINs do not match');
            return;
        }

        try {
            await setSetting('user_name', name.trim());
            await setSetting('user_pin', pin);
            router.replace('/(tabs)');
        } catch (error) {
            Alert.alert('Error', 'Failed to save settings');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Welcome!</Text>
                <Text style={styles.subtitle}>Let's set up your profile</Text>

                <View style={styles.form}>
                    <Text style={styles.label}>Your Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your name"
                        value={name}
                        onChangeText={setName}
                        autoCorrect={false}
                    />

                    <Text style={styles.label}>Create PIN (4 digits)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="****"
                        value={pin}
                        onChangeText={setPin}
                        keyboardType="numeric"
                        maxLength={4}
                        secureTextEntry
                    />

                    <Text style={styles.label}>Confirm PIN</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="****"
                        value={confirmPin}
                        onChangeText={setConfirmPin}
                        keyboardType="numeric"
                        maxLength={4}
                        secureTextEntry
                    />

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleSetup}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.buttonText}>Get Started</Text>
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
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#10B981',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
        marginBottom: 40,
        textAlign: 'center',
    },
    form: {
        gap: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 4,
    },
    input: {
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#111827',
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
});
