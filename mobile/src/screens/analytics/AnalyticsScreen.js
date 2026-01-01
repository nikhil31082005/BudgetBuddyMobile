import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { LineChart, PieChart, BarChart } from 'react-native-chart-kit';
import { theme } from '../../styles/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions, selectAllTransactions } from '../../store/slices/transactionsSlice';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
    const dispatch = useDispatch();
    const transactions = useSelector(selectAllTransactions);
    const [refreshing, setRefreshing] = useState(false);
    const [chartPeriod, setChartPeriod] = useState('Weekly'); // 'Weekly' | 'Monthly'

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await dispatch(fetchTransactions());
        setRefreshing(false);
    }, [dispatch]);

    // --- Data Calculations ---
    const analyticsData = useMemo(() => {
        const expenses = transactions.filter(t => t.type === 'expense');
        const income = transactions.filter(t => t.type === 'income');
        const savingsTransactions = transactions.filter(t => t.type === 'saving');
        const allOutflows = [...expenses, ...savingsTransactions];

        // 1. Totals
        const totalExpense = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
        const totalIncome = income.reduce((sum, t) => sum + Number(t.amount), 0);
        const totalSavings = savingsTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

        const savingsRate = totalIncome > 0 ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1) : 0;

        // 2. Category Breakdown (Pie Chart) - Includes Savings
        const categoryMap = {};
        allOutflows.forEach(t => {
            const cat = t.type === 'saving' ? 'Savings' : (t.category || 'Other');
            categoryMap[cat] = (categoryMap[cat] || 0) + Number(t.amount);
        });

        const categoryData = Object.keys(categoryMap).map((key, index) => ({
            name: key,
            population: categoryMap[key],
            color: getConsistentColor(index),
            legendFontColor: theme.colors.textSecondary,
            legendFontSize: 12
        })).sort((a, b) => b.population - a.population); // Sort by biggest expense

        // 3. Weekly Spending (Bar Chart) - Last 7 Days
        const last7DaysLabels = [];
        const last7DaysData = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }); // Mon, Tue...
            last7DaysLabels.push(dayName);

            // Sum expenses + savings for this day
            const dayTotal = allOutflows
                .filter(t => {
                    const tDate = new Date(t.date);
                    return tDate.getDate() === d.getDate() &&
                        tDate.getMonth() === d.getMonth() &&
                        tDate.getFullYear() === d.getFullYear();
                })
                .reduce((sum, t) => sum + Number(t.amount), 0);

            last7DaysData.push(dayTotal);
        }

        // 4. Monthly Trend (Line Chart) - Last 6 Months
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const trendLabels = [];
        const trendDataPoints = [];

        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            trendLabels.push(months[d.getMonth()]);
            trendDataPoints.push(0);
        }

        allOutflows.forEach(t => {
            const date = new Date(t.date);
            const monthIndex = date.getMonth();
            const year = date.getFullYear();

            for (let i = 0; i < 6; i++) {
                const windowDate = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1);
                if (windowDate.getMonth() === monthIndex && windowDate.getFullYear() === year) {
                    trendDataPoints[i] += Number(t.amount);
                }
            }
        });

        return {
            totalIncome,
            totalExpense,
            totalSavings,
            savingsRate,
            categoryData,
            weeklyData: {
                labels: last7DaysLabels,
                datasets: [{ data: last7DaysData }]
            },
            trendData: {
                labels: trendLabels,
                datasets: [{ data: trendDataPoints, color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})` }] // White line for gradient
            }
        };
    }, [transactions]);

    const chartConfig = {
        backgroundGradientFrom: "#fff",
        backgroundGradientTo: "#fff",
        color: (opacity = 1) => theme.colors.primary,
        labelColor: (opacity = 1) => theme.colors.textSecondary,
        strokeWidth: 2,
        barPercentage: 0.7,
        useShadowColorFromDataset: false,
        decimalPlaces: 0,
    };

    const gradientChartConfig = {
        ...chartConfig,
        backgroundGradientFrom: theme.colors.primary,
        backgroundGradientTo: theme.colors.secondary,
        color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
        propsForDots: { r: "4", strokeWidth: "2", stroke: "#fff" }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>Analytics</Text>
            </LinearGradient>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
                showsVerticalScrollIndicator={false}
            >
                {/* 1. Summary Cards Row */}
                <View style={styles.summaryRow}>
                    <View style={[styles.summaryCard, { backgroundColor: '#E3F2FD' }]}>
                        <View style={styles.summaryIconContainer}>
                            <Ionicons name="arrow-down" size={16} color="#1976D2" />
                        </View>
                        <Text style={styles.summaryLabel}>Income</Text>
                        <Text style={[styles.summaryValue, { color: '#1976D2' }]}>${analyticsData.totalIncome}</Text>
                    </View>
                    <View style={[styles.summaryCard, { backgroundColor: '#FFEBEE' }]}>
                        <View style={[styles.summaryIconContainer, { backgroundColor: 'rgba(211, 47, 47, 0.1)' }]}>
                            <Ionicons name="arrow-up" size={16} color="#D32F2F" />
                        </View>
                        <Text style={styles.summaryLabel}>Expense</Text>
                        <Text style={[styles.summaryValue, { color: '#D32F2F' }]}>${analyticsData.totalExpense}</Text>
                    </View>
                </View>

                <View style={styles.summaryRow}>
                    <View style={[styles.summaryCard, { backgroundColor: '#E0F2F1', flex: 1 }]}>
                        <View style={[styles.summaryIconContainer, { backgroundColor: 'rgba(38, 166, 154, 0.1)' }]}>
                            <Ionicons name="wallet" size={16} color="#009688" />
                        </View>
                        <Text style={styles.summaryLabel}>Total Savings (Goal)</Text>
                        <Text style={[styles.summaryValue, { color: '#009688' }]}>${analyticsData.totalSavings}</Text>
                    </View>
                </View>

                {/* Savings Rate Card */}
                <LinearGradient colors={[theme.colors.primary, theme.colors.accent]} style={styles.savingsCard}>
                    <View style={styles.savingsContent}>
                        <View>
                            <Text style={styles.savingsLabel}>Savings Rate</Text>
                            <Text style={styles.savingsValue}>{analyticsData.savingsRate}%</Text>
                        </View>
                        <View style={styles.savingsIcon}>
                            <Ionicons name="wallet" size={32} color="white" />
                        </View>
                    </View>
                </LinearGradient>


                {/* 2. Monthly Trend (Line Chart) - Feature Chart */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Monthly Spending Trend</Text>
                    <LinearGradient
                        colors={[theme.colors.primary, theme.colors.secondary]}
                        style={styles.chartCardGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <LineChart
                            data={analyticsData.trendData}
                            width={screenWidth - 40} // Full width minus padding
                            height={220}
                            chartConfig={gradientChartConfig}
                            bezier
                            style={styles.chart}
                            withInnerLines={false}
                            withOuterLines={false}
                        />
                    </LinearGradient>
                </View>

                {/* 3. Weekly Breakdown (Bar Chart) */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>This Week</Text>
                    <View style={styles.chartCardWhite}>
                        <BarChart
                            data={analyticsData.weeklyData}
                            width={screenWidth - 60} // Adjusted for better fit
                            height={240} // Increased height to prevent top label clipping
                            chartConfig={{
                                ...chartConfig,
                                propsForBackgroundLines: {
                                    strokeDasharray: "", // Solid lines
                                },
                            }}
                            style={{
                                ...styles.chart,
                                paddingRight: 40, // Add padding to right to prevent last label cut off
                            }}
                            showValuesOnTopOfBars
                            fromZero
                            withInnerLines={false}
                        />
                    </View>
                </View>

                {/* 4. Category Breakdown (Pie Chart) */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Spending by Category</Text>
                    <View style={styles.chartCardWhite}>
                        {analyticsData.categoryData.length > 0 ? (
                            <PieChart
                                data={analyticsData.categoryData}
                                width={screenWidth - 80} // Fix: Match BarChart width
                                height={220}
                                chartConfig={chartConfig}
                                accessor={"population"}
                                backgroundColor={"transparent"}
                                paddingLeft={"15"}
                                center={[10, 0]}
                                absolute
                            />
                        ) : (
                            <View style={styles.noData}>
                                <Text style={styles.noDataText}>No expense data available</Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

// Helper for vibrant colors
function getConsistentColor(index) {
    const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
        '#FF9F40', '#E7E9ED', '#71B37C', '#EC932F', '#5D4037'
    ];
    return colors[index % colors.length];
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 25,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
    },
    content: {
        padding: 20,
        marginTop: -10, // Pull up to overlap slightly if needed, or just gap
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    summaryCard: {
        flex: 0.48,
        padding: 16,
        borderRadius: 20,
        justifyContent: 'center',
    },
    summaryIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#6C757D',
        fontWeight: '600',
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    savingsCard: {
        borderRadius: 20,
        padding: 24,
        marginBottom: 30,
        backgroundColor: theme.colors.primary, // Fallback
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    savingsContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    savingsLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '600',
    },
    savingsValue: {
        color: 'white',
        fontSize: 32,
        fontWeight: 'bold',
    },
    savingsIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionContainer: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#343A40',
        marginBottom: 16,
        marginLeft: 4,
    },
    chartCardGradient: {
        borderRadius: 24,
        padding: 0,
        paddingVertical: 16,
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    chartCardWhite: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    chart: {
        borderRadius: 16,
    },
    noData: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noDataText: {
        color: '#ADB5BD',
        fontWeight: '500',
    }
});
