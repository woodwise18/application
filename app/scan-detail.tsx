import { styles } from '@/styles/scan-detail.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

export default function ScanDetailScreen() {
  const [rating, setRating] = useState(4);
  const [review, setReview] = useState('The detection was accurate! The app instantly identified the light scratches on my outdoor chair. The treatment steps were easy to follow and the polish suggestion worked well.');

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Back Button */}
      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#000000" />
      </Pressable>

      {/* Main Card */}
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="alert-circle-outline" size={24} color="#333333" />
          <View style={styles.headerText}>
            <Text style={styles.title}>Outdoor Chair – Scratches Detected</Text>
            <Text style={styles.subtitle}>Minor surface scratches detected</Text>
          </View>
        </View>

        {/* Rating Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Rating</Text>
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} onPress={() => setRating(star)}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={32}
                  color={star <= rating ? '#000000' : '#000000'}
                />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Review Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Review</Text>
          <TextInput
            style={styles.reviewInput}
            multiline
            numberOfLines={6}
            value={review}
            onChangeText={setReview}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <Pressable style={styles.submitButton}>
          <Text style={styles.submitButtonText}>Submit</Text>
        </Pressable>
      </View>
    </View>
  );
}
