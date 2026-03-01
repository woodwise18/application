import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function ScanResultScreen() {
  const [furnitureType, setFurnitureType] = useState<'table' | 'chair' | null>(null);
  const [placement, setPlacement] = useState<'indoor' | 'outdoor' | null>(null);

  const handleContinue = () => {
    // Navigate to treatment screen
    router.push('/treatment');
  };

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
          <Text style={styles.headerTitle}>Defect Detected</Text>
        </View>

        {/* Defect Info */}
        <View style={styles.defectBox}>
          <Text style={styles.defectTitle}>Crack Detected</Text>
          <Text style={styles.defectDescription}>Moderate crack was found on the surface.</Text>
        </View>

        {/* Furniture Type */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Type of furniture:</Text>
          <View style={styles.optionsRow}>
            <Pressable 
              style={[
                styles.optionButton, 
                furnitureType === 'table' && styles.optionButtonActive
              ]}
              onPress={() => setFurnitureType('table')}
            >
              <Ionicons name="grid-outline" size={24} color="#333333" />
              <Text style={styles.optionText}>Table</Text>
            </Pressable>

            <Pressable 
              style={[
                styles.optionButton, 
                furnitureType === 'chair' && styles.optionButtonActive
              ]}
              onPress={() => setFurnitureType('chair')}
            >
              <Ionicons name="easel-outline" size={24} color="#333333" />
              <Text style={styles.optionText}>Chair</Text>
            </Pressable>
          </View>
        </View>

        {/* Placement */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Where is this furniture usually placed?</Text>
          <View style={styles.optionsRow}>
            <Pressable 
              style={[
                styles.optionButton, 
                placement === 'indoor' && styles.optionButtonActive
              ]}
              onPress={() => setPlacement('indoor')}
            >
              <Ionicons name="home-outline" size={24} color="#333333" />
              <Text style={styles.optionText}>Indoor</Text>
            </Pressable>

            <Pressable 
              style={[
                styles.optionButton, 
                placement === 'outdoor' && styles.optionButtonActive
              ]}
              onPress={() => setPlacement('outdoor')}
            >
              <Ionicons name="leaf-outline" size={24} color="#333333" />
              <Text style={styles.optionText}>Outdoor</Text>
            </Pressable>
          </View>
        </View>

        {/* Continue Button */}
        <Pressable style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueButtonText}>Continue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  backButton: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
  defectBox: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  defectTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  defectDescription: {
    fontSize: 14,
    color: '#666666',
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  optionButtonActive: {
    backgroundColor: '#F5F5F5',
    borderColor: '#6B5744',
    borderWidth: 2,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  continueButton: {
    backgroundColor: '#6B5744',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
