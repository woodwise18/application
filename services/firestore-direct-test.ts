/**
 * Direct Firestore Write Test
 * This will help diagnose why data isn't being written
 */
import { doc, setDoc, getDoc, collection, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * Test direct write to Firestore
 */
export async function testDirectWrite() {
  console.log("=== DIRECT FIRESTORE WRITE TEST ===");
  
  try {
    // Test 1: Write to a test collection
    console.log("Test 1: Writing to test collection...");
    const testData = {
      message: "Test from mobile app",
      timestamp: new Date().toISOString(),
      platform: "React Native"
    };
    
    const testRef = await addDoc(collection(db, 'test_mobile'), testData);
    console.log("✓ Test document created with ID:", testRef.id);
    
    // Test 2: Write to users collection with a test user
    console.log("\nTest 2: Writing to users collection...");
    const testUserId = `test_${Date.now()}`;
    const userData = {
      uid: testUserId,
      email: "test@mobile.com",
      displayName: "Mobile Test User",
      photoURL: null,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };
    
    await setDoc(doc(db, 'users', testUserId), userData);
    console.log("✓ Test user document created with ID:", testUserId);
    
    // Test 3: Read back the document
    console.log("\nTest 3: Reading back the document...");
    const docSnap = await getDoc(doc(db, 'users', testUserId));
    
    if (docSnap.exists()) {
      console.log("✓ Document read successfully:", docSnap.data());
      return {
        success: true,
        message: "All tests passed! Firestore is working correctly.",
        data: docSnap.data()
      };
    } else {
      console.error("✗ Document not found after write!");
      return {
        success: false,
        message: "Document was not found after writing"
      };
    }
    
  } catch (error: any) {
    console.error("✗ Firestore test failed:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    
    return {
      success: false,
      message: error.message,
      code: error.code
    };
  }
}

/**
 * Test write with serverTimestamp
 */
export async function testServerTimestamp() {
  console.log("=== SERVER TIMESTAMP TEST ===");
  
  try {
    const { serverTimestamp } = await import('firebase/firestore');
    
    const testUserId = `timestamp_test_${Date.now()}`;
    const userData = {
      uid: testUserId,
      email: "timestamp@test.com",
      displayName: "Timestamp Test",
      photoURL: null,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    };
    
    console.log("Writing with serverTimestamp...");
    await setDoc(doc(db, 'users', testUserId), userData);
    console.log("✓ Document written with serverTimestamp");
    
    // Read it back
    const docSnap = await getDoc(doc(db, 'users', testUserId));
    if (docSnap.exists()) {
      console.log("✓ Document data:", docSnap.data());
      return { success: true, data: docSnap.data() };
    } else {
      console.error("✗ Document not found");
      return { success: false };
    }
    
  } catch (error: any) {
    console.error("✗ ServerTimestamp test failed:", error);
    return { success: false, error: error.message };
  }
}
