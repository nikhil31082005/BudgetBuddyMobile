import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchGoals = createAsyncThunk('goals/fetchGoals', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get('/goals');
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const addGoal = createAsyncThunk('goals/addGoal', async (goalData, { rejectWithValue }) => {
    try {
        const response = await api.post('/goals', goalData);
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const addMoneyToGoal = createAsyncThunk('goals/addMoneyToGoal', async ({ id, amount }, { rejectWithValue }) => {
    try {
        const response = await api.post(`/goals/${id}/add-money`, { amount });
        return response.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const deleteGoal = createAsyncThunk('goals/deleteGoal', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/goals/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

// Async Thunk to close a goal
export const closeGoal = createAsyncThunk(
    'goals/closeGoal',
    async ({ id, status, spentAmount }, { rejectWithValue }) => {
        try {
            await api.post(`/goals/${id}/close`, { status, spentAmount });
            // Return input args so reducer can update local state immediately
            return { id, status, spentAmount };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const goalsSlice = createSlice({
    name: 'goals',
    initialState: {
        items: [],
        status: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Goals
            .addCase(fetchGoals.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchGoals.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchGoals.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            })
            // Add Goal
            .addCase(addGoal.fulfilled, (state, action) => {
                state.items.push(action.payload);
            })
            // Add Money
            .addCase(addMoneyToGoal.fulfilled, (state, action) => {
                const index = state.items.findIndex(g => g.id === action.payload.goal.id);
                if (index !== -1) {
                    state.items[index] = action.payload.goal;
                }
            })
            // Close Goal (Update local state)
            .addCase(closeGoal.fulfilled, (state, action) => {
                const index = state.items.findIndex(g => g.id === action.payload.id);
                if (index !== -1) {
                    state.items[index].status = action.payload.status;
                    state.items[index].spentAmount = action.payload.spentAmount;
                    // We might keep it in the list but filter it out in UI active view
                }
            })
            // Delete Goal
            .addCase(deleteGoal.fulfilled, (state, action) => {
                state.items = state.items.filter((g) => g.id !== action.payload);
            });
    },
});

export const selectGoals = (state) => state.goals.items;
export const selectGoalsStatus = (state) => state.goals.status;

export default goalsSlice.reducer;
