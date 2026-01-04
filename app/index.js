import { View, ActivityIndicator, StyleSheet, Image, Text } from 'react-native';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { getSetting, initDatabase } from '../database';

export default function SplashScreen() {
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        // Ensure DB is ready
        await initDatabase();

        // Check for user profile
        const pin = await getSetting('user_pin');

        // Add a small delay for better UX (so the splash doesn't flash too fast)
        setTimeout(() => {
            if (pin) {
                // User has a profile -> Go to Login
                router.replace('/login');
            } else {
                // No profile -> Go to Setup
                router.replace('/setup');
            }
        }, 1000);
    };

    return (
        <View style={styles.container}>
            <Image
                source={require('../assets/icon.png')}
                style={styles.logo}
                resizeMode="contain"
            />
            <Text style={styles.appName}>Spending Tracker</Text>
            <ActivityIndicator size="large" color="#10B981" style={styles.loader} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 24,
    },
    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 48,
    },
    loader: {
        marginTop: 20,
    },
});
