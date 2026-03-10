import { styles } from '@/styles/saved-recommendation.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';

export default function SavedRecommendationScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </Pressable>
        <Text style={styles.title}>Saved Recommendation</Text>
      </View>

      {/* Saved Item */}
      <Pressable style={styles.savedItem}>
        <View style={styles.iconContainer}>
          <Ionicons name="grid-outline" size={28} color="#333333" />
        </View>
        <Text style={styles.itemText}>Outdoor Table – Mold Detected</Text>
        <Ionicons name="chevron-forward" size={24} color="#999999" />
      </Pressable>
    </View>
  );
}
