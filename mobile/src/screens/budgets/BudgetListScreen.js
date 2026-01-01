import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBudgets, selectAllBudgets, selectBudgetsStatus } from '../../store/slices/budgetsSlice';
import { selectAllTransactions } from '../../store/slices/transactionsSlice';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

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

const getCategoryIcon = (id) => {
    const cat = EXPENSE_CATEGORIES.find(c => c.id === id);
    return cat ? cat.icon : 'pricetag';
};

export default function BudgetListScreen({ navigation }) {
    const dispatch = useDispatch();
    const budgets = useSelector(selectAllBudgets);
    const transactions = useSelector(selectAllTransactions);
    const status = useSelector(selectBudgetsStatus);

    useFocusEffect(
        React.useCallback(() => {
            dispatch(fetchBudgets());
        }, [dispatch])
    );

    const calculateProgress = (budget) => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        // Simple weekly calc: start of current week (Sunday)
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        const filtered = transactions.filter(t => {
            const tDate = new Date(t.date);
            const isCategoryMatch = t.category === budget.category;
            let isTimeMatch = false;

            if (budget.period === 'Monthly') isTimeMatch = tDate >= startOfMonth;
            else if (budget.period === 'Yearly') isTimeMatch = tDate >= startOfYear;
            else if (budget.period === 'Weekly') isTimeMatch = tDate >= startOfWeek;

            return isCategoryMatch && isTimeMatch && t.type === 'expense';
        });

        const spent = filtered.reduce((sum, t) => sum + parseFloat(t.amount), 0);
        return { spent, percentage: Math.min(spent / budget.amount, 1) };
    };

    const renderBudget = ({ item }) => {
        const { spent, percentage } = calculateProgress(item);
        const isOverBudget = spent > item.amount;
        const progressColor = isOverBudget ? theme.colors.error : (percentage > 0.8 ? '#FF9800' : theme.colors.primary);

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.iconContainer}>
                        <Ionicons name={getCategoryIcon(item.category)} size={20} color={theme.colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.budgetName}>{item.name}</Text>
                        <Text style={styles.budgetPeriod}>{item.period} Limit</Text>
                    </View>
                    <Text style={styles.amountText}>₹{item.amount}</Text>
                </View>

                <View style={styles.progressContainer}>
                    <View style={styles.progressBarBg}>
                        <View
                            style={[
                                styles.progressBarFill,
                                { width: `${percentage * 100}%`, backgroundColor: progressColor }
                            ]}
                        />
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <Text style={styles.spentText}>
                        <Text style={{ color: progressColor, fontWeight: 'bold' }}>₹{spent.toFixed(0)}</Text> spent
                    </Text>
                    <Text style={styles.remainingText}>
                        ₹{Math.max(item.amount - spent, 0).toFixed(0)} remaining
                    </Text>
                </View>
            </View>
        );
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
                    <Text style={styles.headerTitle}>My Budgets</Text>
                    <View style={{ flexDirection: 'row' }}>

                        <TouchableOpacity
                            onPress={() => navigation.navigate('AddBudget')}
                            style={styles.addButton}
                        >
                            <Ionicons name="add" size={24} color={theme.colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>
            </LinearGradient>

            <View style={styles.listContainer}>
                {status === 'loading' && budgets.length === 0 ? (
                    <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 20 }} />
                ) : (
                    <FlatList
                        data={budgets}
                        renderItem={renderBudget}
                        keyExtractor={item => item.id}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Ionicons name="wallet-outline" size={48} color="#CED4DA" />
                                <Text style={styles.emptyText}>No budgets set yet.</Text>
                                <Text style={styles.emptySubText}>Create one to track your spending!</Text>
                            </View>
                        }
                    />
                )}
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
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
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
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        flex: 1,
        marginTop: -20,
        paddingHorizontal: 20,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#E3F2FD',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    budgetName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    budgetPeriod: {
        fontSize: 12,
        color: '#ADB5BD',
    },
    amountText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    progressContainer: {
        marginBottom: 12,
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#F1F3F5',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    spentText: {
        fontSize: 12,
        color: '#6C757D',
    },
    remainingText: {
        fontSize: 12,
        color: '#ADB5BD',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#495057',
        marginTop: 16,
    },
    emptySubText: {
        fontSize: 14,
        color: '#ADB5BD',
        marginTop: 4,
    },
});
