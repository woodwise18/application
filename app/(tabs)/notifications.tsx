import { styles } from '@/styles/notifications.styles';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

export default function NotificationsScreen() {
  const [activeFilter, setActiveFilter] = useState('All');

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notification</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <Pressable 
          style={[styles.filterTab, activeFilter === 'All' && styles.filterTabActive]}
          onPress={() => setActiveFilter('All')}
        >
          <Text style={[styles.filterText, activeFilter === 'All' && styles.filterTextActive]}>
            All
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.filterTab, activeFilter === 'Maintenance' && styles.filterTabActive]}
          onPress={() => setActiveFilter('Maintenance')}
        >
          <Text style={[styles.filterText, activeFilter === 'Maintenance' && styles.filterTextActive]}>
            Maintenance
          </Text>
        </Pressable>
        <Pressable 
          style={[styles.filterTab, activeFilter === 'Treatment' && styles.filterTabActive]}
          onPress={() => setActiveFilter('Treatment')}
        >
          <Text style={[styles.filterText, activeFilter === 'Treatment' && styles.filterTextActive]}>
            Treatment
          </Text>
        </Pressable>
      </View>

      {/* Notifications List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Notification 1 */}
        <View style={styles.notificationCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="water-outline" size={28} color="#333333" />
          </View>
          <View style={styles.notificationContent}>
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>Treatment Reminder</Text>
              <Text style={styles.notificationTime}>1 h ago</Text>
            </View>
            <Text style={styles.notificationText}>
              Your furniture should be dry now. Time to apply the anti-mold treatment.
            </Text>
          </View>
        </View>

        {/* Notification 2 */}
        <View style={styles.notificationCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="brush-outline" size={28} color="#333333" />
          </View>
          <View style={styles.notificationContent}>
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>Maintenance Schedule</Text>
              <Text style={styles.notificationTime}>1 d ago</Text>
            </View>
            <Text style={styles.notificationText}>
              It's been 6 months since you applied varnish on your table. Time to inspect the finish — reapply if it looks dull or uneven.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
