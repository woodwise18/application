# Setup Guide: Mobile-Web Synchronization

## Prerequisites

Before setting up the synchronization feature, ensure you have:

- ✅ Firebase project created (woodwise-49648)
- ✅ Firebase Authentication enabled
- ✅ Firestore Database created
- ✅ Firebase config in both mobile and web apps
- ✅ User authentication working on both platforms

## Step 1: Update Firestore Security Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **woodwise-49648**
3. Click **Firestore Database** in the left menu
4. Click the **Rules** tab
5. Replace the existing rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection - users can read/write their own data
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
      allow create: if request.auth != null && request.auth.uid == userId;
    }
    
    // Treatments collection - users can read/write their own treatments
    match /treatments/{treatmentId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow write: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    
    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

6. Click **Publish** to save the rules

## Step 2: Verify Firebase Configuration

### Mobile App (application_woodwise)

Check `lib/firebase.ts`:

```typescript
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "woodwise-49648.firebaseapp.com",
  projectId: "woodwise-49648",
  storageBucket: "woodwise-49648.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.firestore();
```

### Web Platform (website_woodwise)

Check `lib/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

## Step 3: Install Dependencies

### Mobile App

```bash
cd application_woodwise
npm install
```

Required packages (should already be installed):
- `firebase` (compat mode)
- `expo-router`
- `@expo/vector-icons`
- `react-native`

### Web Platform

```bash
cd website_woodwise
npm install
```

Required packages (should already be installed):
- `firebase` (modular SDK)
- `next`
- `react`

## Step 4: Test the Implementation

### Test on Mobile

1. **Start the mobile app:**
   ```bash
   cd application_woodwise
   npm start
   ```

2. **Sign in with a test account**

3. **Create a new scan:**
   - Tap "Scan" tab
   - Take or select a photo
   - Choose furniture type and placement
   - Wait for AI analysis
   - View treatment plan

4. **Verify home screen:**
   - Go to "Home" tab
   - See the new scan in "Recent Scans"
   - Verify image, title, date, and progress

5. **Test rename:**
   - Tap three-dot menu on a scan
   - Tap "Rename"
   - Enter new name
   - Tap "Save"
   - Verify title updates

6. **Test view:**
   - Tap a scan card
   - Verify treatment details load
   - Check some tasks
   - Go back to home
   - Verify progress updated

7. **Test delete:**
   - Tap three-dot menu
   - Tap "Delete"
   - Confirm deletion
   - Verify scan removed

### Test on Web

1. **Start the web app:**
   ```bash
   cd website_woodwise
   npm run dev
   ```

2. **Sign in with the same account**

3. **Verify dashboard:**
   - Go to `/dashboard`
   - See scans from mobile
   - Verify images, titles, and progress match

4. **Test view:**
   - Click "View" on a scan
   - Verify checkbox states match mobile
   - Check additional tasks
   - Click "Done"

5. **Test rename:**
   - Click pencil icon or "Rename"
   - Enter new name
   - Press Enter or click outside
   - Verify title updates

6. **Test delete:**
   - Click dropdown menu
   - Click "Delete"
   - Confirm deletion
   - Verify scan removed

### Test Cross-Platform Sync

1. **Create scan on mobile**
2. **Refresh web dashboard** → Should appear
3. **Rename on web**
4. **Refresh mobile home** → Title should update
5. **Check tasks on mobile**
6. **View on web** → Checkboxes should be checked
7. **Delete on web**
8. **Refresh mobile** → Scan should be gone

## Step 5: Verify Firestore Data

1. Go to Firebase Console
2. Click **Firestore Database**
3. Click **Data** tab
4. You should see:

```
treatments/
  ├── treatment_1234567890_abc123/
  │   ├── id: "treatment_1234567890_abc123"
  │   ├── userId: "user_firebase_uid"
  │   ├── title: "Table Treatment Plan"
  │   ├── description: "Scratch on surface"
  │   ├── image: "data:image/jpeg;base64,..."
  │   ├── progress: 50
  │   ├── furnitureType: "Table"
  │   ├── placement: "Indoor"
  │   ├── defectType: "Scratch"
  │   ├── date: "2024-01-15T10:30:00.000Z"
  │   ├── treatmentData: {...}
  │   ├── checkedSteps: {...}
  │   └── checkedMaterials: {...}
```

## Troubleshooting

### Issue: "Missing or insufficient permissions"

**Solution:**
1. Verify Firestore rules are published
2. Check user is authenticated: `console.log(auth.currentUser)`
3. Verify userId in document matches auth.currentUser.uid

### Issue: Scans not appearing on home screen

**Solution:**
1. Check Firebase console for data
2. Verify query: `where('userId', '==', userId)`
3. Check console for errors
4. Verify user is signed in

### Issue: Changes not syncing

**Solution:**
1. Check auto-save is running: Look for "Auto-save successful" in console
2. Verify treatment ID matches
3. Check network connectivity
4. Verify Firebase config is correct

### Issue: "Treatment not found"

**Solution:**
1. Verify treatment ID is correct
2. Check treatment exists in Firebase
3. Verify user has permission to access
4. Check userId matches

### Issue: Progress not updating

**Solution:**
1. Verify checkbox changes trigger auto-save
2. Check progress calculation logic
3. Ensure checkedSteps object is properly structured
4. Verify auto-save dependencies include checkedSteps

## Monitoring

### Firebase Console

Monitor your app's usage:

1. **Authentication** → See active users
2. **Firestore Database** → See document counts
3. **Usage** → Monitor reads/writes
4. **Rules** → Check rule evaluations

### Console Logs

**Mobile App:**
```typescript
console.log('User ID:', auth.currentUser?.uid);
console.log('Treatment ID:', treatmentId);
console.log('Auto-save successful');
console.log('Loaded treatments:', treatments.length);
```

**Web Platform:**
```typescript
console.log('User ID:', auth.currentUser?.uid);
console.log('Treatment ID:', treatmentId);
console.log('Restored checkbox states from Firestore');
console.log('Auto-save successful');
```

## Performance Optimization

### Reduce Firebase Reads

```typescript
// Use limit to reduce reads
.limit(5)  // Only load 5 most recent

// Use where clause to filter
.where('userId', '==', userId)

// Use orderBy for sorting
.orderBy('date', 'desc')
```

### Optimize Auto-Save

```typescript
// Debounce to reduce writes
const timeoutId = setTimeout(autoSave, 500);
return () => clearTimeout(timeoutId);

// Use merge to prevent overwriting
.set(data, { merge: true })
```

### Image Optimization (Future)

```typescript
// Current: Base64 in Firestore
image: "data:image/jpeg;base64,..."

// Future: Firebase Storage URLs
image: "https://firebasestorage.googleapis.com/..."
```

## Security Best Practices

1. **Never expose Firebase config secrets**
   - Use environment variables
   - Don't commit `.env` files

2. **Always verify user ownership**
   ```typescript
   if (treatment.userId !== auth.currentUser?.uid) {
     throw new Error('Unauthorized');
   }
   ```

3. **Use Firestore rules for server-side security**
   - Don't rely only on client-side checks
   - Rules are enforced by Firebase

4. **Sanitize user input**
   ```typescript
   const sanitizedTitle = title.trim().substring(0, 100);
   ```

## Maintenance

### Regular Tasks

1. **Monitor Firebase usage** (monthly)
   - Check read/write counts
   - Review costs
   - Optimize queries if needed

2. **Review Firestore rules** (quarterly)
   - Ensure rules are still appropriate
   - Add new collections as needed

3. **Update dependencies** (monthly)
   - `npm update`
   - Test after updates

4. **Backup data** (weekly)
   - Export Firestore data
   - Store backups securely

## Support

If you encounter issues:

1. Check this guide first
2. Review console logs
3. Check Firebase Console
4. Verify Firestore rules
5. Test authentication
6. Check network connectivity

## Next Steps

After setup is complete:

1. ✅ Test all features thoroughly
2. ✅ Monitor Firebase usage
3. ✅ Gather user feedback
4. ✅ Plan future enhancements
5. ✅ Document any issues

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [React Native Firebase](https://rnfirebase.io/)
- [Next.js with Firebase](https://firebase.google.com/docs/web/setup)

## Conclusion

Your mobile-web synchronization feature is now set up and ready to use! Users can seamlessly switch between mobile and web platforms with all their data automatically synced.

Remember to:
- Keep Firebase rules updated
- Monitor usage and costs
- Test regularly on both platforms
- Gather user feedback for improvements
