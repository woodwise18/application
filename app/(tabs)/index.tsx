import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Logo */}
      <View style={styles.header}>
        <Text style={styles.logoText}>WOOD</Text>
        <Text style={styles.logoSubtext}>Wise</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>Welcome back, Kendall!</Text>
          <Text style={styles.welcomeSubtitle}>Ready to check your furniture's condition?</Text>
        </View>

        {/* Recent Scans Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Scans</Text>
            <Pressable>
              <Text style={styles.viewAll}>View All</Text>
            </Pressable>
          </View>

          {/* Scan Item 1 */}
          <Pressable style={styles.scanCard} onPress={() => router.push('/scan-detail')}>
            <View style={styles.iconContainer}>
              <Ionicons name="chair-outline" size={32} color="#333333" />
            </View>
            <View style={styles.scanInfo}>
              <Text style={styles.scanTitle}>Outdoor Chair</Text>
              <Text style={styles.scanDescription}>Minor surface scratches detected</Text>
              <Text style={styles.scanDate}>2 days ago</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999999" />
          </Pressable>

          {/* Scan Item 2 */}
          <Pressable style={styles.scanCard} onPress={() => router.push('/scan-detail')}>
            <View style={styles.iconContainer}>
              <Ionicons name="grid-outline" size={32} color="#333333" />
            </View>
            <View style={styles.scanInfo}>
              <Text style={styles.scanTitle}>Indoor Table</Text>
              <Text style={styles.scanDescription}>No issues found</Text>
              <Text style={styles.scanDate}>5 days ago</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999999" />
          </Pressable>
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
  logoText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#6B5744',
    letterSpacing: 2,
  },
  logoSubtext: {
    fontSize: 22,
    fontStyle: 'italic',
    color: '#8B7355',
    marginTop: -5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    paddingBottom: 90,
  },
  welcomeCard: {
    backgroundColor: '#6B5744',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#E5D5C5',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  viewAll: {
    fontSize: 14,
    color: '#999999',
  },
  scanCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  scanInfo: {
    flex: 1,
  },
  scanTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  scanDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  scanDate: {
    fontSize: 12,
    color: '#999999',
  },
});
