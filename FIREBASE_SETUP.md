# Firebase Setup Guide for CricPulse

This guide will help you set up Firebase for authentication and data storage in CricPulse.

## Prerequisites

- A Google account
- Node.js and npm installed

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `CricPulse`
4. Accept the terms and click "Create project"
5. Wait for the project to be created

## Step 2: Create a Web App

1. In the Firebase Console, click the web icon (</> icon) to create a new web app
2. Enter app name: `CricPulse Web`
3. Click "Register app"
4. Copy the Firebase configuration object
5. Save these credentials - you'll need them for the .env file

## Step 3: Enable Authentication

### Enable Email/Password Auth:
1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Click **Email/Password**
3. Toggle "Enable" for Email/Password provider
4. Click "Save"

### Enable Google Auth:
1. In the same **Sign-in method** page, click **Google**
2. Toggle "Enable"
3. Enter a project support email
4. Click "Save"

## Step 4: Enable Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Choose "Start in production mode" (you'll set rules later)
4. Select the closest region to your users
5. Click "Create"

## Step 5: Set Up Environment Variables

1. Create a `.env` file in the project root (copy from `.env.example`)
2. Fill in your Firebase credentials:

```
VITE_FIREBASE_API_KEY=your_api_key_from_console
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Step 6: Install Dependencies

```bash
npm install
```

This will install the `firebase` package along with other dependencies.

## Step 7: Configure Firestore Security Rules

In Firebase Console, go to **Firestore Database** > **Rules** and paste this:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Users can only create/read/update their own matches
    match /matches/{matchId} {
      allow create: if request.auth != null;
      allow read, update, delete: if request.auth.uid == resource.data.createdBy;
    }

    // Users can only create/read/update their own players
    match /players/{playerId} {
      allow create: if request.auth != null;
      allow read, update, delete: if request.auth.uid == resource.data.createdBy;
    }
  }
}
```

Click "Publish" to apply the rules.

## Using Firebase in Your App

### Authentication

```javascript
import { signup, login, logout, getCurrentUser } from './services/firebase';

// Sign up
await signup('user@example.com', 'password123');

// Login
await login('user@example.com', 'password123');

// Google login
import { loginWithGoogle } from './services/firebase';
await loginWithGoogle();

// Logout
await logout();

// Get current user
const user = getCurrentUser();
```

### Saving Data

```javascript
import { saveMatch, savePlayer } from './services/firebase';

// Save a match
const matchId = await saveMatch({
  teamA: 'Team A',
  teamB: 'Team B',
  overs: 20
});

// Save a player
const playerId = await savePlayer({
  name: 'Player Name',
  role: 'batsman'
});
```

### Fetching Data

```javascript
import { getUserMatches, getUserPlayers } from './services/firebase';

// Get all matches for current user
const matches = await getUserMatches();

// Get all players for current user
const players = await getUserPlayers();
```

### Subscribe to Auth Changes

```javascript
import { onAuthStateChange } from './services/firebase';

// Subscribe to auth state
const unsubscribe = onAuthStateChange((user) => {
  if (user) {
    console.log('User logged in:', user.email);
  } else {
    console.log('User logged out');
  }
});

// Later, unsubscribe
unsubscribe();
```

## Troubleshooting

### "Missing or insufficient permissions"
- Check your Firestore security rules
- Make sure you're logged in before performing database operations
- Verify the user UID in the rules match your auth state

### "Firebase configuration invalid"
- Double-check your .env variables
- Make sure they match exactly from Firebase Console
- Restart your dev server after updating .env

### "VITE_FIREBASE_* is undefined"
- Make sure your .env file exists in the project root
- Environment variables in Vite must be prefixed with `VITE_`
- Restart the dev server after creating/updating .env

## Next Steps

1. Create login/signup pages using the auth functions
2. Integrate match and player data storage into your UI
3. Add real-time listeners for live updates
4. Set up user profiles in Firestore

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firestore Database](https://firebase.google.com/docs/firestore)
