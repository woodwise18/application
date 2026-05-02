import { OpenAIService } from '@/services/openai.service';
import { StorageService } from '@/services/storage.service';
import { styles } from '@/styles/scan.styles';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface AnalysisResult {
  defectType: string;
  defectDescription: string;
  severity?: string;
  defects?: string[];
}

export default function ScanScreen() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAnalysisResults, setShowAnalysisResults] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null);
  const [furnitureType, setFurnitureType] = useState<'Table' | 'Chair' | null>(null);
  const [placement, setPlacement] = useState<'Indoor' | 'Outdoor' | null>(null);
  const [isGeneratingTreatment, setIsGeneratingTreatment] = useState(false);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.8,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleUploadPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Gallery permission is required to upload photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: false,
      quality: 0.8,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleAnalyzeImage = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please select an image first.');
      return;
    }

    setIsAnalyzing(true);

    try {
      // Read the image as base64
      const base64 = await FileSystem.readAsStringAsync(selectedImage, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Detect image format from URI or use JPEG as default
      let mimeType = 'image/jpeg';
      const uri = selectedImage.toLowerCase();
      
      if (uri.endsWith('.png')) {
        mimeType = 'image/png';
      } else if (uri.endsWith('.heic') || uri.endsWith('.heif')) {
        // HEIC files are typically converted by expo-image-picker
        // but we'll mark as JPEG since that's what they convert to
        mimeType = 'image/jpeg';
      } else if (uri.endsWith('.webp')) {
        mimeType = 'image/webp';
      }
      
      const imageBase64 = `data:${mimeType};base64,${base64}`;

      // Check if image contains wood
      console.log('🔍 Checking if image contains wood...');
      const isWood = await OpenAIService.detectWood(imageBase64);
      
      console.log(`🔍 Wood detection result: ${isWood}`);

      if (!isWood) {
        console.log('❌ Wood not detected - showing alert');
        setIsAnalyzing(false);
        setSelectedImage(null); // Clear the image first
        Alert.alert(
          'No Wood Detected',
          'The image does not contain wooden furniture. Please select or capture another image that shows wooden furniture for treatment recommendation.',
          [{ text: 'OK' }]
        );
        return;
      }

      console.log('✅ Wood detected - proceeding with analysis');
      
      // Save image and show mock analysis results
      await StorageService.saveFurnitureImage(imageBase64);
      
      // Show analysis results with mock data
      setAnalysisResults({
        defectType: 'Wood Detected',
        defectDescription: 'Wooden furniture detected. Please select furniture type and placement to continue with detailed analysis.',
        severity: 'Light',
      });
      
      setIsAnalyzing(false);
      setShowAnalysisResults(true);
    } catch (error) {
      console.error('Error analyzing image:', error);
      setIsAnalyzing(false);
      Alert.alert('Error', 'Failed to analyze image. Please try again.');
    }
  };

  const handleContinue = async () => {
    if (!furnitureType || !placement) {
      Alert.alert('Missing Information', 'Please select furniture type and placement.');
      return;
    }

    setShowAnalysisResults(false);
    setIsGeneratingTreatment(true);

    try {
      const imageBase64 = await StorageService.getFurnitureImage();
      
      if (!imageBase64) {
        throw new Error('No image found. Please scan again.');
      }

      console.log('🔄 Analyzing furniture with OpenAI...');
      const treatmentData = await OpenAIService.analyzeFurniture(
        imageBase64,
        furnitureType,
        placement
      );

      console.log('💾 Saving treatment data...');
      await StorageService.saveTreatmentData(treatmentData);
      await StorageService.saveToHistory(treatmentData);

      console.log('🔄 Navigating to treatment screen...');
      setIsGeneratingTreatment(false);
      
      // Navigate to treatment screen
      setTimeout(() => {
        router.push('/treatment');
      }, 100);
    } catch (error: any) {
      setIsGeneratingTreatment(false);
      console.error('❌ Analysis failed:', error);
      Alert.alert(
        'Analysis Failed',
        error.message || 'Failed to generate treatment. Please try again.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: handleContinue },
        ]
      );
    }
  };

  const handleChangeImage = () => {
    setSelectedImage(null);
    setAnalysisResults(null);
    setFurnitureType(null);
    setPlacement(null);
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case 'light':
        return '#FFA500';
      case 'moderate':
        return '#FF8C00';
      case 'severe':
        return '#FF4500';
      default:
        return '#5D4E37';
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan</Text>
        <Text style={styles.headerSubtitle}>
          Upload a photo of your wooden furniture to detect defects
        </Text>
      </View>
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Scan Your Furniture</Text>
          <Text style={styles.description}>
            Upload a clear photo of your wooden chair or table to detect
            defects like mold, cracks, and scratches.
          </Text>

          {selectedImage ? (
            <View>
              <View style={styles.previewContainer}>
                <Image source={{ uri: selectedImage }} style={styles.preview} />
              </View>
              
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={styles.analyzeButton}
                  onPress={handleAnalyzeImage}
                  activeOpacity={0.7}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="scan-outline" size={20} color="#FFFFFF" />
                      <Text style={styles.analyzeButtonText}>Analyze Image</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.changeImageButton}
                  onPress={handleChangeImage}
                  activeOpacity={0.7}
                >
                  <Ionicons name="refresh-outline" size={20} color="#2C2C2C" />
                  <Text style={styles.changeImageText}>Change Image</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={styles.uploadButton} 
                onPress={handleUploadPhoto}
                activeOpacity={0.7}
              >
                <Ionicons name="cloud-upload-outline" size={20} color="#2C2C2C" />
                <Text style={styles.uploadButtonText}>Upload Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.captureButton} 
                onPress={handleTakePhoto}
                activeOpacity={0.7}
              >
                <Ionicons name="camera-outline" size={20} color="#2C2C2C" />
                <Text style={styles.captureButtonText}>Capture Photo</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Loading Modal */}
      <Modal
        visible={isAnalyzing}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.loadingModal}>
            <Pressable 
              style={styles.closeButton} 
              onPress={() => setIsAnalyzing(false)}
            >
              <Ionicons name="close" size={24} color="#666666" />
            </Pressable>
            
            <View style={styles.loadingIcon}>
              <ActivityIndicator size="large" color="#5D4E37" />
            </View>
            
            <Text style={styles.loadingTitle}>AI is analyzing your image</Text>
            <Text style={styles.loadingText}>
              Please wait while we process your furniture image...
            </Text>
          </View>
        </View>
      </Modal>

      {/* Analysis Results Modal */}
      <Modal
        visible={showAnalysisResults}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resultsModal}>
            <Pressable 
              style={styles.closeButton} 
              onPress={() => setShowAnalysisResults(false)}
            >
              <Ionicons name="close" size={24} color="#666666" />
            </Pressable>

            <View style={styles.resultsHeader}>
              <View style={styles.resultsIcon}>
                <Ionicons name="checkmark-circle" size={32} color="#5D4E37" />
              </View>
              <Text style={styles.resultsTitle}>Analysis Results</Text>
            </View>

            {analysisResults && (
              <View style={styles.defectInfo}>
                <Text style={styles.defectTitle}>{analysisResults.defectType}</Text>
                <Text style={styles.defectDescription}>
                  {analysisResults.defectDescription}
                </Text>
                {analysisResults.severity && (
                  <View style={[
                    styles.severityBadge,
                    { backgroundColor: getSeverityColor(analysisResults.severity) + '20' }
                  ]}>
                    <Text style={[
                      styles.severityText,
                      { color: getSeverityColor(analysisResults.severity) }
                    ]}>
                      {analysisResults.severity.toUpperCase()} SEVERITY
                    </Text>
                  </View>
                )}
              </View>
            )}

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
              disabled={!furnitureType || !placement}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Generating Treatment Modal */}
      <Modal
        visible={isGeneratingTreatment}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.loadingModal}>
            <View style={styles.loadingIcon}>
              <ActivityIndicator size="large" color="#5D4E37" />
            </View>
            
            <Text style={styles.loadingTitle}>Generating Treatment Plan</Text>
            <Text style={styles.loadingText}>
              Creating personalized recommendations for your furniture...
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
