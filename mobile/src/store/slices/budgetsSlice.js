import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getBudgets, addBudget, deleteBudget } from '../../services/api';

// Async Thunks using Backend API
export const fetchBudgets = createAsyncThunk('budgets/fetchBudgets', async (_, { rejectWithValue }) => {
    try {
        const response = await getBudgets();
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const addNewBudget = createAsyncThunk('budgets/addNewBudget', async (budgetData, { rejectWithValue }) => {
    try {
        const response = await addBudget(budgetData);
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const removeBudget = createAsyncThunk('budgets/removeBudget', async (budgetId, { rejectWithValue }) => {
    try {
        await deleteBudget(budgetId);
        return budgetId;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});


const budgetsSlice = createSlice({
    name: 'budgets',
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        // Optimistic updates or pure local state if needed
    },
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchBudgets.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchBudgets.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchBudgets.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Add
            .addCase(addNewBudget.fulfilled, (state, action) => {
                state.items.push(action.payload);
            })
            // Remove
            .addCase(removeBudget.fulfilled, (state, action) => {
                state.items = state.items.filter(b => b.id !== action.payload);
            });
    },
});

export const selectAllBudgets = (state) => state.budgets.items;
export const selectBudgetsStatus = (state) => state.budgets.status;

export default budgetsSlice.reducer;
