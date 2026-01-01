# Firebase Setup Instructions for Budget Buddy

To make the application "Production Ready" and use a real database, you need to provide a **Service Account Key** for the backend.

## 1. Generate Service Account Key (Backend)

The Node.js server needs this key to read/write to your Firestore database securely.

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Select your project (or create one).
3.  Click the **Gear Icon** (Settings) -> **Project Settings**.
4.  Navigate to the **Service accounts** tab.
5.  Click **Generate new private key** -> **Generate key**.
6.  A JSON file will be downloaded to your computer.
7.  **Rename** this file to: `serviceAccountKey.json`
8.  **Move** this file into the server folder:
    `e:\BudgetBuddyApplication\server\serviceAccountKey.json`

## 2. Verify Database Rules

Ensure your Firestore database is created in the Firebase Console:
1.  Go to **Firestore Database** in the left menu.
2.  Click **Create Database** (if not created).
3.  Start in **Production mode** or **Test mode**.

## 3. Restart Server

After placing the file:
1.  Stop the server if it's running (Ctrl+C).
2.  Run `npm run dev` in the `server` directory.
3.  The console should say: `Found serviceAccountKey.json, initializing Firebase with credentials...`

## Note on Frontend Config

For this implementation, the Mobile App communicates directly with your Backend Server. Therefore, you do **not** strictly need to add the "google-services.json" or Client SDK config to the mobile app for the basic CRUD features to work, as the server handles the database interactions.

## 4. Client-Side Authentication Setup (Mobile)

To enable **Login** and **Register** in the app, you must fill in `mobile/src/config/firebaseConfig.js` with your Firebase Web Configuration.

1.  Go to **Project Settings** > **General** in the [Firebase Console](https://console.firebase.google.com/).
2.  Scroll down to **Your apps**.
3.  Click the **Web (</>)** icon (if you haven't added an app yet) or select your Web Access.
4.  Register the app (e.g., name it "BudgetBuddyMobile").
5.  **Copy the `firebaseConfig` object** shown in the code snippet. It looks like this:
    ```javascript
    const firebaseConfig = {
      apiKey: "AIzaSy...",
      authDomain: "project-id.firebaseapp.com",
      projectId: "project-id",
      storageBucket: "project-id.appspot.com",
      messagingSenderId: "...",
      appId: "..."
    };
    ```
6.  **Paste** these values into `e:\BudgetBuddyApplication\mobile\src\config\firebaseConfig.js`.

### Why "Web" Config?
We are using the Firebase JavaScript SDK for React Native (via Expo), which requires the Web Configuration keys to initialize `firebase/auth`.
