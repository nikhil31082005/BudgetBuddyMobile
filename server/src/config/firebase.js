const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

// Path to the service account key file
const serviceAccountPath = path.join(__dirname, '../../serviceAccountKey.json');

try {
    let serviceAccount;

    // 1. Try Environment Variable (Production/Render)
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        console.log('Initializing Firebase from Environment Variable...');
        // Handle escaped newlines if any
        const keyString = process.env.FIREBASE_SERVICE_ACCOUNT.replace(/\\n/g, '\n');
        serviceAccount = JSON.parse(keyString);
    }
    // 2. Try Local File (Development)
    else {
        // Only require if env var is missing to avoid "module not found" in prod
        try {
            serviceAccount = require(serviceAccountPath);
            console.log('Found serviceAccountKey.json, initializing Firebase...');
        } catch (err) {
            // File not found
        }
    }

    if (serviceAccount) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    } else {
        throw new Error('No service account found');
    }
} catch (error) {
    console.warn('WARNING: Firebase credential NOT found.');
    console.warn('Server will fail to connect to DB unless default credentials work.');

    if (!admin.apps.length) {
        admin.initializeApp();
    }
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
