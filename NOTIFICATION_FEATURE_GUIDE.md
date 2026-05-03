# Notification Feature Implementation Guide

## Overview

The mobile app now includes a fully functional notification system that displays treatment and maintenance reminders based on scheduled dates from treatment plans. Notifications only appear when their scheduled time has passed, matching the web platform's behavior.

## Key Features

### ✅ Time-Based Notifications

**Only Show When Due:**
- Notifications appear only after their scheduled time has passed
- Future notifications are hidden until their time comes
- Automatic time-ago calculation (e.g., "2 h ago", "3 d ago")

**Smart Filtering:**
- Filter by All, Maintenance, or Treatment
- Real-time filtering without reloading
- Empty states for each filter

### ✅ Notification Types

**Treatment Notifications (🧴):**
- Generated from treatment steps with scheduled dates
- Remind users to perform specific treatment actions
- Example: "Apply anti-mold treatment after drying"

**Maintenance Notifications (🔧/📋/🔍):**
- Generated from maintenance schedules
- Periodic reminders for furniture care
- Priority-based icons (high/medium/low)

### ✅ Visual Indicators

**Unread Notifications:**
- Highlighted background (#FFF8E7)
- Thicker border (#5D4E37)
- Blue dot indicator
- "X new" count in header

**Read Notifications:**
- Standard white background
- Normal border
- No dot indicator

### ✅ User Interactions

**Tap to Mark as Read:**
- Tapping a notification marks it as read
- Visual feedback with style change
- Persists across app restarts

**Pull to Refresh:**
- Swipe down to reload notifications
- Updates time-ago strings
- Fetches new notifications

## Architecture

### Data Flow

```
Treatment Saved
       ↓
Generate Notification Schedules
  (from treatmentData.treatmentSteps)
  (from treatmentData.maintenanceSchedule)
       ↓
Save to Firebase
  treatments/{treatmentId}/notificationSchedules
       ↓
Notification Screen Loads
       ↓
Filter by scheduledTime <= now
       ↓
Display Only Past/Current Notifications
       ↓
User Taps Notification
       ↓
Mark as Read in Firebase
       ↓
Update UI
```

### Firebase Structure

```typescript
treatments/{treatmentId}
  ├── notificationSchedules: [
  │     {
  │       type: "treatment" | "maintenance",
  │       stepIndex?: number,
  │       title: string,
  │       message: string,
  │       scheduledTime: ISO string,
  │       icon: string,
  │       read: boolean
  │     }
  │   ]
```

## Components

### 1. Notification Service (`services/notification.service.ts`)

**Key Methods:**

```typescript
// Load all due notifications for current user
NotificationService.loadNotifications(): Promise<Notification[]>

// Get count of unread notifications
NotificationService.getUnreadCount(): Promise<number>

// Mark notification as read
NotificationService.markAsRead(notificationId: string): Promise<void>

// Mark all notifications as read
NotificationService.markAllAsRead(): Promise<void>

// Filter notifications by type
NotificationService.filterNotifications(
  notifications: Notification[],
  filter: 'all' | 'maintenance' | 'treatment'
): Notification[]

// Generate notification schedules from treatment data
NotificationService.generateNotificationSchedules(
  treatmentData: any
): NotificationSchedule[]
```

**Time Calculation:**

```typescript
// Get time ago string
private getTimeAgo(date: Date): string
// Returns: "Just now", "5 min ago", "2 h ago", "3 d ago", "Jan 15"

// Get time until string (for future notifications)
getTimeUntil(date: Date): string
// Returns: "In 5 min", "In 2 h", "In 3 d", "On Jan 15"
```

### 2. Notifications Screen (`app/(tabs)/notifications.tsx`)

**Features:**
- Auto-loads on screen focus
- Pull-to-refresh support
- Filter tabs (All/Maintenance/Treatment)
- Empty states
- Loading states
- Unread count badge

**State Management:**

```typescript
const [activeFilter, setActiveFilter] = useState<'all' | 'maintenance' | 'treatment'>('all');
const [notifications, setNotifications] = useState<Notification[]>([]);
const [loading, setLoading] = useState(true);
const [refreshing, setRefreshing] = useState(false);
```

### 3. Treatment Screen Integration

**Auto-Save with Notifications:**

```typescript
// Generate notification schedules when saving
const notificationSchedules = NotificationService.generateNotificationSchedules(treatmentData);

// Include in treatment entry
const treatmentEntry = {
  // ... other fields
  notificationSchedules: notificationSchedules,
};
```

## User Experience

### Notification Card Layout

```
┌─────────────────────────────────────┐
│ [Icon]  Treatment Reminder      2h  │
│         Table Treatment Plan        │
│                                     │
│         Your furniture should be    │
│         dry now. Time to apply...   │
│                                     │
│         [🧴 Treatment]              │
└─────────────────────────────────────┘
```

**Unread Card:**
```
┌═════════════════════════════════════┐ ← Thicker border
║ [Icon]  Maintenance Schedule  • 1d  ║ ← Blue dot
║         Chair Treatment Plan        ║
║                                     ║
║         It's been 6 months since... ║
║                                     ║
║         [🔧 Maintenance]            ║
└═════════════════════════════════════┘
```

### Filter Tabs

```
┌─────────────────────────────────┐
│ [All] [Maintenance] [Treatment] │
└─────────────────────────────────┘
```

**Active Tab:**
- Brown background (#6B5744)
- White text
- Rounded corners

**Inactive Tab:**
- Light gray background (#F5F5F5)
- Gray text (#666666)

### Empty States

**No Notifications (All):**
```
        🔕
   No notifications yet
   
You'll receive notifications about
maintenance schedules and treatment
reminders here
```

**No Maintenance Notifications:**
```
        🔕
   No notifications yet
   
No maintenance notifications
at the moment
```

## Notification Generation

### From Treatment Steps

```typescript
// Treatment data includes scheduled dates
treatmentSteps: [
  {
    title: "Drying Phase",
    description: "Allow furniture to dry completely",
    scheduledDate: "2024-01-20T10:00:00Z", // ← Generates notification
    steps: [...]
  }
]
```

**Generated Notification:**
```typescript
{
  type: "treatment",
  stepIndex: 0,
  title: "Drying Phase",
  message: "Allow furniture to dry completely",
  scheduledTime: "2024-01-20T10:00:00Z",
  icon: "🧴",
  read: false
}
```

### From Maintenance Schedule

```typescript
// Treatment data includes maintenance schedule
maintenanceSchedule: [
  {
    title: "Varnish Inspection",
    description: "Check and reapply varnish if needed",
    scheduledDate: "2024-06-15T09:00:00Z", // ← Generates notification
    frequency: "6 months",
    priority: "high"
  }
]
```

**Generated Notification:**
```typescript
{
  type: "maintenance",
  title: "Varnish Inspection",
  message: "Check and reapply varnish if needed",
  scheduledTime: "2024-06-15T09:00:00Z",
  icon: "🔧", // Based on priority
  read: false
}
```

## Time-Based Display Logic

### Only Show Past Notifications

```typescript
const now = new Date();
const scheduledDate = new Date(schedule.scheduledTime);
const isPast = scheduledDate <= now;

// Only show if scheduled time has passed
if (isPast) {
  allNotifications.push(notification);
}
```

### Time Ago Calculation

```typescript
const diffMs = now.getTime() - scheduledDate.getTime();
const diffMins = Math.floor(diffMs / 60000);
const diffHours = Math.floor(diffMs / 3600000);
const diffDays = Math.floor(diffMs / 86400000);

if (diffMins < 1) return 'Just now';
if (diffMins < 60) return `${diffMins} min ago`;
if (diffHours < 24) return `${diffHours} h ago`;
if (diffDays < 7) return `${diffDays} d ago`;
return date.toLocaleDateString(); // "Jan 15"
```

## Styling

### Color Scheme

**Treatment Notifications:**
- Icon Background: #F5F1E8 (Light Brown)
- Icon Color: #5D4E37 (Brown)
- Badge Background: #E8F5E9 (Light Green)

**Maintenance Notifications:**
- Icon Background: #FFF3E0 (Light Orange)
- Icon Color: #FF8C00 (Orange)
- Badge Background: #FFF3E0 (Light Orange)

**Unread State:**
- Background: #FFF8E7 (Light Yellow)
- Border: #5D4E37 (Brown), 2px
- Dot: #5D4E37 (Brown)

**Read State:**
- Background: #FFFFFF (White)
- Border: #E5E5E5 (Light Gray), 1px
- No Dot

### Typography

- **Title**: 16px, Semi-Bold (600)
- **Subtitle**: 12px, Regular (400), Gray
- **Message**: 14px, Regular (400), Line Height 20px
- **Time**: 12px, Regular (400), Light Gray
- **Badge**: 12px, Semi-Bold (600)

## Testing

### Test Scenarios

#### 1. No Notifications

**Setup:**
- New user with no treatments
- Or user with only future notifications

**Expected:**
- Empty state displayed
- "No notifications yet" message
- Appropriate icon

#### 2. Treatment Notification

**Setup:**
- Create treatment with scheduled step
- Wait for scheduled time to pass

**Expected:**
- Notification appears
- Shows as unread (highlighted)
- Correct icon and badge
- Time ago displayed

#### 3. Maintenance Notification

**Setup:**
- Create treatment with maintenance schedule
- Wait for scheduled time to pass

**Expected:**
- Notification appears
- Shows as unread
- Maintenance icon and badge
- Time ago displayed

#### 4. Mark as Read

**Setup:**
- Have unread notifications

**Actions:**
1. Tap notification

**Expected:**
- Background changes to white
- Border becomes thin
- Dot disappears
- Count in header decreases

#### 5. Filter Notifications

**Setup:**
- Have both treatment and maintenance notifications

**Actions:**
1. Tap "Maintenance" filter
2. Tap "Treatment" filter
3. Tap "All" filter

**Expected:**
- Only matching notifications shown
- Empty state if no matches
- Smooth transitions

#### 6. Pull to Refresh

**Setup:**
- Have notifications displayed

**Actions:**
1. Pull down on list

**Expected:**
- Refresh indicator appears
- Notifications reload
- Time-ago strings update
- New notifications appear (if any)

### Manual Testing Checklist

- [ ] Empty state displays correctly
- [ ] Notifications load on screen focus
- [ ] Only past notifications shown
- [ ] Time-ago strings accurate
- [ ] Unread styling correct
- [ ] Tap marks as read
- [ ] Filter tabs work
- [ ] Pull-to-refresh works
- [ ] Treatment badge displays
- [ ] Maintenance badge displays
- [ ] Icons match notification type
- [ ] Count badge in header correct
- [ ] Scrolling smooth
- [ ] Loading state displays
- [ ] Error handling works

## Troubleshooting

### Issue: No Notifications Showing

**Possible Causes:**
1. All notifications are in the future
2. No treatments have notification schedules
3. User not authenticated
4. Firebase connection issue

**Solutions:**
1. Check treatment data has `scheduledDate` fields
2. Verify `notificationSchedules` array exists
3. Confirm user is signed in
4. Check Firebase console for data

### Issue: Notifications Not Updating

**Possible Causes:**
1. Screen not refocusing
2. Firebase not syncing
3. Cache issue

**Solutions:**
1. Pull to refresh manually
2. Navigate away and back
3. Restart app
4. Check network connection

### Issue: Wrong Time-Ago Display

**Possible Causes:**
1. Device time incorrect
2. Timezone mismatch
3. Date parsing error

**Solutions:**
1. Check device time settings
2. Verify ISO date format in Firebase
3. Test with known dates

### Issue: Mark as Read Not Working

**Possible Causes:**
1. Firebase permission denied
2. Notification ID parsing error
3. Network issue

**Solutions:**
1. Check Firestore rules
2. Verify notification ID format
3. Check console for errors
4. Test network connection

## Future Enhancements

### Short Term

- [ ] Push notifications (Expo Notifications)
- [ ] Notification sound/vibration
- [ ] Swipe to delete
- [ ] Batch mark as read

### Medium Term

- [ ] Notification settings (enable/disable types)
- [ ] Custom notification times
- [ ] Snooze functionality
- [ ] Notification history

### Long Term

- [ ] Smart notification timing
- [ ] Notification grouping
- [ ] Rich notifications with images
- [ ] Action buttons in notifications

## API Reference

### NotificationService

```typescript
interface NotificationSchedule {
  type: 'treatment' | 'maintenance';
  stepIndex?: number;
  title: string;
  message: string;
  scheduledTime: string; // ISO 8601
  icon: string;
  read: boolean;
}

interface Notification extends NotificationSchedule {
  id: string;
  treatmentId: string;
  treatmentTitle: string;
  timeAgo: string;
  isPast: boolean;
}

class NotificationService {
  static loadNotifications(): Promise<Notification[]>
  static getUnreadCount(): Promise<number>
  static markAsRead(notificationId: string): Promise<void>
  static markAllAsRead(): Promise<void>
  static filterNotifications(
    notifications: Notification[],
    filter: 'all' | 'maintenance' | 'treatment'
  ): Notification[]
  static generateNotificationSchedules(treatmentData: any): NotificationSchedule[]
  static getTimeUntil(date: Date): string
}
```

## Conclusion

The notification system is now fully implemented and matches the web platform's functionality. Users receive timely reminders for treatment steps and maintenance schedules, with a clean, intuitive interface that makes it easy to stay on top of furniture care.

### Key Benefits

✅ **Time-Based Display** - Only shows notifications when due
✅ **Smart Filtering** - Easy to find specific notification types
✅ **Visual Feedback** - Clear unread indicators
✅ **Persistent State** - Read status syncs across devices
✅ **Pull-to-Refresh** - Easy to check for new notifications
✅ **Professional UI** - Clean, themed design matching app style

The implementation is production-ready and provides a seamless notification experience for furniture care management.
