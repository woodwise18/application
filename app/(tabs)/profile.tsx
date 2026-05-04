import { styles } from '@/styles/profile.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { Modal, Pressable, Text, View, ActivityIndicator, Alert } from 'react-native';
import { logOut, getUserData, type UserData } from '@/services/auth.service';
import { auth } from '@/lib/firebase';

export default function ProfileScreen() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user: any) => {
      if (user) {
        const data = await getUserData(user.uid);
        setUserData(data);
      } else {
        router.replace('/login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    try {
      await logOut();
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#5D4E37" />
        <Text style={{ marginTop: 10, color: '#666' }}>Loading...</Text>
      </View>
    );
  }

  const displayName = userData?.displayName || 'User';
  const email = userData?.email || 'No email';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Menu</Text>
      </View>
      
      {/* Profile Card - Click to view full profile */}
      <Pressable style={styles.profileCard} onPress={() => router.push('/edit-profile')}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={40} color="#5D4E37" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#999999" />
      </Pressable>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        <Pressable style={styles.menuItem} onPress={() => router.push('/maintenance')}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="calendar-outline" size={24} color="#5D4E37" />
          </View>
          <Text style={styles.menuText}>Maintenance Schedules</Text>
          <Ionicons name="chevron-forward" size={20} color="#999999" />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => router.push('/saved-recommendation')}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="bookmark-outline" size={24} color="#5D4E37" />
          </View>
          <Text style={styles.menuText}>Saved Recommendations</Text>
          <Ionicons name="chevron-forward" size={20} color="#999999" />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => router.push('/settings')}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="settings-outline" size={24} color="#5D4E37" />
          </View>
          <Text style={styles.menuText}>Settings</Text>
          <Ionicons name="chevron-forward" size={20} color="#999999" />
        </Pressable>

        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <View style={styles.logoutIconContainer}>
            <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
          </View>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Are you sure you{'\n'}want to logout?</Text>
            
            <View style={styles.modalButtons}>
              <Pressable 
                style={styles.modalButtonNo} 
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.modalButtonNoText}>No</Text>
              </Pressable>
              
              <Pressable 
                style={styles.modalButtonYes} 
                onPress={confirmLogout}
              >
                <Text style={styles.modalButtonYesText}>Yes, logout</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
