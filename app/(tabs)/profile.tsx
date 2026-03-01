import { View, Text, StyleSheet, Pressable, Alert, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';

export default function ProfileScreen() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    // Navigate to login screen
    router.replace('/login');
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 90,
  },
  header: {
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  avatarContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: '#D0D0D0',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#666666',
  },
  menuContainer: {
    gap: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC3545',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#DC3545',
  },
  logoutIconContainer: {
    width: 40,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginStart: 3,
    marginEnd: 15,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '400',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 28,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButtonNo: {
    flex: 1,
    backgroundColor: '#E5E5E5',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonNoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  modalButtonYes: {
    flex: 1,
    backgroundColor: '#DC3545',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonYesText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
