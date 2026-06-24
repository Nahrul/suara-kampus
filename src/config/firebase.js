import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration (Spark Plan Free Tier)
// NOTE: Silakan ganti dengan konfigurasi Firebase milik Anda di Firebase Console.
const firebaseConfig = {
  apiKey: "AIzaSyD-6ZUaIJtrB8o8s-qbaZ0ilsazKO5Z9f4",
  authDomain: "suara-kampus-e8fe3.firebaseapp.com",
  projectId: "suara-kampus-e8fe3",
  storageBucket: "suara-kampus-e8fe3.firebasestorage.app",
  messagingSenderId: "113309144091",
  appId: "1:113309144091:web:3e544239da4da974fdd4be"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth with AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

export { app, auth, db };
