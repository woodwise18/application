import { NotificationService, Notification } from '@/services/notification.service';
import { styles } from '@/styles/notifications.styles';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

export default function NotificationsScreen() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'maintenance' | 'treatment'>('all');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load notifications when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await NotificationService.loadNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification: Notification) => {
    // Mark as read when tapped
    if (!notification.read) {
      await NotificationService.markAsRead(notification.id);
      // Reload to update UI
      await loadNotifications();
    }
  };

  const getIconName = (icon: string): keyof typeof Ionicons.glyphMap => {
    switch (icon) {
      case '🧴':
        return 'water-outline';
      case '🔧':
        return 'construct-outline';
      case '📋':
        return 'clipboard-outline';
      case '🔍':
        return 'search-outline';
      default:
        return 'notifications-outline';
    }
  };

  const filteredNotifications = NotificationService.filterNotifications(
    notifications,
    activeFilter
  );

  const hasNotifications = filteredNotifications.length > 0;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notification</Text>
        {notifications.length > 0 && (
          <Text style={styles.notificationCount}>
            {notifications.filter(n => !n.read).length} new
          </Text>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <Pressable 
          style={[styles.filterTab, activeFilter === 'all' && styles.filterTabActive]}
          onPress={() => setActiveFilter('all')}
        >
          <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.filterTab, activeFilter === 'maintenance' && styles.filterTabActive]}
          onPress={() => setActiveFilter('maintenance')}
        >
          <Text style={[styles.filterText, activeFilter === 'maintenance' && styles.filterTextActive]}>
            Maintenance
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.filterTab, activeFilter === 'treatment' && styles.filterTabActive]}
          onPress={() => setActiveFilter('treatment')}
        >
          <Text style={[styles.filterText, activeFilter === 'treatment' && styles.filterTextActive]}>
            Treatment
          </Text>
        </Pressable>
      </View>

      {/* Notifications List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5D4E37" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : !hasNotifications ? (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#5D4E37']} />
          }
        >
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="notifications-off-outline" size={64} color="#CCCCCC" />
            </View>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>
              {activeFilter === 'all'
                ? "You'll receive notifications about maintenance schedules and treatment reminders here"
                : `No ${activeFilter} notifications at the moment`}
            </Text>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#5D4E37']} />
          }
        >
          {filteredNotifications.map((notification) => (
            <Pressable
              key={notification.id}
              style={[
                styles.notificationCard,
                !notification.read && styles.notificationCardUnread,
              ]}
              onPress={() => handleNotificationPress(notification)}
            >
              <View style={[
                styles.iconContainer,
                notification.type === 'maintenance' && styles.iconContainerMaintenance,
              ]}>
                <Ionicons
                  name={getIconName(notification.icon)}
                  size={28}
                  color={notification.type === 'maintenance' ? '#FF8C00' : '#5D4E37'}
                />
              </View>
              <View style={styles.notificationContent}>
                <View style={styles.notificationHeader}>
                  <View style={styles.notificationTitleContainer}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    {!notification.read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notificationTime}>{notification.timeAgo}</Text>
                </View>
                <Text style={styles.treatmentSubtitle}>{notification.treatmentTitle}</Text>
                <Text style={styles.notificationText} numberOfLines={3}>
                  {notification.message}
                </Text>
                <View style={styles.notificationFooter}>
                  <View style={[
                    styles.notificationBadge,
                    notification.type === 'maintenance' && styles.notificationBadgeMaintenance,
                  ]}>
                    <Text style={styles.notificationBadgeText}>
                      {notification.type === 'treatment' ? '🧴 Treatment' : '🔧 Maintenance'}
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
