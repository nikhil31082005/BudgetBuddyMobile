import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBaseUrl = () => {
    // If we have a hostUri (LAN IP from Expo Go), use it
    if (Constants.expoConfig?.hostUri) {
        const host = Constants.expoConfig.hostUri.split(':')[0];
        return `http://${host}:5000/api`;
    }

    // Fallback for Physical Device (Local Network)
    if (Platform.OS === 'android') {
        return 'http://192.168.18.30:5000/api';
    }

    return 'http://localhost:5000/api';
};

const API_URL = getBaseUrl();

console.log('API_URL configured as:', API_URL);

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getTransactions = () => api.get('/transactions');
export const addTransaction = (data) => api.post('/transactions', data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`);
export const getAnalytics = () => api.get('/analytics');

export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);

export const getBudgets = () => api.get('/budgets');
export const addBudget = (data) => api.post('/budgets', data);
export const deleteBudget = (id) => api.delete(`/budgets/${id}`);

export default api;
