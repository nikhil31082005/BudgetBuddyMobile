import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { theme } from '../../styles/theme';
import { useDispatch, useSelector } from 'react-redux';
import { register, selectAuthStatus, selectAuthError } from '../../store/slices/authSlice';

export default function RegisterScreen({ navigation }) {
    const dispatch = useDispatch();
    const status = useSelector(selectAuthStatus);
    const error = useSelector(selectAuthError);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        if (error) {
            Alert.alert('Registration Failed', error);
        }
    }, [error]);

    const handleRegister = () => {
        if (email && password) {
            dispatch(register({ email, password }));
        } else {
            Alert.alert('Error', 'Please enter email and password');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Create Account</Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={theme.colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={theme.colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={status === 'loading'}>
                {status === 'loading' ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text style={styles.buttonText}>Sign Up</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.link}>Already have an account? Log In</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        ...theme.typography.h1,
        color: theme.colors.primary,
        marginBottom: 40,
        textAlign: 'center',
    },
    input: {
        backgroundColor: theme.colors.surface,
        padding: 16,
        borderRadius: theme.borderRadius.m,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.colors.border,
        color: theme.colors.text
    },
    button: {
        backgroundColor: theme.colors.primary,
        padding: 16,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20,
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    link: {
        textAlign: 'center',
        color: theme.colors.textSecondary,
        marginTop: 10,
    }
});
