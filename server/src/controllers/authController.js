const { admin } = require('../config/firebase');

exports.register = async (req, res) => {
    const { email, password, displayName } = req.body;

    try {
        // In a real app, we might create the user here or the client does it via Firebase SDK
        // Here we'll assume the client sends a token or we proxy user creation (admin SDK)

        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName,
        });

        res.status(201).json({ message: 'User registered successfully', uid: userRecord.uid });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    // Typically with Firebase, login happens on client, then ID token is sent to server
    // This endpoint might be used to exchange credentials if strictly server-side, 
    // but usually we verify the ID token here.

    // For this exercise, we will assume we are validating an ID token sent in body 
    // or just mocking success for now as we don't have a frontend client token yet.

    res.status(200).json({ message: 'Login logic handled on client, verify token on protected routes' });
};
