import { styles } from '@/styles/edit-profile.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { Pressable, Text, TextInput, View, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { auth, db } from '@/lib/firebase';
import { getUserData, type UserData } from '@/services/auth.service';

interface ActivityStats {
  totalScans: number;
  furnitureItems: number;
  scheduledTasks: number;
  savedItems: number;
}

export default function EditProfileScreen() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [activityStats, setActivityStats] = useState<ActivityStats>({
    totalScans: 0,
    furnitureItems: 0,
    scheduledTasks: 0,
    savedItems: 0,
  });
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        router.replace('/login');
        return;
      }

      const data = await getUserData(user.uid);
      setUserData(data);

      if (data) {
        const nameParts = data.displayName?.split(' ') || ['', ''];
        setFirstName(nameParts[0] || '');
        setLastName(nameParts.slice(1).join(' ') || '');
        setEmail(data.email || '');
      }

      await loadActivityStats(user.uid);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const loadActivityStats = async (userId: string) => {
    try {
      const treatmentsSnapshot = await db
        .collection('treatments')
        .where('userId', '==', userId)
        .get();

      const allTreatments = treatmentsSnapshot.docs.map(doc => doc.data());
      
      const totalScans = allTreatments.filter(t => t.hiddenFromRecent !== true).length;
      const furnitureItems = allTreatments.filter(t => t.saved === true).length;
      const savedItems = furnitureItems;
      
      let scheduledTasks = 0;
      allTreatments.forEach(treatment => {
        if (treatment.saved === true && treatment.treatmentData) {
          if (treatment.treatmentData.treatmentSteps) {
            scheduledTasks += treatment.treatmentData.treatmentSteps.length;
          }
          if (treatment.treatmentData.maintenanceSchedule) {
            scheduledTasks += treatment.treatmentData.maintenanceSchedule.length;
          }
        }
      });

      setActivityStats({
        totalScans,
        furnitureItems,
        scheduledTasks,
        savedItems,
      });
    } catch (error: any) {
      console.error('Error loading activity stats:', error);
    }
  };

  const formatMemberSince = (timestamp: any): string => {
    if (!timestamp) return 'Recently';
    
    try {
      let date: Date;
      if (timestamp.toDate) {
        date = timestamp.toDate();
      } else if (timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } else {
        date = new Date(timestamp);
      }
      
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        year: 'numeric' 
      });
    } catch (error) {
      return 'Recently';
    }
  };

  const handleSave = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const displayName = `${firstName.trim()} ${lastName.trim()}`.trim();
      
      if (!displayName) {
        Alert.alert('Error', 'Please enter your name');
        return;
      }

      await user.updateProfile({ displayName });
      await db.collection('users').doc(user.uid).update({ displayName });

      Alert.alert('Success', 'Profile updated successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#5D4E37" />
        <Text style={{ marginTop: 10, color: '#666' }}>Loading profile...</Text>
      </View>
    );
  }

  const memberSince = formatMemberSince(userData?.createdAt);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Back Button */}
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#2C2C2C" />
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Main Card */}
        <View style={styles.card}>
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person" size={50} color="#5D4E37" />
            </View>
            <Text style={styles.memberSince}>Member since {memberSince}</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.nameRow}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="First Name"
                placeholderTextColor="#C4C4C4"
                value={firstName}
                onChangeText={setFirstName}
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Last Name"
                placeholderTextColor="#C4C4C4"
                value={lastName}
                onChangeText={setLastName}
              />
            </View>

            <TextInput
              style={[styles.input, styles.disabledInput]}
              placeholder="Email"
              placeholderTextColor="#999999"
              value={email}
              editable={false}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Save Button */}
          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </Pressable>
        </View>

        {/* Activity Overview */}
        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>Activity Overview</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="camera-outline" size={28} color="#5D4E37" />
              </View>
              <Text style={styles.statNumber}>{activityStats.totalScans}</Text>
              <Text style={styles.statLabel}>Total Scans</Text>
              <Text style={styles.statSubLabel}>Furniture analyzed</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="cube-outline" size={28} color="#5D4E37" />
              </View>
              <Text style={styles.statNumber}>{activityStats.furnitureItems}</Text>
              <Text style={styles.statLabel}>Furniture Items</Text>
              <Text style={styles.statSubLabel}>In your collection</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="calendar-outline" size={28} color="#5D4E37" />
              </View>
              <Text style={styles.statNumber}>{activityStats.scheduledTasks}</Text>
              <Text style={styles.statLabel}>Scheduled Tasks</Text>
              <Text style={styles.statSubLabel}>Maintenance reminders</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="bookmark-outline" size={28} color="#5D4E37" />
              </View>
              <Text style={styles.statNumber}>{activityStats.savedItems}</Text>
              <Text style={styles.statLabel}>Saved Items</Text>
              <Text style={styles.statSubLabel}>Recommendations saved</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
