import { styles } from '@/styles/profile.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

export default function ProfileScreen() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    // Navigate to welcome screen
    router.replace('/');
  };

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
          <Text style={styles.name}>Kendall Jenner</Text>
          <Text style={styles.email}>kendall@gmail.com</Text>
        </View>
      </Pressable>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        <Pressable style={styles.menuItem}>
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
