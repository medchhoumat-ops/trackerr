import { Tabs, useRouter } from 'expo-router';
import { TouchableOpacity, Platform, Alert, Text, View } from 'react-native';
import { COLORS } from '../../utils/colors';
import { clearUserSession } from '../../database';
import { Home, PieChart, Settings } from 'lucide-react-native';

export default function TabLayout() {
    const router = useRouter();

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            // On web, we likely want to just route to login to "lock" the view.
            router.replace('/login');
        } else {
            Alert.alert(
                "Lock App",
                "Are you sure you want to lock the app?",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Lock",
                        style: "default",
                        onPress: async () => {
                            // Just navigate to Login to "lock"
                            router.replace('/login');
                        }
                    }
                ]
            );
        }
    };

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: '#9CA3AF',
                tabBarStyle: {
                    backgroundColor: COLORS.white,
                    borderTopWidth: 1,
                    borderTopColor: '#F3F4F6',
                    height: Platform.OS === 'ios' ? 88 : 65,
                    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
                    paddingTop: 10,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                    marginTop: -4,
                },
                headerStyle: {
                    backgroundColor: COLORS.white,
                    shadowColor: 'transparent',
                    elevation: 0,
                    borderBottomWidth: 1,
                    borderBottomColor: '#F3F4F6',
                },
                headerTintColor: COLORS.textPrimary,
                headerTitleStyle: {
                    fontWeight: 'bold',
                    fontSize: 18,
                    color: COLORS.textPrimary,
                },
                headerRight: () => (
                    <TouchableOpacity onPress={handleLogout} style={{ marginRight: 16 }}>
                        <Text style={{ color: COLORS.textSecondary, fontWeight: '500', fontSize: 14 }}>Log out</Text>
                    </TouchableOpacity>
                ),
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Overview',
                    tabBarLabel: 'Home',
                    tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
                }}
            />
            <Tabs.Screen
                name="stats"
                options={{
                    title: 'Analytics',
                    tabBarLabel: 'Stats',
                    tabBarIcon: ({ color, size }) => <PieChart size={size} color={color} />,
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarLabel: 'Settings',
                    tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
                }}
            />
        </Tabs>
    );
}
