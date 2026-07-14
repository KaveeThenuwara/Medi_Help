import React, { createContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword as fbSignIn,
  createUserWithEmailAndPassword as fbCreateUser,
  signOut as fbSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, isFirebaseConfigured } from '../firebase/config';
import { dbService } from '../services/dbService';

export const AuthContext = createContext();

const CURRENT_USER_SESSION_KEY = '@medihelp_current_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // Auth credentials representation
  const [userData, setUserData] = useState(null); // Database profile details (name, phone, etc.)
  const [loading, setLoading] = useState(true);

  // Initialize and check persistent auth session
  useEffect(() => {
    let unsubscribe = () => {};

    if (isFirebaseConfigured) {
      // Real Firebase Authentication listener
      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            // Load custom profile data from Firestore
            const data = await dbService.getUser(firebaseUser.uid);
            setUser(firebaseUser);
            if (data) {
              setUserData(data);
            } else {
              // Fallback if Firestore document is missing
              setUserData({ 
                name: firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User', 
                email: firebaseUser.email || '', 
                phone: '',
                role: 'patient'
              });
            }
          } catch (e) {
            console.error("Error loading user profile from Firestore:", e);
            setUser(firebaseUser);
            setUserData({ 
              name: firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User', 
              email: firebaseUser.email || '', 
              phone: '',
              role: 'patient'
            });
          }
        } else {
          setUser(null);
          setUserData(null);
        }
        setLoading(false);
      });
    } else {
      // Mock AsyncStorage-based session check
      const checkMockSession = async () => {
        try {
          const cachedUid = await AsyncStorage.getItem(CURRENT_USER_SESSION_KEY);
          if (cachedUid) {
            const data = await dbService.getUser(cachedUid);
            if (data) {
              setUser({ uid: cachedUid, email: data.email });
              setUserData(data);
            }
          }
        } catch (e) {
          console.error("Error loading mock user session:", e);
        } finally {
          setLoading(false);
        }
      };

      checkMockSession();
    }

    return () => unsubscribe();
  }, []);

  // --- ACTIONS ---

  const login = async (email, password) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        // Real Login
        const credential = await fbSignIn(auth, email, password);
        const data = await dbService.getUser(credential.user.uid);
        setUser(credential.user);
        setUserData(data);
        return { success: true };
      } else {
        // Mock Login
        // Load all mock users
        const usersVal = await AsyncStorage.getItem('@medihelp_mock_users');
        const users = usersVal ? JSON.parse(usersVal) : {};
        
        // Find matching email
        const matchedUid = Object.keys(users).find(
          uid => users[uid].email.toLowerCase() === email.toLowerCase()
        );

        if (!matchedUid) {
          throw new Error("Invalid email or password.");
        }

        // Simulating matching password check (accept password length check for mock simplicity)
        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters.");
        }

        const data = users[matchedUid];
        await AsyncStorage.setItem(CURRENT_USER_SESSION_KEY, matchedUid);
        setUser({ uid: matchedUid, email: data.email });
        setUserData(data);
        return { success: true };
      }
    } catch (error) {
      console.error("Login failure:", error);
      let errorMsg = "Login failed. Please check your credentials.";
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errorMsg = "Incorrect email or password.";
      } else if (error.message) {
        errorMsg = error.message;
      }
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, name, phone, role = 'patient', specialization = '', hospital = '') => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        // Real Registration
        const credential = await fbCreateUser(auth, email, password);
        const data = await dbService.registerUser(credential.user.uid, name, email, phone, role, specialization, hospital);
        setUser(credential.user);
        setUserData(data);
        return { success: true };
      } else {
        // Mock Registration
        // Check if user already exists
        const usersVal = await AsyncStorage.getItem('@medihelp_mock_users');
        const users = usersVal ? JSON.parse(usersVal) : {};
        
        const emailExists = Object.keys(users).some(
          uid => users[uid].email.toLowerCase() === email.toLowerCase()
        );

        if (emailExists) {
          throw new Error("Email already registered.");
        }

        const mockUid = `mock_user_${Date.now()}`;
        const data = await dbService.registerUser(mockUid, name, email, phone, role, specialization, hospital);
        await AsyncStorage.setItem(CURRENT_USER_SESSION_KEY, mockUid);
        setUser({ uid: mockUid, email });
        setUserData(data);
        return { success: true };
      }
    } catch (error) {
      console.error("Registration failure:", error);
      let errorMsg = "Registration failed. Please try again.";
      if (error.code === 'auth/email-already-in-use') {
        errorMsg = "The email address is already in use.";
      } else if (error.code === 'auth/invalid-email') {
        errorMsg = "The email address is invalid.";
      } else if (error.code === 'auth/weak-password') {
        errorMsg = "The password is too weak.";
      } else if (error.message) {
        errorMsg = error.message;
      }
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured) {
        await fbSignOut(auth);
      } else {
        await AsyncStorage.removeItem(CURRENT_USER_SESSION_KEY);
      }
      setUser(null);
      setUserData(null);
      return { success: true };
    } catch (error) {
      console.error("Logout failure:", error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (name, phone) => {
    if (!user) return { success: false, error: "Not authenticated" };
    setLoading(true);
    try {
      const updatedData = await dbService.updateUser(user.uid, name, phone);
      setUserData(updatedData);
      return { success: true };
    } catch (error) {
      console.error("Update profile failure:", error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
