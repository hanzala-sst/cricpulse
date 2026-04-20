import { initializeApp } from 'firebase/app';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import {
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
    query,
    where,
    getDocs
} from 'firebase/firestore';

/**
 * Firebase Configuration
 * Replace with your actual Firebase project config from Firebase Console
 */
const firebaseConfig = {
    apiKey: "AIzaSyB19LLaiF_mEXdis3UUHomeU3GBqIkaZFc",
    authDomain: "cricpulse-22.firebaseapp.com",
    projectId: "cricpulse-22",
    storageBucket: "cricpulse-22.appspot.com",
    messagingSenderId: "479759762226",
    appId: "1:479759762226:web:ac89eeccae790337c44d2b"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

/**
 * Authentication Service Functions
 */

/**
 * Sign up with email and password
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>} User object with uid and email
 */
export async function signup(email, password) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create user document in Firestore
        await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        return {
            uid: user.uid,
            email: user.email
        };
    } catch (error) {
        throw new Error(`Sign up failed: ${error.message}`);
    }
}

/**
 * Login with email and password
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>} User object with uid and email
 */
export async function login(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return {
            uid: userCredential.user.uid,
            email: userCredential.user.email
        };
    } catch (error) {
        throw new Error(`Login failed: ${error.message}`);
    }
}

/**
 * Login with Google
 * @returns {Promise<Object>} User object with uid and email
 */
export async function loginWithGoogle() {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;

        // Create or update user document in Firestore
        await setDoc(
            doc(db, 'users', user.uid),
            {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                updatedAt: new Date()
            },
            { merge: true }
        );

        return {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName
        };
    } catch (error) {
        throw new Error(`Google login failed: ${error.message}`);
    }
}

/**
 * Logout current user
 * @returns {Promise<void>}
 */
export async function logout() {
    try {
        await signOut(auth);
    } catch (error) {
        throw new Error(`Logout failed: ${error.message}`);
    }
}

/**
 * Get current logged-in user
 * @returns {Object|null} User object or null if not logged in
 */
export function getCurrentUser() {
    return auth.currentUser;
}

/**
 * Subscribe to auth state changes
 * @param {Function} callback - Called with user object or null
 * @returns {Function} Unsubscribe function
 */
export function onAuthStateChange(callback) {
    return onAuthStateChanged(auth, (user) => {
        if (user) {
            callback({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName
            });
        } else {
            callback(null);
        }
    });
}

/**
 * Firestore Collections Reference
 */

/**
 * Get matches collection reference
 * @returns {CollectionReference} Firestore collection reference
 */
export function getMatchesCollection() {
    return collection(db, 'matches');
}

/**
 * Get players collection reference
 * @returns {CollectionReference} Firestore collection reference
 */
export function getPlayersCollection() {
    return collection(db, 'players');
}

/**
 * Firestore Helper Functions
 */

/**
 * Save match to Firestore
 * @param {Object} matchData - Match details
 * @returns {Promise<string>} Match document ID
 */
export async function saveMatch(matchData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const matchRef = doc(collection(db, 'matches'));
        await setDoc(matchRef, {
            ...matchData,
            createdBy: user.uid,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        return matchRef.id;
    } catch (error) {
        throw new Error(`Failed to save match: ${error.message}`);
    }
}

/**
 * Get all matches for current user
 * @returns {Promise<Array>} Array of match objects
 */
export async function getUserMatches() {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const q = query(collection(db, 'matches'), where('createdBy', '==', user.uid));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        throw new Error(`Failed to fetch matches: ${error.message}`);
    }
}

/**
 * Save player to Firestore
 * @param {Object} playerData - Player details
 * @returns {Promise<string>} Player document ID
 */
export async function savePlayer(playerData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const playerRef = doc(collection(db, 'players'));
        await setDoc(playerRef, {
            ...playerData,
            createdBy: user.uid,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        return playerRef.id;
    } catch (error) {
        throw new Error(`Failed to save player: ${error.message}`);
    }
}

/**
 * Get all players for current user
 * @returns {Promise<Array>} Array of player objects
 */
export async function getUserPlayers() {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const q = query(collection(db, 'players'), where('createdBy', '==', user.uid));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        throw new Error(`Failed to fetch players: ${error.message}`);
    }
}

export default {
    // Auth functions
    signup,
    login,
    loginWithGoogle,
    logout,
    getCurrentUser,
    onAuthStateChange,

    // Firestore references
    getMatchesCollection,
    getPlayersCollection,

    // Firestore helpers
    saveMatch,
    getUserMatches,
    savePlayer,
    getUserPlayers
};
