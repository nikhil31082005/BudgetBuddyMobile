import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch } from 'react-redux';
import { addNewBudget } from '../../store/slices/budgetsSlice';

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

export default function AddBudgetScreen({ navigation }) {
    const dispatch = useDispatch();
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [period, setPeriod] = useState('Monthly'); // 'Monthly' | 'Weekly' | 'Yearly'
    const [notify, setNotify] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!name || !amount || !selectedCategory) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await dispatch(addNewBudget({
                name,
                amount: parseFloat(amount),
                category: selectedCategory,
                period,
                notify,
            })).unwrap();

            Alert.alert('Success', 'Budget created successfully!');
            navigation.goBack();
        } catch (error) {
            Alert.alert('Error', 'Failed to create budget');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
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
                    <Text style={styles.headerTitle}>Create Budget</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Amount Input */}
                <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                        style={styles.inputAmount}
                        placeholder="0.00"
                        placeholderTextColor="rgba(255,255,255,0.5)"
                        keyboardType="numeric"
                        value={amount}
                        onChangeText={setAmount}
                    />
                    <Text style={styles.periodLabel}>/ {period.toLowerCase()}</Text>
                </View>
            </LinearGradient>

            <View style={styles.mainContent}>
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.formCard}>

                        <Text style={styles.inputLabel}>BUDGET NAME</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Monthly Groceries"
                            placeholderTextColor="#CED4DA"
                            value={name}
                            onChangeText={setName}
                        />

                        <Text style={styles.inputLabel}>CATEGORY</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                            {EXPENSE_CATEGORIES.map((cat) => (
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

                        <Text style={styles.inputLabel}>TIME PERIOD</Text>
                        <View style={styles.periodContainer}>
                            {['Weekly', 'Monthly', 'Yearly'].map((p) => (
                                <TouchableOpacity
                                    key={p}
                                    style={[styles.periodButton, period === p && styles.periodButtonSelected]}
                                    onPress={() => setPeriod(p)}
                                >
                                    <Text style={[styles.periodText, period === p && styles.periodTextSelected]}>{p}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.switchRow}>
                            <Text style={styles.switchLabel}>Notify when over budget</Text>
                            <TouchableOpacity onPress={() => setNotify(!notify)}>
                                <Ionicons name={notify ? "toggle" : "toggle-outline"} size={32} color={notify ? theme.colors.primary : "#CED4DA"} />
                            </TouchableOpacity>
                        </View>

                    </View>
                </ScrollView>
            </View>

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
                            <Text style={styles.saveButtonText}>Set Budget</Text>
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
    periodLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '600',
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
        backgroundColor: '#F8F9FA',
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
    periodContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F3F5',
        borderRadius: 16,
        padding: 4,
    },
    periodButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 12,
    },
    periodButtonSelected: {
        backgroundColor: 'white',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    periodText: {
        color: '#868E96',
        fontWeight: '600',
        fontSize: 13,
    },
    periodTextSelected: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 24,
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: '#F1F3F5',
    },
    switchLabel: {
        fontSize: 14,
        color: '#495057',
        fontWeight: '500',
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
