import React, { useState, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { addNewTransaction, selectIncomeExpenseTotals } from '../../store/slices/transactionsSlice';

const EXPENSE_CATEGORIES = [
    { id: 'Food', icon: 'fast-food' },
    { id: 'Transport', icon: 'car' },
    { id: 'Rent', icon: 'home' },
    { id: 'Shopping', icon: 'cart' },
    { id: 'Health', icon: 'fitness' },
    { id: 'Bills', icon: 'receipt' },
    { id: 'Entertainment', icon: 'game-controller' },
    { id: 'Education', icon: 'school' },
    { id: 'Travel', icon: 'airplane' },
    { id: 'Others', icon: 'ellipsis-horizontal' },
];

const INCOME_CATEGORIES = [
    { id: 'Salary', icon: 'cash' },
    { id: 'Business', icon: 'briefcase' },
    { id: 'Investment', icon: 'trending-up' },
    { id: 'Gift', icon: 'gift' },
    { id: 'Others', icon: 'ellipsis-horizontal' },
];

export default function AddTransactionScreen({ navigation }) {
    const dispatch = useDispatch();
    const { balance } = useSelector(selectIncomeExpenseTotals); // Get current balance
    const [amount, setAmount] = useState('');
    const [title, setTitle] = useState('');
    const [type, setType] = useState('expense'); // expense or income
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(false);

    // Hide the default header
    useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);

    const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

    const handleSubmit = async () => {
        if (!amount || !title) {
            Alert.alert('Error', 'Please fill in amount and description');
            return;
        }

        if (!selectedCategory) {
            Alert.alert('Error', 'Please select a category');
            return;
        }

        // Check Balance for Expenses
        if (type === 'expense') {
            const parsedAmount = parseFloat(amount);
            if (parsedAmount > balance) {
                Alert.alert('Insufficient Funds', `You only have ₹${balance.toFixed(2)} available.`);
                return;
            }
        }

        setLoading(true);
        try {
            // Use unwrap() to get the actual payload or throw error
            const result = await dispatch(addNewTransaction({
                amount,
                notes: title,
                type,
                category: selectedCategory,
                date: new Date().toISOString()
            })).unwrap();

            console.log("Transaction Result Payload:", JSON.stringify(result));

            // Check if backend flagged this as over budget
            if (result && result.warning && result.budget) {
                // Try Notification
                try {
                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title: "⚠️ Budget Alert!",
                            body: `You've exceeded your ${result.budget} budget!`,
                            sound: true,
                        },
                        trigger: null,
                    });
                } catch (notifError) {
                    console.warn("Notification failed:", notifError);
                }

                // Show Alert and wait for OK to go back
                Alert.alert(
                    "⚠️ Budget Alert!",
                    `You've exceeded your ${result.budget} budget!`,
                    [
                        { text: "OK", onPress: () => navigation.goBack() }
                    ]
                );
            } else {
                // No warning, go back immediately
                navigation.goBack();
            }

        } catch (error) {
            Alert.alert('Error', 'Failed to save transaction');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {/* Header Gradient (Borrowed from Home) */}
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.headerGradient}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Add Transaction</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Amount Input INSIDE Header */}
                <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>₹</Text>
                    <TextInput
                        style={styles.inputAmount}
                        placeholder="0.00"
                        placeholderTextColor="rgba(255,255,255,0.5)"
                        keyboardType="numeric"
                        value={amount}
                        onChangeText={setAmount}
                        autoFocus
                    />
                </View>
            </LinearGradient>

            <View style={styles.mainContent}>
                {/* Main Form Card (Floating) */}
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.formCard}>
                        {/* Type Toggle */}
                        <View style={styles.toggleContainer}>
                            <TouchableOpacity
                                style={[styles.toggleButton, type === 'expense' && styles.activeToggle]}
                                onPress={() => { setType('expense'); setSelectedCategory(null); }}
                            >
                                <Text style={[styles.toggleText, type === 'expense' && styles.activeToggleText]}>Expense</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.toggleButton, type === 'income' && styles.activeToggle]}
                                onPress={() => { setType('income'); setSelectedCategory(null); }}
                            >
                                <Text style={[styles.toggleText, type === 'income' && styles.activeToggleText]}>Income</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Category List */}
                        <Text style={styles.inputLabel}>CATEGORY</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={styles.categoryChip}
                                    onPress={() => setSelectedCategory(cat.id)}
                                >
                                    <View style={[styles.categoryIcon, selectedCategory === cat.id && styles.categoryIconSelected]}>
                                        <Ionicons
                                            name={cat.icon}
                                            size={24}
                                            color={selectedCategory === cat.id ? 'white' : '#CED4DA'}
                                        />
                                    </View>
                                    <Text style={[
                                        styles.categoryText,
                                        selectedCategory === cat.id && styles.categoryTextSelected
                                    ]}>{cat.id}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Description */}
                        <Text style={styles.inputLabel}>NOTE</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Add a note..."
                            placeholderTextColor="#CED4DA"
                            value={title}
                            onChangeText={setTitle}
                        />

                    </View>
                </ScrollView>
            </View>

            {/* Footer Button */}
            <View style={styles.footer}>
                <TouchableOpacity onPress={handleSubmit} disabled={loading}>
                    <LinearGradient
                        colors={loading ? ['#E9ECEF', '#E9ECEF'] : [theme.colors.primary, theme.colors.secondary]}
                        style={styles.saveButton}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.saveButtonText}>Save Transaction</Text>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    headerGradient: {
        paddingTop: 60,
        paddingBottom: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    amountContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    currencySymbol: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 5,
    },
    inputAmount: {
        fontSize: 48,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        minWidth: 150,
    },
    mainContent: {
        flex: 1,
        marginTop: -30, // Overlap gradient
        paddingHorizontal: 20,
    },
    formCard: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
        marginBottom: 20,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F3F5',
        padding: 4,
        borderRadius: 16,
        marginBottom: 24,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 14,
    },
    activeToggle: {
        backgroundColor: 'white',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    toggleText: {
        color: '#868E96',
        fontWeight: '600',
        fontSize: 14,
    },
    activeToggleText: {
        color: '#212529',
        fontWeight: 'bold',
    },
    inputLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#ADB5BD',
        marginBottom: 8,
        letterSpacing: 1,
        marginTop: 16,
    },
    input: {
        backgroundColor: '#F8F9FA',
        padding: 16,
        borderRadius: 16,
        fontSize: 16,
        color: '#333',
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    categoryScroll: {
        flexDirection: 'row',
        marginTop: 8,
        marginBottom: 8,
        paddingBottom: 10,
    },
    categoryChip: {
        alignItems: 'center',
        marginRight: 20,
        width: 64,
    },
    categoryIcon: {
        width: 56,
        height: 56,
        borderRadius: 20,
        backgroundColor: '#F8F9FA', // Light bg for unselected
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E9ECEF',
    },
    categoryIconSelected: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    categoryText: {
        color: '#868E96',
        fontWeight: '500',
        fontSize: 11,
        textAlign: 'center',
    },
    categoryTextSelected: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    saveButton: {
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
});
