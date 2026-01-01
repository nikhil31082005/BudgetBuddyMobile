import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput, Modal, Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGoals, addMoneyToGoal, closeGoal } from '../../store/slices/goalsSlice';
import { selectIncomeExpenseTotals } from '../../store/slices/transactionsSlice';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';
import { LinearGradient } from 'expo-linear-gradient';

const colors = theme.colors;
const { width } = Dimensions.get('window');

// ... imports

export default function GoalListScreen({ navigation }) {
    const dispatch = useDispatch();
    const goals = useSelector((state) => state.goals.items);
    const { balance } = useSelector(selectIncomeExpenseTotals); // Get current balance
    const [viewMode, setViewMode] = useState('active'); // 'active' | 'history'

    // Add Money State
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [amountToAdd, setAmountToAdd] = useState('');
    const [addModalVisible, setAddModalVisible] = useState(false);

    // Close Goal State
    const [goalToClose, setGoalToClose] = useState(null);
    const [spentAmount, setSpentAmount] = useState('');
    const [closeModalVisible, setCloseModalVisible] = useState(false);


    useEffect(() => {
        dispatch(fetchGoals());
    }, [dispatch]);

    const activeGoals = goals.filter(g => !g.status || g.status === 'active');
    const historyGoals = goals.filter(g => g.status === 'achieved' || g.status === 'abandoned');
    const displayGoals = viewMode === 'active' ? activeGoals : historyGoals;

    // --- Action Handlers --- 

    const handleAddMoney = () => {
        if (!amountToAdd || isNaN(amountToAdd) || parseFloat(amountToAdd) <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        const parsedAmount = parseFloat(amountToAdd);
        if (parsedAmount > balance) {
            Alert.alert('Insufficient Funds', `You only have ₹${balance.toFixed(2)} available.`);
            return;
        }

        dispatch(addMoneyToGoal({ id: selectedGoal.id, amount: parsedAmount }))
            .unwrap()
            .then(() => {
                setAddModalVisible(false);
                setAmountToAdd('');
                Alert.alert('Success', 'Money added to goal!');
            })
            .catch((error) => Alert.alert('Error', error));
    };

    const handleSmartDelete = (goal) => {
        const isAchieved = goal.savedAmount >= goal.targetAmount;

        if (isAchieved) {
            setGoalToClose(goal);
            setSpentAmount(''); // Reset
            setCloseModalVisible(true);
        } else {
            Alert.alert(
                'Abandon Goal?',
                `You have saved ₹${goal.savedAmount}. Deleting this goal will refund the full amount to your balance.`,
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Abandon & Refund',
                        style: 'destructive',
                        onPress: () => confirmClose(goal, 'abandoned', 0)
                    }
                ]
            );
        }
    };

    const confirmClose = (goal, status, spent) => {
        dispatch(closeGoal({ id: goal.id, status, spentAmount: spent }))
            .unwrap()
            .then(() => {
                setCloseModalVisible(false);
                Alert.alert('Success', status === 'achieved' ? 'Goal Achieved!' : 'Goal Abandoned');
            })
            .catch((error) => Alert.alert('Error', error));
    };

    const handleAchievedSubmit = () => {
        if (!spentAmount && spentAmount !== 0) {
            Alert.alert('Error', 'Please enter the amount spent');
            return;
        }
        const spent = parseFloat(spentAmount);
        if (spent > goalToClose.savedAmount) {
            Alert.alert('Error', `You cannot spend more than you saved (₹${goalToClose.savedAmount})`);
            return;
        }
        confirmClose(goalToClose, 'achieved', spent);
    };


    // --- Renderers ---

    const renderItem = ({ item }) => {
        const isHistory = viewMode === 'history';
        const progress = Math.min((item.savedAmount / item.targetAmount) * 100, 100);

        let statusColor = theme.colors.primary;
        let statusIcon = 'trophy';
        if (item.status === 'abandoned') {
            statusColor = '#FF5252';
            statusIcon = 'trash-outline';
        } else if (item.status === 'achieved') {
            statusColor = theme.colors.success;
            statusIcon = 'checkmark-circle';
        }

        return (
            <View style={[styles.card, isHistory && { opacity: 0.9 }]}>
                <View style={styles.cardTop}>
                    <View style={[styles.iconWrapper, isHistory && { backgroundColor: statusColor + '20' }]}>
                        <Ionicons name={statusIcon} size={24} color={statusColor} />
                    </View>
                    <View style={styles.cardHeaderInfo}>
                        <Text style={styles.title}>{item.name}</Text>
                        <Text style={styles.deadline}>{item.deadline ? new Date(item.deadline).toLocaleDateString() : 'No Deadline'}</Text>
                    </View>
                    {!isHistory && (
                        <TouchableOpacity onPress={() => handleSmartDelete(item)} style={styles.deleteBtn}>
                            <Ionicons name="trash-outline" size={20} color="#FF5252" />
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.amountRow}>
                    <Text style={[styles.savedAmount, isHistory && { color: statusColor }]}>
                        ₹{item.savedAmount.toFixed(0)}
                    </Text>
                    <Text style={styles.targetAmount}> / ₹{item.targetAmount.toLocaleString()}</Text>
                </View>

                {isHistory ? (
                    <View style={styles.historyDetails}>
                        <Text style={styles.historyText}>
                            {item.status === 'achieved'
                                ? `Spent: ₹${item.spentAmount} • Refunded: ₹${(item.finalSavedAmount - item.spentAmount).toFixed(0)}`
                                : `Refunded: ₹${item.finalSavedAmount}`
                            }
                        </Text>
                    </View>
                ) : (
                    <>
                        <View style={styles.progressBarContainer}>
                            <View style={styles.progressBarBg}>
                                <LinearGradient
                                    colors={[theme.colors.secondary, theme.colors.primary]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={[styles.progressBarFill, { width: `${progress}%` }]}
                                />
                            </View>
                            <Text style={styles.percentage}>{progress.toFixed(0)}%</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => {
                                setSelectedGoal(item);
                                setAddModalVisible(true);
                            }}
                        >
                            <Text style={styles.addButtonText}>Add Funds</Text>
                            <Ionicons name="add-circle-outline" size={18} color="white" style={{ marginLeft: 5 }} />
                        </TouchableOpacity>
                    </>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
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
                    <Text style={styles.screenTitle}>Financial Goals</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('AddGoal')} style={styles.headerAddBtn}>
                        <Ionicons name="add" size={24} color={theme.colors.primary} />
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity
                        style={[styles.tab, viewMode === 'active' && styles.activeTab]}
                        onPress={() => setViewMode('active')}
                    >
                        <Text style={[styles.tabText, viewMode === 'active' && styles.activeTabText]}>Active</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, viewMode === 'history' && styles.activeTab]}
                        onPress={() => setViewMode('history')}
                    >
                        <Text style={[styles.tabText, viewMode === 'history' && styles.activeTabText]}>History</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <FlatList
                data={displayGoals}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name={viewMode === 'active' ? "rocket-outline" : "time-outline"} size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No {viewMode} goals</Text>
                    </View>
                }
            />

            {/* Add Money Modal */}
            <Modal visible={addModalVisible} transparent animationType="fade">
                <View style={styles.modalBg}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add to {selectedGoal?.name}</Text>
                            <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#999" />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.inputContainer}>
                            <Text style={styles.currencySymbol}>₹</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0.00"
                                keyboardType="numeric"
                                value={amountToAdd}
                                onChangeText={setAmountToAdd}
                                autoFocus
                            />
                        </View>
                        <TouchableOpacity onPress={handleAddMoney} style={styles.confirmButton}>
                            <LinearGradient colors={[theme.colors.primary, theme.colors.success]} style={styles.gradientBtn}>
                                <Text style={styles.buttonText}>Confirm Deposit</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Close Goal Modal (Achieved) */}
            <Modal visible={closeModalVisible} transparent animationType="fade">
                <View style={styles.modalBg}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Goal Achieved! 🎉</Text>
                            <TouchableOpacity onPress={() => setCloseModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#999" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalSubText}>
                            You saved ₹{goalToClose?.savedAmount}.
                            How much did you actually spend?
                        </Text>
                        <Text style={styles.modalHint}>(The rest will be added to your balance)</Text>

                        <View style={styles.inputContainer}>
                            <Text style={styles.currencySymbol}>₹</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0.00"
                                keyboardType="numeric"
                                value={spentAmount}
                                onChangeText={setSpentAmount}
                                autoFocus
                            />
                        </View>

                        <TouchableOpacity onPress={handleAchievedSubmit} style={styles.confirmButton}>
                            <LinearGradient colors={[theme.colors.primary, theme.colors.success]} style={styles.gradientBtn}>
                                <Text style={styles.buttonText}>Complete Goal</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    headerGradient: {
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 8,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 40,
        justifyContent: 'space-between',
    },
    tab: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    activeTab: {
        backgroundColor: 'white',
    },
    tabText: {
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '600',
    },
    activeTabText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerAddBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    screenTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
    list: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 10 },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#E0F2F1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    cardHeaderInfo: { flex: 1 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    deadline: { fontSize: 12, color: '#999', marginTop: 2 },
    deleteBtn: { padding: 5 },
    amountRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 10 },
    savedAmount: { fontSize: 24, fontWeight: 'bold', color: theme.colors.primary },
    targetAmount: { fontSize: 16, color: '#999' },
    progressBarContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    progressBarBg: { flex: 1, height: 10, backgroundColor: '#F1F3F5', borderRadius: 5, overflow: 'hidden', marginRight: 10 },
    progressBarFill: { height: '100%', borderRadius: 5 },
    percentage: { fontSize: 12, fontWeight: 'bold', color: theme.colors.textSecondary, width: 40, textAlign: 'right' },
    addButton: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 12,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    addButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    historyDetails: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    historyText: { color: '#666', fontSize: 14, fontStyle: 'italic' },
    emptyContainer: { alignItems: 'center', marginTop: 80, opacity: 0.6 },
    emptyText: { fontSize: 20, fontWeight: 'bold', color: '#555', marginTop: 20 },

    // Modal
    modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: 'white', borderRadius: 24, padding: 25 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    modalSubText: { fontSize: 16, color: '#666', marginBottom: 5, lineHeight: 22 },
    modalHint: { fontSize: 12, color: '#999', marginBottom: 20 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 2, borderBottomColor: theme.colors.primary, marginBottom: 30, paddingBottom: 5 },
    currencySymbol: { fontSize: 28, fontWeight: 'bold', color: theme.colors.primary, marginRight: 10 },
    input: { flex: 1, fontSize: 32, fontWeight: 'bold', color: '#333' },
    confirmButton: { borderRadius: 16, overflow: 'hidden' },
    gradientBtn: { paddingVertical: 15, alignItems: 'center' },
    buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});
