# Mobile-Web Synchronization Feature Guide

## Overview

The WoodWise application now supports **full synchronization** between the mobile app and web platform. All scans, treatments, and progress are automatically synced via Firebase Firestore, allowing users to seamlessly switch between devices.

## Key Features

### 1. **Recent Scans Display**
- **Home Screen**: Shows the 5 most recent scans
- **Real-time Updates**: Automatically loads from Firebase when user signs in
- **Visual Cards**: Each scan displays:
  - Furniture image
  - Treatment title (editable)
  - Date and time of scan
  - Brief description
  - Progress percentage with visual bar

### 2. **View Scan Details**
- Tap any scan card to view full treatment details
- Automatically restores:
  - All treatment steps
  - Checked/unchecked tasks
  - Material checklist states
  - Custom title if renamed
- **Auto-save**: Changes are automatically saved to Firebase every 500ms

### 3. **Rename Scans**
- Tap the three-dot menu → "Rename"
- Enter a custom name for easy identification
- Changes sync immediately across all devices
- Default name: `{FurnitureType} Treatment Plan`

### 4. **Delete Scans**
- Tap the three-dot menu → "Delete"
- Confirmation modal prevents accidental deletion
- Deletion syncs immediately across all devices
- Cannot be undone

### 5. **Cross-Platform Sync**
All data is stored in Firebase Firestore with the following structure:

```
treatments/{treatmentId}
  ├── id: string
  ├── userId: string
  ├── title: string
  ├── description: string
  ├── image: string (base64 or URL)
  ├── progress: number (0-100)
  ├── furnitureType: string
  ├── placement: string
  ├── defectType: string
  ├── date: ISO string
  ├── treatmentData: object
  ├── checkedSteps: object
  └── checkedMaterials: object
```

## How It Works

### Mobile App Flow

1. **Scan Furniture**
   - User takes a photo
   - Selects furniture type and placement
   - AI analyzes and generates treatment plan
   - Creates unique treatment ID: `treatment_{timestamp}_{random}`

2. **View Treatment**
   - Treatment page loads data
   - User can check off tasks and materials
   - Auto-saves to Firebase every 500ms
   - Progress bar updates in real-time

3. **Home Screen**
   - Loads recent scans on app launch
   - Shows progress for each treatment
   - Allows quick access to view, rename, or delete

### Web Platform Flow

1. **Dashboard**
   - Displays all user treatments
   - Same view/rename/delete functionality
   - Real-time progress tracking

2. **Scan Results**
   - Similar to mobile flow
   - Auto-saves checkbox states
   - Syncs immediately to Firebase

## Technical Implementation

### Services

#### `TreatmentService` (New)
Located: `application_woodwise/services/treatment.service.ts`

Methods:
- `loadTreatment(id)`: Load specific treatment
- `loadUserTreatments(limit)`: Load user's treatments
- `saveTreatment(treatment)`: Save/update treatment
- `deleteTreatment(id)`: Delete treatment
- `updateTreatmentTitle(id, title)`: Update title
- `calculateProgress(data, checked)`: Calculate completion %

### Auto-Save Implementation

Both mobile and web use the same auto-save pattern:

```typescript
useEffect(() => {
  if (!treatmentData || !treatmentId || loading) return;
  
  const autoSave = async () => {
    // Save to Firebase
    await db.collection('treatments').doc(treatmentId).set(treatmentEntry, { merge: true });
  };

  const timeoutId = setTimeout(autoSave, 500);
  return () => clearTimeout(timeoutId);
}, [checkedSteps, checkedMaterials, treatmentTitle, ...]);
```

### State Restoration

When viewing an existing treatment:

```typescript
// Load from Firebase
const doc = await db.collection('treatments').doc(treatmentId).get();
const savedTreatment = doc.data();

// Restore states
setCheckedTasks(savedTreatment.checkedSteps);
setCheckedMaterials(savedTreatment.checkedMaterials);
setTreatmentTitle(savedTreatment.title);
```

