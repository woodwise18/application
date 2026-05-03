import { styles } from '@/styles/profile.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import { Modal, Pressable, Text, View, ActivityIndicator } from 'react-native';
import { logOut, getUserData, type UserData } from '@/services/auth.service';
import { auth } from '@/lib/firebase';

export default function ProfileScreen() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state changes using COMPAT API
    const unsubscribe = auth.onAuthStateChanged(async (user: any) => {
      if (user) {
        // User is signed in, fetch user data
        const data = await getUserData(user.uid);
        setUserData(data);
      } else {
        // User is signed out, redirect to login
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
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#6B5744" />
        <Text style={{ marginTop: 10, color: '#666' }}>Loading profile...</Text>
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
      
      {/* Profile Header */}
      <Pressable style={styles.profileCard} onPress={() => router.push('/edit-profile')}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={40} color="#666666" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>
      </Pressable>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        <Pressable style={styles.menuItem} onPress={() => router.push('/maintenance')}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="calendar-outline" size={24} color="#333333" />
          </View>
          <Text style={styles.menuText}>Maintenance Schedules</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => router.push('/saved-recommendation')}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="bookmark-outline" size={24} color="#333333" />
          </View>
          <Text style={styles.menuText}>Saved Recommendation</Text>
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => router.push('/settings')}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="settings-outline" size={24} color="#333333" />
          </View>
          <Text style={styles.menuText}>Settings</Text>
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
