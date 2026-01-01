import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useDispatch } from 'react-redux';
import { addGoal } from '../../store/slices/goalsSlice';
import { theme } from '../../styles/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const colors = theme.colors;

export default function AddGoalScreen({ navigation }) {
    const dispatch = useDispatch();
    const [name, setName] = useState('');
    const [targetAmount, setTargetAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = () => {
        if (!name || !targetAmount) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        dispatch(addGoal({ name, targetAmount: parseFloat(targetAmount) }))
            .unwrap()
            .then(() => {
                setLoading(false);
                Alert.alert('Success', 'Goal created successfully');
                navigation.goBack();
            })
            .catch((error) => {
                setLoading(false);
                Alert.alert('Error', error);
            });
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
                    <Text style={styles.headerTitle}>New Goal</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Target Amount Input in Header */}
                <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>₹</Text>
                    <TextInput
                        style={styles.inputAmount}
                        placeholder="0.00"
                        placeholderTextColor="rgba(255,255,255,0.5)"
                        keyboardType="numeric"
                        value={targetAmount}
                        onChangeText={setTargetAmount}
                    />
                    <Text style={styles.amountLabel}>target amount</Text>
                </View>
            </LinearGradient>

            <View style={styles.mainContent}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={{ overflow: 'visible' }}
                    contentContainerStyle={{ paddingBottom: 20 }}
                >
                    <View style={styles.formCard}>

                        <View style={styles.iconContainer}>
                            <Ionicons name="flag" size={32} color={theme.colors.primary} />
                        </View>

                        <Text style={styles.inputLabel}>GOAL NAME</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Dream Vacation"
                            placeholderTextColor="#CED4DA"
                            value={name}
                            onChangeText={setName}
                        />

                        <View style={styles.infoRow}>
                            <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
                            <Text style={styles.infoText}>
                                Setting a goal helps you track your savings progress for specific targets.
                            </Text>
                        </View>
                    </View>
                </ScrollView>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity onPress={handleCreate} disabled={loading}>
                    <LinearGradient
                        colors={loading ? ['#E9ECEF', '#E9ECEF'] : [theme.colors.primary, theme.colors.secondary]}
                        style={styles.saveButton}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.saveButtonText}>Create Goal</Text>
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
    amountLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 5,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    mainContent: {
        flex: 1,
        marginTop: -30,
        paddingHorizontal: 20,
        overflow: 'visible', // Allow icon to float out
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
        overflow: 'visible', // Allow icon to float out
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E0F2F1',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 20,
        // Removed floating styles
    },
    inputLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#ADB5BD',
        marginBottom: 8,
        letterSpacing: 1,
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
    infoRow: {
        flexDirection: 'row',
        marginTop: 20,
        padding: 15,
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        alignItems: 'center',
    },
    infoText: {
        marginLeft: 10,
        flex: 1,
        color: theme.colors.textSecondary,
        fontSize: 13,
        lineHeight: 18,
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
