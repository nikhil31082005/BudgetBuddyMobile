const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

// Path to the service account key file
const serviceAccountPath = path.join(__dirname, '../../serviceAccountKey.json');

try {
    const serviceAccount = require(serviceAccountPath);
    console.log('Found serviceAccountKey.json, initializing Firebase with credentials...');
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} catch (error) {
    console.warn('WARNING: serviceAccountKey.json not found in server root.');
    console.warn('Using default application credentials or mock mode.');

    if (!admin.apps.length) {
        admin.initializeApp();
    }
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
