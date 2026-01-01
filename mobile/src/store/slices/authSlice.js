import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { initializeApp, getApp, getApps } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from '../../config/firebaseConfig';

// Initialize Firebase Client with Persistence (Safe for Hot Reload)
let auth;
if (getApps().length === 0) {
    try {
        const app = initializeApp(firebaseConfig);
        auth = initializeAuth(app, {
            persistence: getReactNativePersistence(ReactNativeAsyncStorage)
        });
    } catch (e) {
        console.warn("Firebase Init Error:", e);
    }
} else {
    const app = getApp();
    auth = getAuth(app); // Get existing auth instance
}

// Helper to serialize user object (avoid non-serializable data)
const serializeUser = (user) => {
    if (!user) return null;
    return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        metadata: {
            creationTime: user.metadata?.creationTime,
            lastSignInTime: user.metadata?.lastSignInTime,
        }
    };
};

// Thunks
export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
    try {
        if (!auth) throw new Error("Firebase not initialized");
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return serializeUser(userCredential.user);
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const register = createAsyncThunk('auth/register', async ({ email, password }, { rejectWithValue }) => {
    try {
        if (!auth) throw new Error("Firebase not initialized");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return serializeUser(userCredential.user);
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const logout = createAsyncThunk('auth/logout', async () => {
    if (auth) await signOut(auth);
});

export const updateUserProfile = createAsyncThunk('auth/updateProfile', async ({ displayName, photoURL }, { rejectWithValue }) => {
    try {
        if (!auth || !auth.currentUser) throw new Error("No user logged in");
        await updateProfile(auth.currentUser, { displayName, photoURL });
        // Return updated user object
        return serializeUser(auth.currentUser);
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const checkAuthState = createAsyncThunk('auth/checkState', async (_, { dispatch }) => {
    if (!auth) return;
    return new Promise((resolve) => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            unsubscribe();
            resolve(serializeUser(user));
        });
    });
});

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        status: 'idle',
        error: null,
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            state.status = 'succeeded';
        },
        setMockUser: (state, action) => {
            state.user = action.payload;
            state.status = 'succeeded';
        },
        setMonthlyGoal: (state, action) => {
            if (state.user) {
                // If user object exists, add/update monthlyGoal property
                // Note: ideally we merge this deep, but for now top-level prop on user object
                state.user = { ...state.user, monthlyGoal: action.payload };
            }
        }
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(login.pending, (state) => { state.status = 'loading'; state.error = null; })
            .addCase(login.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload;
            })
            .addCase(login.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Register
            .addCase(register.pending, (state) => { state.status = 'loading'; state.error = null; })
            .addCase(register.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload;
            })
            .addCase(register.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Update Profile
            .addCase(updateUserProfile.pending, (state) => { state.status = 'loading'; })
            .addCase(updateUserProfile.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload;
            })
            .addCase(updateUserProfile.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Check Auth State (Fulfilled)
            .addCase(checkAuthState.fulfilled, (state, action) => {
                if (action.payload) {
                    state.user = action.payload;
                    state.status = 'succeeded';
                } else {
                    state.user = null;
                    state.status = 'idle';
                }
            })
            // Logout
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.status = 'idle';
            });
    }
});

export const { setMockUser, setUser, setMonthlyGoal } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
