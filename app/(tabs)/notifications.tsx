import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 8,
    marginBottom: 20,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  filterTabActive: {
    backgroundColor: '#6B5744',
    borderColor: '#6B5744',
  },
  filterText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    paddingBottom: 90,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  iconContainer: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999999',
  },
  notificationText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});
