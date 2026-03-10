# Google Authentication for Expo Go (iOS)

Since you're using Expo Go, we'll use Expo's AuthSession which works without native modules.

## Step 1: Install Required Packages

```bash
npx expo install expo-auth-session expo-crypto expo-web-browser
npx expo install firebase
```

## Step 2: Firebase Setup

### 2.1 Create/Select Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable Google Authentication:
   - Go to **Authentication** → **Sign-in method**
   - Enable **Google** provider
   - Add support email
   - Click **Save**

### 2.2 Register Web App in Firebase
1. In Firebase Console → **Project Settings**
2. Under "Your apps", click **Add app** → **Web** (</> icon)
3. Register app:
   - App nickname: `WoodWise Web`
   - Don't check "Firebase Hosting"
   - Click **Register app**
4. Copy the Firebase configuration object

### 2.3 Get OAuth Client ID
1. In Firebase Console → **Project Settings**
2. Scroll to "Your apps" → Find your Web app
3. Copy the **Web Client ID** (ends with `.apps.googleusercontent.com`)

## Step 3: Configure Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your Firebase project
3. Go to **APIs & Services** → **Credentials**
4. Find your Web client (auto-created by Firebase)
5. Click to edit it
6. Add **Authorized redirect URIs**:
   ```
   https://auth.expo.io/@YOUR_EXPO_USERNAME/application_woodwise
   ```
   Replace `YOUR_EXPO_USERNAME` with your Expo username

## Step 4: Create Firebase Config

Create `config/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };
```

## Step 5: Create Auth Service

Create `services/auth.service.ts`:

```typescript
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { 
  signInWithCredential, 
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth } from '@/config/firebase';

// Required for web browser to close properly
WebBrowser.maybeCompleteAuthSession();

export class AuthService {
  // Google Sign-In with Expo
  static async signInWithGoogle(
    request: any,
    promptAsync: any
  ) {
    try {
      const result = await promptAsync();
      
      if (result.type === 'success') {
        const { id_token } = result.params;
        
        // Create credential with the token
        const credential = GoogleAuthProvider.credential(id_token);
        
        // Sign in with Firebase
        const userCredential = await signInWithCredential(auth, credential);
        return userCredential.user;
      }
      
      return null;
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  }

  // Email/Password Sign-In
  static async signInWithEmail(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error: any) {
      console.error('Email Sign-In Error:', error);
      throw error;
    }
  }

  // Email/Password Sign-Up
  static async signUpWithEmail(email: string, password: string) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error: any) {
      console.error('Sign-Up Error:', error);
      throw error;
    }
  }

  // Sign Out
  static async signOut() {
    try {
      await firebaseSignOut(auth);
    } catch (error: any) {
      console.error('Sign Out Error:', error);
      throw error;
    }
  }

  // Get Current User
  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Listen to auth state changes
  static onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
}
```

## Step 6: Update Login Screen

Update `app/login.tsx`:

```typescript
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { styles } from '@/styles/login.styles';
import { AuthService } from '@/services/auth.service';
import * as Google from 'expo-auth-session/providers/google';

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Configure Google Sign-In
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com', // Optional
  });

  // Handle Google Sign-In response
  useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleSignIn();
    }
  }, [response]);

  const handleEmailLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      await AuthService.signInWithEmail(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      let errorMessage = 'Login failed';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      }
      
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await AuthService.signInWithGoogle(request, promptAsync);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Google Sign-In Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Back Button */}
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#6B5744" />
      </Pressable>

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>WOOD</Text>
        <Text style={styles.logoSubtext}>Wise</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>Login</Text>

      {/* Form */}
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#C4C4C4"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        editable={!loading}
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Enter password"
          placeholderTextColor="#C4C4C4"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          editable={!loading}
        />
        <Pressable 
          style={styles.eyeIcon}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Ionicons 
            name={showPassword ? "eye-off-outline" : "eye-outline"} 
            size={24} 
            color="#999999" 
          />
        </Pressable>
      </View>

      {/* Forgot Password */}
      <Pressable style={styles.forgotPassword}>
        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
      </Pressable>

      {/* Login Button */}
      <Pressable 
        style={[styles.button, loading && { opacity: 0.6 }]} 
        onPress={handleEmailLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Log In</Text>
        )}
      </Pressable>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.divider} />
      </View>

      {/* Google Sign In Button */}
      <Pressable 
        style={[styles.googleButton, (loading || !request) && { opacity: 0.6 }]} 
        onPress={() => promptAsync()}
        disabled={loading || !request}
      >
        <Ionicons name="logo-google" size={20} color="#DB4437" />
        <Text style={styles.googleButtonText}>Continue with Google</Text>
      </Pressable>
    </View>
  );
}
```

## Step 7: Update app.json

Add the scheme for OAuth redirect:

```json
{
  "expo": {
    "scheme": "applicationwoodwise",
    "ios": {
      "bundleIdentifier": "com.woodwise.application",
      "supportsTablet": true
    }
  }
}
```

## What I Need From You

To complete the setup, please provide:

1. **Your Expo Username**
   - Run: `npx expo whoami`
   - Or check: https://expo.dev/accounts/[username]

2. **Firebase Configuration** (from Firebase Console → Project Settings → Your Web App):
   ```
   apiKey: "..."
   authDomain: "..."
   projectId: "..."
   storageBucket: "..."
   messagingSenderId: "..."
   appId: "..."
   ```

3. **Web Client ID** (from Firebase Console → Project Settings):
   - Format: `xxxxx-xxxxx.apps.googleusercontent.com`

Once you provide these, I'll:
1. Create the complete Firebase config file
2. Update the auth service with your credentials
3. Update the login screen with proper configuration
4. Test the integration

## Testing in Expo Go

1. Start your app: `npx expo start`
2. Scan QR code with Expo Go on your iOS device
3. Tap "Continue with Google"
4. Sign in with your Google account
5. You'll be redirected back to the app

This approach works perfectly with Expo Go without needing a custom development build!
