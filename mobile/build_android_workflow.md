---
description: Build Android APK for testing
---

# Build Android App (APK)

This workflow guides you through creating an installable APK file for your Android device using EAS (Expo Application Services).

## Prerequisites

1.  **Expo Account**: You need an account at [expo.dev](https://expo.dev). Sign up if you haven't.
2.  **EAS CLI**: Install the build tool.
    ```powershell
    npm install -g eas-cli
    ```

## Step 1: Login to Expo

Authenticate your terminal with your Expo account.

**Important: Make sure you are in the `mobile` folder!**

```powershell
cd mobile
eas login
```

## Step 2: Configure Project for Building

Initialize the build configuration.

```powershell
eas build:configure
```

- When asked **"Which platforms would you like to configure for EAS Build?"**, select `All` or `Android`.
- This will create a file named `eas.json`.

## Step 3: Configure for APK (Preview)

By default, EAS builds an "App Bundle" for the Google Play Store. To build an APK you can install directly on your phone, we'll modify `eas.json`.

**Open `eas.json` and ensure the `preview` profile looks like this:**

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {}
  }
}
```

## Step 4: Run the Build

Run the build command for the `preview` profile.

```powershell
eas build -p android --profile preview
```

- EAS will upload your project and build it in the cloud.
- This process typically takes **10-20 minutes**.
- When finished, it will provide a **Download Link** or a **QR Code**.

## Step 5: Install on Phone

1.  Open the link on your Android phone.
2.  Download the `.apk` file.
3.  Tap to install. (You may need to allow installation from unknown sources).

---

> **Note**: If you see any errors about "credentials" or "keystores", simply follow the prompts to let EAS generate them for you.
