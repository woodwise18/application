import { styles } from '@/styles/settings.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Settings Items */}
      <View style={styles.menuContainer}>
        <Pressable style={styles.menuItem}>
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed-outline" size={24} color="#333333" />
          </View>
          <Text style={styles.menuText}>Change Password</Text>
          <Ionicons name="chevron-forward" size={24} color="#999999" />
        </Pressable>

        <Pressable style={styles.menuItem}>
          <View style={styles.iconContainer}>
            <Ionicons name="help-circle-outline" size={24} color="#333333" />
          </View>
          <Text style={styles.menuText}>Help & Support</Text>
          <Ionicons name="chevron-forward" size={24} color="#999999" />
        </Pressable>

        <Pressable style={styles.menuItem}>
          <View style={styles.iconContainer}>
            <Ionicons name="information-circle-outline" size={24} color="#333333" />
          </View>
          <Text style={styles.menuText}>About WoodWise</Text>
          <Ionicons name="chevron-forward" size={24} color="#999999" />
        </Pressable>
      </View>
    </View>
  );
}
