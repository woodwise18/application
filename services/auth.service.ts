/**
 * Authentication Service for React Native
 * Uses Firebase COMPAT API (required for Expo Go)
 * Matches website_woodwise authentication implementation
 */
import { firebase, auth, db } from '@/lib/firebase';

export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: any;
  lastLogin: any;
}

/**
 * Sign up a new user with email and password
 */
export async function signUp(
  email: string,
  password: string,
  displayName: string
) {
  try {
    // Create user account using COMPAT API
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;

    // Update user profile with display name
    if (user) {
      try {
        await user.updateProfile({
          displayName: displayName,
        });
      } catch (profileError) {
        // Continue even if profile update fails
      }

      // Create user document in Firestore with retry logic using COMPAT API
      const userData = {
        uid: user.uid,
        email: user.email || email,
        displayName: displayName,
        photoURL: null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
      };
      
      try {
        await db.collection('users').doc(user.uid).set(userData);
      } catch (firestoreError: any) {
        // Try one more time with a delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        try {
          await db.collection('users').doc(user.uid).set(userData);
        } catch (retryError) {
          // Don't throw - user account is created
        }
      }
    }

    return userCredential;
  } catch (error: any) {
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Sign in an existing user
 */
export async function signIn(email: string, password: string) {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    
    // Update last login time using COMPAT API
    if (userCredential.user) {
      try {
        await db.collection('users').doc(userCredential.user.uid).set(
          {
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      } catch (updateError) {
        // Don't throw - sign in was successful
      }
    }

    return userCredential;
  } catch (error: any) {
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Sign out the current user
 */
export async function logOut(): Promise<void> {
  try {
    await auth.signOut();
  } catch (error: any) {
    throw new Error('Failed to sign out. Please try again.');
  }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<void> {
  try {
    await auth.sendPasswordResetEmail(email);
  } catch (error: any) {
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Get user data from Firestore
 */
export async function getUserData(uid: string): Promise<UserData | null> {
  try {
    const userDoc = await db.collection('users').doc(uid).get();
    if (userDoc.exists) {
      return userDoc.data() as UserData;
    }
    return null;
  } catch (error) {
    return null;
  }
}

/**
 * Get current user
 */
export function getCurrentUser() {
  return auth.currentUser;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return auth.currentUser !== null;
}

/**
 * Convert Firebase error codes to user-friendly messages
 */
function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Invalid email address format.';
    case 'auth/operation-not-allowed':
      return 'Email/password accounts are not enabled. Please contact support.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please sign up first.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Invalid email or password. Please check your credentials and try again.';
    default:
      return 'An error occurred. Please try again.';
  }
}
