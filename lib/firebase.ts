// Firebase COMPAT mode - the ONLY way that works with Expo Go
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA5vZqIzCKbZB_OpWmJZ5ddhb78hw8LK4I",
  authDomain: "woodwise-49648.firebaseapp.com",
  projectId: "woodwise-49648",
  storageBucket: "woodwise-49648.firebasestorage.app",
  messagingSenderId: "37370999370",
  appId: "1:37370999370:web:0c71ffe34001fdcc22ecb3",
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

export { firebase, auth, db, storage };
