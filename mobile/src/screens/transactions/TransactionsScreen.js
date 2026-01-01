import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector } from 'react-redux';
import { selectAllTransactions } from '../../store/slices/transactionsSlice';

export default function TransactionsScreen({ navigation }) {
    const allTransactions = useSelector(selectAllTransactions);
    const [filter, setFilter] = useState('All'); // All, Income, Expense
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredData, setFilteredData] = useState([]);

    useEffect(() => {
        let result = allTransactions;

        // 1. Filter by Type
        if (filter !== 'All') {
            result = result.filter(t => t.type.toLowerCase() === filter.toLowerCase());
        }

        // 2. Filter by Search
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(t =>
                (t.notes && t.notes.toLowerCase().includes(query)) ||
                (t.category && t.category.toLowerCase().includes(query))
            );
        }

        setFilteredData(result);
    }, [allTransactions, filter, searchQuery]);

    const renderItem = ({ item }) => {
        const isSaving = item.type === 'saving';
        const isIncome = item.type === 'income';
        const isExpense = item.type === 'expense';

        let color = '#C62828'; // Default Expense Red
        let bgColor = '#FFEBEE';
        let icon = 'arrow-up';

        if (isIncome) {
            color = '#2E7D32';
            bgColor = '#E8F5E9';
            icon = 'arrow-down';
        } else if (isSaving) {
            color = '#1976D2'; // Blue for Saving
            bgColor = '#E3F2FD';
            icon = 'wallet-outline';
        }

        return (
            <View style={styles.card}>
                <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
                    <Ionicons name={icon} size={24} color={color} />
                </View>
                <View style={styles.details}>
                    <Text style={styles.title}>{item.notes || item.category}</Text>
                    <Text style={styles.subtitle}>{item.category} • {new Date(item.date).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.amount, { color: color }]}>
                    {isIncome ? '+' : '-'}₹{Number(item.amount).toFixed(2)}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.secondary]}
                style={styles.header}
            >
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>All Transactions</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search transactions..."
                        placeholderTextColor="#999"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </LinearGradient>

            {/* Filter Tabs */}
            <View style={styles.filterRow}>
                {['All', 'Expense', 'Income'].map(f => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filterChip, filter === f && styles.activeFilterChip]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterText, filter === f && styles.activeFilterText]}>{f}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* List */}
            <FlatList
                data={filteredData}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No transactions found</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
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
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        height: '100%',
        fontSize: 16,
        color: '#333',
    },
    filterRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginVertical: 16,
    },
    filterChip: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#E9ECEF',
        marginRight: 10,
    },
    activeFilterChip: {
        backgroundColor: theme.colors.primary,
    },
    filterText: {
        color: '#495057',
        fontWeight: '600',
    },
    activeFilterText: {
        color: 'white',
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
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
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#212529',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 12,
        color: '#868E96',
    },
    amount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: '#ADB5BD',
        fontSize: 16,
    }
});
