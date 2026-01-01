import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { selectUser, setMockUser, checkAuthState } from '../store/slices/authSlice';

// Placeholder Screens
import HomeScreen from '../screens/dashboard/HomeScreen';
import AddTransactionScreen from '../screens/transactions/AddTransactionScreen';
import TransactionsScreen from '../screens/transactions/TransactionsScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import BudgetListScreen from '../screens/budgets/BudgetListScreen';
import AddBudgetScreen from '../screens/budgets/AddBudgetScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import GoalListScreen from '../screens/goals/GoalListScreen';
import AddGoalScreen from '../screens/goals/AddGoalScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;
                    if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
                    else if (route.name === 'Analytics') iconName = focused ? 'bar-chart' : 'bar-chart-outline';
                    // else if (route.name === 'Budget') iconName = focused ? 'wallet' : 'wallet-outline';
                    else if (route.name === 'Budgets') iconName = focused ? 'wallet' : 'wallet-outline';
                    else if (route.name === 'Settings') iconName = focused ? 'settings' : 'settings-outline';
                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                headerShown: false
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Analytics" component={AnalyticsScreen} />
            <Tab.Screen name="Budgets" component={BudgetListScreen} />
            <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
    );
}

export default function AppNavigator() {
    const user = useSelector(selectUser);
    const dispatch = useDispatch();

    // TEMPORARY: If you want to force mock login for dev without firebase
    // Uncomment this to login automatically
    /*
    useEffect(() => {
        if (!user) {
           dispatch(setMockUser({ uid: 'mock', email: 'mock@test.com' }));
        }
    }, []);
    */

    // Check for persisted user
    useEffect(() => {
        dispatch(checkAuthState());
    }, []);

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    <>
                        <Stack.Screen name="Main" component={MainTabNavigator} />
                        <Stack.Screen name="AddTransaction" component={AddTransactionScreen} options={{ presentation: 'modal', headerShown: true, title: 'Add Transaction' }} />
                        <Stack.Screen name="Transactions" component={TransactionsScreen} />
                        <Stack.Screen name="AddBudget" component={AddBudgetScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="GoalList" component={GoalListScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="AddGoal" component={AddGoalScreen} options={{ headerShown: false }} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Register" component={RegisterScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

