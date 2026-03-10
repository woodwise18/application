# Google Authentication Setup Guide for WoodWise

This guide will help you integrate Google Sign-In with Firebase Authentication in your React Native Expo app.

## Prerequisites

Before starting, you'll need:
1. A Firebase project
2. Your app registered in Firebase (iOS and Android)
3. Google Cloud Console access

---

## Step 1: Install Required Packages

Run these commands in your project directory:

```bash
npm install @react-native-google-signin/google-signin
npm install @react-native-firebase/app @react-native-firebase/auth
```

For Expo (if using Expo Go, you'll need to create a development build):
```bash
npx expo install expo-auth-session expo-crypto
npx expo install @react-native-google-signin/google-signin
```

---

## Step 2: Firebase Console Setup

### 2.1 Enable Google Sign-In in Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Sign-in method**
4. Click on **Google** provider
5. Toggle **Enable**
6. Add a support email
7. Click **Save**

### 2.2 Get Your Web Client ID

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Find your Web app or create one if it doesn't exist
4. Copy the **Web client ID** (looks like: `xxxxx.apps.googleusercontent.com`)

**IMPORTANT**: Save this Web Client ID - you'll need it!

---

## Step 3: Google Cloud Console Setup

### 3.1 Configure OAuth Consent Screen

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your Firebase project
3. Navigate to **APIs & Services** → **OAuth consent screen**
4. Fill in required information:
   - App name: WoodWise
   - User support email: your email
   - Developer contact: your email
5. Click **Save and Continue**

### 3.2 Create OAuth 2.0 Credentials

#### For Android:

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Android**
4. Fill in:
   - **Name**: WoodWise Android
   - **Package name**: Get from `app.json` (e.g., `com.yourcompany.woodwise`)
   - **SHA-1 certificate fingerprint**: Get by running:

   ```bash
   # For debug keystore (development)
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   
   # For release keystore (production)
   keytool -list -v -keystore /path/to/your/keystore.jks -alias your-key-alias
   ```
5. Click **Create**

#### For iOS:

1. Click **Create Credentials** → **OAuth client ID**
2. Select **iOS**
3. Fill in:
   - **Name**: WoodWise iOS
   - **Bundle ID**: Get from `app.json` (e.g., `com.yourcompany.woodwise`)
4. Click **Create**

---

## Step 4: Update app.json

Add the following to your `app.json`:

```json
{
  "expo": {
    "android": {
      "googleServicesFile": "./google-services.json",
      "package": "com.yourcompany.woodwise"
    },
    "ios": {
      "googleServicesFile": "./GoogleService-Info.plist",
      "bundleIdentifier": "com.yourcompany.woodwise"
    },
    "plugins": [
      "@react-native-google-signin/google-signin",
      "@react-native-firebase/app"
    ]
  }
}
```

---

## Step 5: Download Configuration Files

### For Android:
1. In Firebase Console → **Project Settings**
2. Under **Your apps**, find your Android app
3. Download **google-services.json**
4. Place it in your project root directory

### For iOS:
1. In Firebase Console → **Project Settings**
2. Under **Your apps**, find your iOS app
3. Download **GoogleService-Info.plist**
4. Place it in your project root directory

---

## Step 6: Create Firebase Configuration File

Create `config/firebase.ts`:

```typescript
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com', // From Step 2.2
});

export { auth, GoogleSignin };
```

---

## Step 7: Create Authentication Service

Create `services/auth.service.ts`:

```typescript
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';

export class AuthService {
  // Google Sign-In
  static async signInWithGoogle() {
    try {
      // Check if device supports Google Play
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      // Get user's ID token
      const { idToken } = await GoogleSignin.signIn();
      
      // Create a Google credential with the token
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      
      // Sign-in the user with the credential
      const userCredential = await auth().signInWithCredential(googleCredential);
      
      return userCredential.user;
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  }

  // Email/Password Sign-In
  static async signInWithEmail(email: string, password: string) {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      return userCredential.user;
    } catch (error: any) {
      console.error('Email Sign-In Error:', error);
      throw error;
    }
  }

  // Sign Out
  static async signOut() {
    try {
      await GoogleSignin.signOut();
      await auth().signOut();
    } catch (error: any) {
      console.error('Sign Out Error:', error);
      throw error;
    }
  }

  // Get Current User
  static getCurrentUser() {
    return auth().currentUser;
  }

  // Listen to auth state changes
  static onAuthStateChanged(callback: (user: any) => void) {
    return auth().onAuthStateChanged(callback);
  }
}
```

---

## Step 8: Update Login Screen

Update `app/login.tsx`:

```typescript
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { styles } from '@/styles/login.styles';
import { AuthService } from '@/services/auth.service';

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await AuthService.signInWithGoogle();
      router.replace('/(tabs)');
    } catch (error: any) {
      if (error.code !== 'SIGN_IN_CANCELLED') {
        Alert.alert('Google Sign-In Failed', error.message);
      }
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
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Enter password"
          placeholderTextColor="#C4C4C4"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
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
        <Text style={styles.buttonText}>
          {loading ? 'Logging in...' : 'Log In'}
        </Text>
      </Pressable>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.divider} />
      </View>

      {/* Google Sign In Button */}
      <Pressable 
        style={[styles.googleButton, loading && { opacity: 0.6 }]} 
        onPress={handleGoogleLogin}
        disabled={loading}
      >
        <Ionicons name="logo-google" size={20} color="#DB4437" />
        <Text style={styles.googleButtonText}>Continue with Google</Text>
      </Pressable>
    </View>
  );
}
```

---

## Step 9: Build Your App

Since you're using native modules, you need to create a development build:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure

# Build for Android
eas build --platform android --profile development

# Build for iOS
eas build --platform ios --profile development
```

---

## Information I Need From You

To complete the integration, please provide:

1. **Web Client ID** (from Step 2.2)
   - Format: `xxxxx-xxxxx.apps.googleusercontent.com`
   - Found in: Firebase Console → Project Settings → Web app

2. **Android Package Name** (from your app.json)
   - Example: `com.yourcompany.woodwise`

3. **iOS Bundle Identifier** (from your app.json)
   - Example: `com.yourcompany.woodwise`

4. **SHA-1 Certificate Fingerprint** (for Android)
   - Run the keytool command from Step 3.2
   - Copy the SHA-1 value

5. **Firebase Project ID**
   - Found in: Firebase Console → Project Settings

---

## Testing

### Test Google Sign-In:
1. Build and install the development build on your device
2. Tap "Continue with Google"
3. Select your Google account
4. Grant permissions
5. You should be redirected to the home screen

### Common Issues:

**"Developer Error" or "Error 10"**
- SHA-1 fingerprint not added to Firebase
- Wrong Web Client ID in configuration

**"Sign in cancelled"**
- User cancelled the sign-in flow (this is normal)

**"Play Services not available"**
- Google Play Services not installed (Android emulator)
- Update Google Play Services on device

---

## Security Notes

1. Never commit `google-services.json` or `GoogleService-Info.plist` to public repositories
2. Add them to `.gitignore`:
   ```
   google-services.json
   GoogleService-Info.plist
   ```

3. Use environment variables for sensitive data in production

---

## Next Steps

After providing the information above, I can:
1. Create the complete `firebase.ts` configuration file
2. Set up the authentication service
3. Add authentication state management
4. Implement protected routes
5. Add user profile sync with Firebase

Let me know when you have the required information!
