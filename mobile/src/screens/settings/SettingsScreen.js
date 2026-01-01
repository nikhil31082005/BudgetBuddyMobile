import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ScrollView, Modal, ActivityIndicator, Switch, Platform, Animated } from 'react-native';
import { theme } from '../../styles/theme';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectUser, updateUserProfile, selectAuthStatus, setMonthlyGoal } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

// Configure Notification Handler (Safe)
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export default function SettingsScreen({ navigation }) {
    const dispatch = useDispatch();
    const user = useSelector(selectUser);
    const status = useSelector(selectAuthStatus);

    // UI State
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState(user?.displayName || '');
    const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(false);

    // Goal State
    const [isGoalModalVisible, setIsGoalModalVisible] = useState(false);
    const [goalInput, setGoalInput] = useState(user?.monthlyGoal?.toString() || '5000');

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;

    useEffect(() => {
        checkNotificationStatus();
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                friction: 8,
                useNativeDriver: true,
            })
        ]).start();
    }, []);

    // Update goal input when user changes or loads
    useEffect(() => {
        if (user?.monthlyGoal) {
            setGoalInput(user.monthlyGoal.toString());
        }
    }, [user]);

    const checkNotificationStatus = async () => {
        try {
            if (!Device.isDevice) {
                // Emulators usually support local notifications, but let's be safe
                // console.log("Emulators might behave differently");
            }
            const settings = await Notifications.getPermissionsAsync();
            setIsNotificationsEnabled(settings.granted || settings.status === 'granted');
        } catch (error) {
            console.warn("Notification permission check failed:", error);
            setIsNotificationsEnabled(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            "Log Out",
            "Are you sure you want to log out?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Log Out",
                    style: "destructive",
                    onPress: () => dispatch(logout())
                }
            ]
        );
    };

    const handleUpdateProfile = () => {
        if (!newName.trim()) {
            Alert.alert("Error", "Name cannot be empty");
            return;
        }
        dispatch(updateUserProfile({ displayName: newName }))
            .unwrap()
            .then(() => {
                setIsEditing(false);
                Alert.alert("Success", "Profile updated successfully!");
            })
            .catch((err) => {
                Alert.alert("Error", err);
            });
    };

    const handleSaveGoal = () => {
        const amount = parseFloat(goalInput);
        if (isNaN(amount) || amount < 0) {
            Alert.alert("Invalid Amount", "Please enter a valid positive number.");
            return;
        }
        dispatch(setMonthlyGoal(amount));
        setIsGoalModalVisible(false);
        Alert.alert("Goal Updated", `Your monthly spending goal is set to $${amount}`);
    }

    const toggleNotifications = async () => {
        try {
            if (isNotificationsEnabled) {
                // Disable: Cancel all notifications
                await Notifications.cancelAllScheduledNotificationsAsync();
                setIsNotificationsEnabled(false);
                Alert.alert("Notifications Disabled", "Daily reminders have been turned off.");
            } else {
                // Enable: Request permission and schedule
                // Check if running in Expo Go environment if possible, or just catch error
                let finalStatus;
                try {
                    const { status } = await Notifications.requestPermissionsAsync();
                    finalStatus = status;
                } catch (e) {
                    Alert.alert("Not Supported", "Notifications might be restricted in Expo Go on this device. Please use a development build.");
                    console.warn("Request permissions error:", e);
                    return;
                }

                if (finalStatus !== 'granted') {
                    Alert.alert("Permission Denied", "Enable notifications in your system settings to receive reminders.");
                    return;
                }

                await scheduleDailyReminder();
                setIsNotificationsEnabled(true);
                Alert.alert("Notifications Enabled", "You will be reminded daily at 8:00 PM.");
            }
        } catch (error) {
            Alert.alert("Error", "Could not schedule notification. " + error.message);
        }
    };

    const scheduleDailyReminder = async () => {
        try {
            await Notifications.cancelAllScheduledNotificationsAsync();

            // Schedule for 8 PM
            const trigger = {
                hour: 20,
                minute: 0,
                repeats: true,
            };

            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "📝 Track Your Spending!",
                    body: "Don't forget to log your daily expenses in Budget Buddy.",
                    sound: true,
                },
                trigger,
            });
        } catch (error) {
            console.warn("Schedule notification error:", error);
            throw error; // Rethrow to be caught by toggle
        }
    };

    const handlePrivacy = () => {
        Alert.alert(
            "Privacy & Security",
            "Your data is securely stored using Firebase Authentication and Firestore.\n\nTransactions are protected and only accessible by you.",
            [
                { text: "Close", style: "cancel" },
                { text: "Change Password", onPress: () => Alert.alert("Coming Soon", "Password reset will be sent to your email.") }
            ]
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getFullYear()).slice(-2)}`;
    };

    const SettingItem = ({ icon, color, label, subLabel, onPress, rightElement, isLast }) => (
        <TouchableOpacity
            style={[styles.option, isLast && styles.lastOption]}
            onPress={onPress}
            disabled={!onPress && !rightElement}
        >
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                <Ionicons name={icon} size={22} color={color} />
            </View>
            <View style={styles.optionContent}>
                <Text style={styles.optionText}>{label}</Text>
                {subLabel && <Text style={styles.optionSubtext}>{subLabel}</Text>}
            </View>
            {rightElement || <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />}
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Header with Gradient */}
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.headerGradient}
            >
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>Profile</Text>
                    <View style={styles.profileRow}>
                        <View style={styles.avatarContainer}>
                            <View style={styles.avatarBorder}>
                                <Ionicons name="person" size={40} color="white" />
                            </View>
                            <TouchableOpacity style={styles.editBadge} onPress={() => {
                                setNewName(user?.displayName || '');
                                setIsEditing(true);
                            }}>
                                <Ionicons name="pencil" size={12} color="white" />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>
                                {user?.displayName || 'Budget Buddy User'}
                            </Text>
                            <Text style={styles.profileEmail}>{user?.email || 'Guest'}</Text>
                            <View style={styles.planBadge}>
                                <Text style={styles.planText}>TRIAL PLAN</Text>
                            </View>
                        </View>
                    </View>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>GOAL</Text>
                            <Text style={styles.statValue}>${user?.monthlyGoal || '5000'}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>JOINED</Text>
                            <Text style={styles.statValue}>{formatDate(user?.metadata?.creationTime)}</Text>
                        </View>
                    </View>
                </View>
            </LinearGradient>

            <Animated.View style={[styles.contentContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionHeader}>PREFERENCES</Text>
                    <View style={styles.sectionCard}>
                        <SettingItem
                            icon="notifications"
                            color="#FF9F1C"
                            label="Daily Reminders"
                            subLabel="Alert at 8:00 PM"
                            rightElement={
                                <Switch
                                    value={isNotificationsEnabled}
                                    onValueChange={toggleNotifications}
                                    trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                                    thumbColor={'white'}
                                />
                            }
                        />
                        <SettingItem
                            icon="trophy"
                            color="#E63946"
                            label="Financial Goals"
                            subLabel="Manage your savings goals"
                            onPress={() => navigation.navigate('GoalList')}
                        />
                        <SettingItem
                            icon="lock-closed"
                            color="#2EC4B6"
                            label="Privacy & Security"
                            onPress={handlePrivacy}
                            isLast
                        />
                    </View>
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionHeader}>DATA MANAGEMENT</Text>
                    <View style={styles.sectionCard}>
                        <SettingItem
                            icon="cloud-upload"
                            color="#0077B6" // Ocean Blue
                            label="Backup Data"
                            onPress={() => Alert.alert("Backup", "Cloud backup syncing...")}
                        />
                        <SettingItem
                            icon="download"
                            color="#2A9D8F" // FinTech Green
                            label="Export CSV"
                            onPress={() => Alert.alert("Export", "Exporting data...")}
                            isLast
                        />
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>v1.4.0 (Goals Feature)</Text>
            </Animated.View>

            {/* Edit Profile Modal */}
            <Modal
                transparent={true}
                visible={isEditing}
                animationType="fade"
                onRequestClose={() => setIsEditing(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Edit Profile Name</Text>
                        <TextInput
                            style={styles.input}
                            value={newName}
                            onChangeText={setNewName}
                            placeholder="Enter your name"
                            placeholderTextColor={theme.colors.textSecondary}
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setIsEditing(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleUpdateProfile} disabled={status === 'loading'}>
                                {status === 'loading' ? (
                                    <ActivityIndicator color="white" size="small" />
                                ) : (
                                    <Text style={styles.saveButtonText}>Save</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Edit Goal Modal */}
            <Modal
                transparent={true}
                visible={isGoalModalVisible}
                animationType="fade"
                onRequestClose={() => setIsGoalModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Set Monthly Goal ($)</Text>
                        <TextInput
                            style={styles.input}
                            value={String(goalInput)}
                            onChangeText={setGoalInput}
                            placeholder="e.g. 5000"
                            placeholderTextColor={theme.colors.textSecondary}
                            keyboardType="numeric"
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setIsGoalModalVisible(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSaveGoal}>
                                <Text style={styles.saveButtonText}>Set Goal</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F7F7', // Lighter background for better contrast
    },
    headerGradient: {
        paddingTop: 60,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 8,
        marginBottom: 20,
    },
    headerContent: {
        paddingHorizontal: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 25,
    },
    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
    },
    avatarContainer: {
        position: 'relative',
        marginRight: 20,
    },
    avatarBorder: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.5)',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.colors.accent,
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'white',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 8,
    },
    planBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    planText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: 'white',
        letterSpacing: 1,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 16,
        padding: 15,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statLabel: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    statValue: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    contentContainer: {
        paddingHorizontal: 20,
    },
    sectionContainer: {
        marginBottom: 25,
    },
    sectionHeader: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#888',
        marginBottom: 10,
        marginLeft: 10,
        letterSpacing: 1,
    },
    sectionCard: {
        backgroundColor: 'white',
        borderRadius: 20,
        paddingVertical: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    lastOption: {
        borderBottomWidth: 0,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    optionContent: {
        flex: 1,
    },
    optionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    optionSubtext: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    logoutButton: {
        backgroundColor: '#FFE5E5',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
    },
    logoutText: {
        color: '#FF4D4D',
        fontWeight: 'bold',
        fontSize: 16,
    },
    versionText: {
        textAlign: 'center',
        color: '#ccc',
        fontSize: 12,
        marginBottom: 30,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 25,
        width: '100%',
        maxWidth: 340,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        backgroundColor: '#f5f5f5',
        padding: 15,
        borderRadius: 12,
        marginBottom: 25,
        fontSize: 16,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 15,
    },
    modalButton: {
        flex: 1,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#f0f0f0',
    },
    cancelButtonText: {
        color: '#666',
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: theme.colors.primary,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    saveButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});
