import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeAuth, 
  getReactNativePersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Firebase configuration placeholder. 
// Replace these values with your actual Firebase project settings.
const firebaseConfig = {
  apiKey: "AIzaSyCNZR1QyU2o30NvWCVAskfruInf0zHaacY",
  authDomain: "medi-help-app-c6eb2.firebaseapp.com",
  projectId: "medi-help-app-c6eb2",
  storageBucket: "medi-help-app-c6eb2.firebasestorage.app",
  messagingSenderId: "693862235503",
  appId: "1:693862235503:web:bdf8e0f31e8918f77afc9a",
  measurementId: "G-65W5E02SNT"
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
    
    // Choose correct persistence depending on the platform (Web vs Native)
    const persistence = Platform.OS === 'web' 
      ? browserLocalPersistence 
      : getReactNativePersistence(AsyncStorage);

    auth = initializeAuth(app, {
      persistence: persistence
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
