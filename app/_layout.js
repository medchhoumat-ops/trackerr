import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { initDatabase } from '../database';

export default function RootLayout() {
    useEffect(() => {
        // Initialize database when app starts
        initDatabase();
    }, []);

    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="setup" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen
                name="add-transaction"
                options={{
                    presentation: 'modal',
                    title: 'Add Transaction',
                    headerStyle: {
                        backgroundColor: '#fff',
                    },
                    headerTintColor: '#000',
                }}
            />
        </Stack>
    );
}
