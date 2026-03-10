import { styles } from '@/styles/home.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, Text, View } from 'react-native';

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
              <Ionicons name="easel-outline" size={32} color="#333333" />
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
