import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../styles/theme';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions, selectAllTransactions, selectTransactionsStatus, selectIncomeExpenseTotals } from '../../store/slices/transactionsSlice';

export default function HomeScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();

    const transactions = useSelector(selectAllTransactions);
    const status = useSelector(selectTransactionsStatus);
    const { income, expense, balance } = useSelector(selectIncomeExpenseTotals);

    const [refreshing, setRefreshing] = useState(false);

    // Initial Fetch
    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchTransactions());
        }
    }, [status, dispatch]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await dispatch(fetchTransactions());
        setRefreshing(false);
    }, [dispatch]);

    // Optional: Refresh on focus if you want to ensure sync, but Redux cache is usually enough unless you expect external changes
    // useFocusEffect(
    //   useCallback(() => {
    //     // dispatch(fetchTransactions()); 
    //   }, [])
    // );

    const renderTransaction = ({ item }) => (
        <View style={styles.transactionCard}>
            <View style={[styles.iconContainer, { backgroundColor: item.type === 'income' ? '#E8F5E9' : '#FFEBEE' }]}>
                <Ionicons
                    name={item.type === 'income' ? 'arrow-down' : 'arrow-up'}
                    size={20}
                    color={item.type === 'income' ? '#2E7D32' : '#C62828'}
                />
            </View>
            <View style={styles.details}>
                <Text style={styles.transactionTitle}>{item.notes || item.category}</Text>
                <Text style={styles.transactionCategory}>{item.category}</Text>
            </View>
            <View style={styles.amountContainer}>
                <Text style={[styles.amount, { color: item.type === 'income' ? '#2E7D32' : '#C62828' }]}>
                    {item.type === 'income' ? '+' : '-'}₹{Number(item.amount).toFixed(2)}
                </Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={theme.colors.primary} />

            {/* Header Background */}
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.headerGradient, { paddingTop: insets.top + 20 }]}
            >
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.greeting}>Welcome back,</Text>
                        <Text style={styles.headerTitle}>My Wallet</Text>
                    </View>
                    <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Settings')}>
                        <Ionicons name="person" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Total Balance Card */}
            <View style={styles.balanceCardContainer}>
                <LinearGradient
                    colors={['#2A9D8F', '#264653']} // Dark teal gradient for card
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.balanceCard}
                >
                    <Text style={styles.cardLabel}>TOTAL BALANCE</Text>
                    <Text style={styles.balanceAmount}>₹{balance.toFixed(2)}</Text>

                    <View style={styles.cardRow}>
                        <View style={styles.cardStat}>
                            <View style={styles.cardStatIcon}>
                                <Ionicons name="arrow-down" size={16} color="#00E676" />
                            </View>
                            <View>
                                <Text style={styles.statLabel}>Income</Text>
                                <Text style={styles.statValue}>₹{income.toFixed(2)}</Text>
                            </View>
                        </View>
                        <View style={styles.cardStat}>
                            <View style={styles.cardStatIcon}>
                                <Ionicons name="arrow-up" size={16} color="#FF5252" />
                            </View>
                            <View>
                                <Text style={styles.statLabel}>Expense</Text>
                                <Text style={styles.statValue}>₹{expense.toFixed(2)}</Text>
                            </View>
                        </View>
                    </View>
                </LinearGradient>
            </View>

            {/* Quick Actions (Optional, but looks nice) */}
            <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('AddTransaction')}>
                    <View style={[styles.actionIcon, { backgroundColor: '#E0F7FA' }]}>
                        <Ionicons name="add-circle" size={24} color={theme.colors.primary} />
                    </View>
                    <Text style={styles.actionText}>Add New</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Analytics')}>
                    <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
                        <Ionicons name="pie-chart" size={24} color="#FF9F1C" />
                    </View>
                    <Text style={styles.actionText}>Analytics</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Budgets')}>
                    <View style={[styles.actionIcon, { backgroundColor: '#E8EAF6' }]}>
                        <Ionicons name="wallet" size={24} color="#3F51B5" />
                    </View>
                    <Text style={styles.actionText}>Budgets</Text>
                </TouchableOpacity>
            </View>

            {/* Transactions List */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Transactions</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                    <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={transactions}
                renderItem={renderTransaction}
                keyExtractor={item => item.id || Math.random().toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
                showsVerticalScrollIndicator={false}
            />

            {/* Floating Action Button (Alternative) */}
            {/* <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddTransaction')}
            >
                <LinearGradient
                    colors={[theme.colors.secondary, theme.colors.primary]}
                    style={styles.fabGradient}
                >
                    <Ionicons name="add" size={30} color="white" />
                </LinearGradient>
            </TouchableOpacity> */}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA', // Lighter, cleaner background
    },
    headerGradient: {
        paddingTop: 60,
        paddingBottom: 80, // Extended background
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    greeting: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 4,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    profileButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Balance Card
    balanceCardContainer: {
        marginTop: -60, // Overlap the header
        marginHorizontal: 20,
        marginBottom: 20,
    },
    balanceCard: {
        borderRadius: 24,
        padding: 24,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10, // Android shadow
    },
    cardLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        marginBottom: 8,
        letterSpacing: 1,
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 24,
    },
    cardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    cardStat: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardStatIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    statLabel: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 11,
        marginBottom: 2,
    },
    statValue: {
        color: 'white',
        fontSize: 15,
        fontWeight: '600',
    },
    // Action Row
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 25,
        paddingHorizontal: 10,
    },
    actionButton: {
        alignItems: 'center',
    },
    actionIcon: {
        width: 50,
        height: 50,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    actionText: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    // Recent Transactions
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    seeAll: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100, // Space for FAB
    },
    transactionCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    details: {
        flex: 1,
    },
    transactionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    transactionCategory: {
        fontSize: 12,
        color: '#888',
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    date: {
        fontSize: 11,
        color: '#aaa',
    },
    // Floating Action Button
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        borderRadius: 30,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabGradient: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
