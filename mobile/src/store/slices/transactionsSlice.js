import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { getTransactions, addTransaction as apiAddTransaction } from '../../services/api';

// Async Thunk to fetch transactions
export const fetchTransactions = createAsyncThunk(
    'transactions/fetchTransactions',
    async () => {
        const response = await getTransactions();
        return response.data;
    }
);

// Async Thunk to add transaction
export const addNewTransaction = createAsyncThunk(
    'transactions/addNewTransaction',
    async (transactionData) => {
        const response = await apiAddTransaction(transactionData);
        // Ideally the API should return the new object including the ID.
        // Based on our controller, it returns: { message, data: { ... } } or { id, message, ... }
        // Let's normalize what we return to the reducer
        return response.data; // This might be { id, message, ... }
    }
);

const transactionsSlice = createSlice({
    name: 'transactions',
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        // Standard reducers if needed
    },
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchTransactions.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchTransactions.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload; // Replace list
            })
            .addCase(fetchTransactions.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            })
            // Add
            .addCase(addNewTransaction.fulfilled, (state, action) => {
                // Optimistic update logic could go here, or we trust the API response
                // If action.payload contains the full transaction object:
                // Our API returns: 
                // Mock:  { message: 'Transaction added', data: { id, ... } } -> so payload is that object
                // Prod:  { id, message, ...transactionBody } -> so payload is that object

                // Let's robustly check what we got.
                let newTx = action.payload;
                if (newTx.data) newTx = newTx.data; // Handle Mock response structure if nested

                // Unshift to add to top
                state.items.unshift(newTx);
            });
    },
});

export default transactionsSlice.reducer;
export const selectAllTransactions = (state) => state.transactions.items;
export const selectTransactionsStatus = (state) => state.transactions.status;

// Selectors for Analytics (Client Side Calculation)
// This avoids calling /api/analytics entirely!
// Memoized Selector
export const selectIncomeExpenseTotals = createSelector(
    [selectAllTransactions],
    (transactions) => {
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Number(t.amount), 0);
        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Number(t.amount), 0);
        const savings = transactions
            .filter(t => t.type === 'saving')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        // Treat savings as an expense for the "Total Expense" display
        const totalExpense = expense + savings;

        return { income, expense: totalExpense, savings, balance: income - totalExpense };
    }
);
