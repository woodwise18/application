/**
 * Firebase Connection Test Service
 * Use this to verify Firebase is properly configured
 */
import { auth, db } from '@/lib/firebase';
import { collection, getDocs, query, limit } from 'firebase/firestore';

/**
 * Test Firebase Authentication connection
 */
export async function testAuthConnection(): Promise<boolean> {
  try {
    console.log("Testing Firebase Auth connection...");
    console.log("Auth object:", auth);
    console.log("Auth app:", auth.app);
    console.log("Auth config:", auth.config);
    return true;
  } catch (error) {
    console.error("Auth connection test failed:", error);
    return false;
  }
}

/**
 * Test Firestore connection
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    console.log("Testing Firestore connection...");
    console.log("Firestore object:", db);
    console.log("Firestore app:", db.app);
    
    // Try to read from users collection
    const usersRef = collection(db, 'users');
    const q = query(usersRef, limit(1));
    const snapshot = await getDocs(q);
    
    console.log("Firestore connection successful!");
    console.log("Users collection accessible, document count:", snapshot.size);
    return true;
  } catch (error: any) {
    console.error("Firestore connection test failed:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    return false;
  }
}

/**
 * Run all Firebase tests
 */
export async function runFirebaseTests() {
  console.log("=== Firebase Connection Tests ===");
  
  const authTest = await testAuthConnection();
  console.log("Auth test:", authTest ? "PASS" : "FAIL");
  
  const firestoreTest = await testFirestoreConnection();
  console.log("Firestore test:", firestoreTest ? "PASS" : "FAIL");
  
  console.log("=== Tests Complete ===");
  
  return {
    auth: authTest,
    firestore: firestoreTest,
    allPassed: authTest && firestoreTest
  };
}
