// Firebase configuration and initialization for React Native
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration - same as website
const firebaseConfig = {
  apiKey: "AIzaSyA5vZqIzCKbZB_OpWmJZ5ddhb78hw8LK4I",
  authDomain: "woodwise-49648.firebaseapp.com",
  projectId: "woodwise-49648",
  storageBucket: "woodwise-49648.firebasestorage.app",
  messagingSenderId: "37370999370",
  appId: "1:37370999370:web:0c71ffe34001fdcc22ecb3",
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
  // Use React Native persistence with AsyncStorage
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
  db = getFirestore(app);
} else {
  app = getApps()[0];
  // Get existing auth instance
  const { getAuth } = require('firebase/auth');
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
