import { OpenAIService } from '@/services/openai.service';
import { StorageService } from '@/services/storage.service';
import { styles } from '@/styles/scan-result.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, Text, View } from 'react-native';

export default function ScanResultScreen() {
  const [furnitureType, setFurnitureType] = useState<'Table' | 'Chair' | null>(null);
  const [placement, setPlacement] = useState<'Indoor' | 'Outdoor' | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleContinue = async () => {
    if (!furnitureType || !placement) {
      Alert.alert('Missing Information', 'Please select furniture type and placement.');
      return;
    }

    console.log('='.repeat(60));
    console.log('🚀 STARTING FURNITURE ANALYSIS');
    console.log('='.repeat(60));

    setIsAnalyzing(true);

    try {
      console.log('📥 Retrieving stored image...');
      const imageBase64 = await StorageService.getFurnitureImage();
      
      if (!imageBase64) {
        throw new Error('No image found. Please scan again.');
      }

      console.log('✅ Image retrieved successfully');
      console.log(`📏 Image size: ${(imageBase64.length / 1024).toFixed(2)} KB`);
      console.log('');
      console.log('🔄 Calling OpenAI Service...');
      console.log('');

      const treatmentData = await OpenAIService.analyzeFurniture(
        imageBase64,
        furnitureType,
        placement
      );

      console.log('');
      console.log('💾 Saving treatment data to storage...');
      await StorageService.saveTreatmentData(treatmentData);
      console.log('✅ Treatment data saved');
      
      console.log('📚 Adding to scan history...');
      await StorageService.saveToHistory(treatmentData);
      console.log('✅ Added to history');

      console.log('');
      console.log('='.repeat(60));
      console.log('✨ ANALYSIS COMPLETE - Treatment plan ready!');
      console.log('='.repeat(60));
      console.log('');

      setIsAnalyzing(false);
      
      // Navigate to treatment screen
      setTimeout(() => {
        router.push('/treatment');
      }, 100);
    } catch (error: any) {
      setIsAnalyzing(false);
      console.error('');
      console.error('='.repeat(60));
      console.error('❌ ANALYSIS FAILED');
      console.error('='.repeat(60));
      console.error('Error details:', error);
      console.error('');
      
      Alert.alert(
        'Analysis Failed',
        error.message || 'Failed to analyze furniture. Please try again.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: handleContinue },
        ]
      );
    }
  };

  return (
    <Modal
      visible={true}
      transparent
      animationType="fade"
      onRequestClose={() => router.back()}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.detailsModal}>
          <StatusBar style="dark" />
          
          <Pressable style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color="#666666" />
          </Pressable>

          <View style={styles.detailsHeader}>
            <View style={styles.detailsIcon}>
              <Ionicons name="information-circle" size={32} color="#5D4E37" />
            </View>
            <Text style={styles.detailsTitle}>Please Select Furniture Details</Text>
          </View>

          <View style={styles.defectInfo}>
            <Text style={styles.defectDescription}>
              Help us provide accurate treatment recommendations by selecting your furniture type and placement.
            </Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Type of furniture:</Text>
            <View style={styles.optionGrid}>
              <Pressable
                style={[
                  styles.optionButton,
                  furnitureType === 'Table' && styles.optionSelected
                ]}
                onPress={() => setFurnitureType('Table')}
              >
                <Ionicons name="grid-outline" size={32} color="#5D4E37" />
                <Text style={styles.optionText}>Table</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.optionButton,
                  furnitureType === 'Chair' && styles.optionSelected
                ]}
                onPress={() => setFurnitureType('Chair')}
              >
                <Ionicons name="easel-outline" size={32} color="#5D4E37" />
                <Text style={styles.optionText}>Chair</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formLabel}>Where is this furniture usually placed?</Text>
            <View style={styles.optionGrid}>
              <Pressable
                style={[
                  styles.optionButton,
                  placement === 'Indoor' && styles.optionSelected
                ]}
                onPress={() => setPlacement('Indoor')}
              >
                <Ionicons name="home-outline" size={32} color="#5D4E37" />
                <Text style={styles.optionText}>Indoor</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.optionButton,
                  placement === 'Outdoor' && styles.optionSelected
                ]}
                onPress={() => setPlacement('Outdoor')}
              >
                <Ionicons name="leaf-outline" size={32} color="#5D4E37" />
                <Text style={styles.optionText}>Outdoor</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            style={[
              styles.continueButton,
              (!furnitureType || !placement) && styles.continueButtonDisabled
            ]}
            onPress={handleContinue}
            disabled={!furnitureType || !placement || isAnalyzing}
          >
            <Text style={styles.continueButtonText}>
              {isAnalyzing ? 'Analyzing...' : 'Continue'}
            </Text>
          </Pressable>
        </View>
      </View>

      {isAnalyzing && (
        <View style={styles.analyzingOverlay}>
          <View style={styles.analyzingModal}>
            <Pressable style={styles.closeButton} onPress={() => setIsAnalyzing(false)}>
              <Ionicons name="close" size={24} color="#666666" />
            </Pressable>

            <View style={styles.analyzingIcon}>
              <ActivityIndicator size="large" color="#5D4E37" />
            </View>

            <Text style={styles.analyzingTitle}>AI is analyzing your image</Text>
            <Text style={styles.analyzingText}>
              Please wait while we process your furniture image...
            </Text>
          </View>
        </View>
      )}
    </Modal>
  );
}
