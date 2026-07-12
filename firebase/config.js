import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeAuth, 
  getReactNativePersistence 
} from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration placeholder. 
// Replace these values with your actual Firebase project settings.
const firebaseConfig = {
  apiKey: "PLACEHOLDER_API_KEY",
  authDomain: "medihelp-app.firebaseapp.com",
  projectId: "medihelp-app",
  storageBucket: "medihelp-app.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};

// Check if credentials have been replaced with real ones
export const isFirebaseConfigured = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "PLACEHOLDER_API_KEY" &&
  !firebaseConfig.apiKey.includes("PLACEHOLDER");

let app;
let auth;
let db;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
    db = initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true
    });
    console.log("Firebase services initialized successfully.");
  } catch (error) {
    console.error("Error initializing real Firebase services:", error);
  }
} else {
  console.log("Using Mock Database services (Firebase configuration not provided or contains placeholders).");
}

export { auth, db };
export default app;