## Firebase Configuration

### Required Firestore Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /treatments/{treatmentId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow write: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

### Security Features

1. **User Isolation**: Users can only access their own treatments
2. **Authentication Required**: All operations require valid Firebase auth
3. **Ownership Verification**: Server-side checks ensure userId matches
4. **Merge Updates**: Uses `{ merge: true }` to prevent data loss

## User Experience

### Mobile App

**Home Screen:**
- Clean, card-based layout
- Quick actions via three-dot menu
- Empty state with "Scan Now" CTA
- Loading indicator while fetching data

**Treatment View:**
- Editable title (tap pencil icon)
- Collapsible DIY solutions
- Interactive checkboxes
- Real-time progress bar
- Auto-save indicator (subtle)

### Web Platform

**Dashboard:**
- Grid layout for scans
- Hover effects on cards
- Inline title editing
- Dropdown menu for actions
- Confirmation modals for destructive actions

**Scan Results:**
- Two-column layout
- Image on left, details on right
- Same checkbox functionality
- "Done" button returns to dashboard

## Testing the Sync

1. **Create a scan on mobile**
   - Take a photo
   - Complete the analysis
   - Check some tasks

2. **View on web**
   - Log in with same account
   - See the scan in dashboard
   - Verify checked tasks are synced

3. **Rename on web**
   - Change the title
   - Check mobile home screen
   - Title should update

4. **Delete on mobile**
   - Delete a treatment
   - Refresh web dashboard
   - Treatment should be gone

## Troubleshooting

### Scans not appearing

1. Check Firebase authentication:
   ```typescript
   const user = auth.currentUser;
   console.log('User ID:', user?.uid);
   ```

2. Verify Firestore rules are published

3. Check network connectivity

4. Look for errors in console:
   ```typescript
   console.error('Error loading treatments:', error);
   ```

### Changes not syncing

1. Verify auto-save is running:
   ```typescript
   console.log('Auto-save successful');
   ```

2. Check treatment ID matches:
   ```typescript
   console.log('Treatment ID:', treatmentId);
   ```

3. Ensure user is authenticated

4. Check Firestore console for data

### Progress not updating

1. Verify checkbox state changes trigger auto-save
2. Check progress calculation logic
3. Ensure `checkedSteps` object is properly structured

## Future Enhancements

- [ ] Real-time listeners for instant sync
- [ ] Offline support with local caching
- [ ] Conflict resolution for simultaneous edits
- [ ] Image optimization for faster loading
- [ ] Batch operations for multiple treatments
- [ ] Export treatment plans as PDF
- [ ] Share treatments with other users
- [ ] Treatment templates and favorites

## API Reference

### Treatment Object

```typescript
interface SavedTreatment {
  id: string;                    // Unique identifier
  userId: string;                // Owner's Firebase UID
  title: string;                 // Custom or default title
  description: string;           // Defect description
  image: string;                 // Base64 or URL
  progress: number;              // 0-100 percentage
  furnitureType: string;         // "Table" | "Chair"
  placement: string;             // "Indoor" | "Outdoor"
  defectType: string;            // e.g., "Scratch", "Water Damage"
  date: string;                  // ISO 8601 timestamp
  treatmentData: TreatmentData;  // Full AI-generated plan
  checkedSteps: object;          // Task completion states
  checkedMaterials: object;      // Material checklist states
}
```

### TreatmentData Object

```typescript
interface TreatmentData {
  furnitureType: string;
  placement: string;
  defectType: string;
  defectDescription: string;
  materialsNeeded: Material[];
  diyRecipes: Recipe[];
  treatmentSteps: TreatmentStep[];
  maintenanceSchedule?: MaintenanceSchedule[];
}
```

## Support

For issues or questions:
1. Check Firebase console for errors
2. Review Firestore rules
3. Verify authentication is working
4. Check network connectivity
5. Review console logs for detailed errors
