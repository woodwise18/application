import { auth, db } from '@/lib/firebase';

export interface NotificationSchedule {
  type: 'treatment' | 'maintenance';
  stepIndex?: number;
  title: string;
  message: string;
  scheduledTime: string;
  icon: string;
  read: boolean;
}

export interface Notification extends NotificationSchedule {
  id: string;
  treatmentId: string;
  treatmentTitle: string;
  timeAgo: string;
  isPast: boolean;
}

export class NotificationService {
  /**
   * Load all notifications for the current user
   * Only returns notifications where scheduledTime has passed
   */
  static async loadNotifications(): Promise<Notification[]> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        return [];
      }

      const querySnapshot = await db
        .collection('treatments')
        .where('userId', '==', userId)
        .get();

      const allNotifications: Notification[] = [];
      const now = new Date();

      querySnapshot.forEach((doc: any) => {
        const treatment = doc.data();
        const schedules = treatment.notificationSchedules || [];

        schedules.forEach((schedule: NotificationSchedule, index: number) => {
          const scheduledDate = new Date(schedule.scheduledTime);
          const isPast = scheduledDate <= now;

          // Only show notifications that are due (scheduled time has passed)
          if (isPast) {
            allNotifications.push({
              id: `${treatment.id}_${index}`,
              treatmentId: treatment.id,
              treatmentTitle: treatment.title,
              timeAgo: this.getTimeAgo(scheduledDate),
              isPast: true,
              ...schedule,
            });
          }
        });
      });

      // Sort by scheduled time (most recent first)
      allNotifications.sort(
        (a, b) =>
          new Date(b.scheduledTime).getTime() -
          new Date(a.scheduledTime).getTime()
      );

      return allNotifications;
    } catch (error) {
      console.error('Error loading notifications:', error);
      return [];
    }
  }

  /**
   * Get count of unread notifications
   */
  static async getUnreadCount(): Promise<number> {
    try {
      const notifications = await this.loadNotifications();
      return notifications.filter((n) => !n.read).length;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    try {
      // Parse notification ID to get treatment ID and schedule index
      const [treatmentId, indexStr] = notificationId.split('_');
      const index = parseInt(indexStr);

      const treatmentDoc = await db.collection('treatments').doc(treatmentId).get();
      
      if (treatmentDoc.exists) {
        const treatment = treatmentDoc.data();
        const schedules = treatment?.notificationSchedules || [];

        if (schedules[index]) {
          schedules[index].read = true;

          await db.collection('treatments').doc(treatmentId).update({
            notificationSchedules: schedules,
          });
        }
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(): Promise<void> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      const querySnapshot = await db
        .collection('treatments')
        .where('userId', '==', userId)
        .get();

      const batch = db.batch();

      querySnapshot.forEach((doc: any) => {
        const treatment = doc.data();
        const schedules = treatment.notificationSchedules || [];

        if (schedules.length > 0) {
          const updatedSchedules = schedules.map((schedule: NotificationSchedule) => ({
            ...schedule,
            read: true,
          }));

          batch.update(doc.ref, { notificationSchedules: updatedSchedules });
        }
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  }

  /**
   * Filter notifications by type
   */
  static filterNotifications(
    notifications: Notification[],
    filter: 'all' | 'maintenance' | 'treatment'
  ): Notification[] {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.type === filter);
  }

  /**
   * Get time ago string from date
   */
  private static getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else if (diffHours < 24) {
      return `${diffHours} h ago`;
    } else if (diffDays < 7) {
      return `${diffDays} d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  }

  /**
   * Get time until string from future date
   */
  static getTimeUntil(date: Date): string {
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `In ${diffMins} min`;
    } else if (diffHours < 24) {
      return `In ${diffHours} h`;
    } else if (diffDays < 7) {
      return `In ${diffDays} d`;
    } else {
      return `On ${date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })}`;
    }
  }

  /**
   * Generate notification schedules from treatment data
   * This is called when saving a treatment
   */
  static generateNotificationSchedules(treatmentData: any): NotificationSchedule[] {
    const schedules: NotificationSchedule[] = [];

    // Add treatment step notifications
    if (treatmentData.treatmentSteps) {
      treatmentData.treatmentSteps.forEach((step: any, index: number) => {
        if (step.scheduledDate) {
          schedules.push({
            type: 'treatment',
            stepIndex: index,
            title: step.title,
            message: step.description,
            scheduledTime: step.scheduledDate,
            icon: '🧴',
            read: false,
          });
        }
      });
    }

    // Add maintenance schedule notifications
    if (treatmentData.maintenanceSchedule) {
      treatmentData.maintenanceSchedule.forEach((maintenance: any) => {
        schedules.push({
          type: 'maintenance',
          title: maintenance.title,
          message: maintenance.description,
          scheduledTime: maintenance.scheduledDate,
          icon:
            maintenance.priority === 'high'
              ? '🔧'
              : maintenance.priority === 'medium'
              ? '📋'
              : '🔍',
          read: false,
        });
      });
    }

    return schedules;
  }
}
