import { styles } from '@/styles/edit-profile.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, TextInput, View } from 'react-native';

export default function EditProfileScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Back Button */}
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#000000" />
      </Pressable>

      {/* Main Card */}
      <View style={styles.card}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={50} color="#666666" />
          </View>
          <Pressable>
            <Text style={styles.uploadText}>Upload Photo</Text>
          </Pressable>
          <Text style={styles.memberSince}>Member since Oct 2024</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.nameRow}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="First Name"
              placeholderTextColor="#C4C4C4"
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Last Name"
              placeholderTextColor="#C4C4C4"
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="kendalljenner@gmail.com"
            placeholderTextColor="#333333"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Save Button */}
        <Pressable style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}
