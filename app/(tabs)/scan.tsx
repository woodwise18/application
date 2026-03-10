import { styles } from '@/styles/scan.styles';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { 
  Alert, 
  Image, 
  TouchableOpacity, 
  ScrollView, 
  Text, 
  View,
  ActivityIndicator 
} from 'react-native';
import { StorageService } from '@/services/storage.service';
import { OpenAIService } from '@/services/openai.service';

export default function ScanScreen() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 1,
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
      quality: 1,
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
      // Convert image to base64
      const base64 = await FileSystem.readAsStringAsync(selectedImage, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      const imageBase64 = `data:image/jpeg;base64,${base64}`;

      // Detect if image contains wood
      console.log('🔍 Checking if image contains wood...');
      const isWood = await OpenAIService.detectWood(imageBase64);

      if (!isWood) {
        setIsAnalyzing(false);
        Alert.alert(
          'Not Wood Detected',
          'The image is not identified as wood. Please select or capture another image that has wood for treatment recommendation.',
          [{ text: 'OK', onPress: () => setSelectedImage(null) }]
        );
        return;
      }

      // Save image and proceed to furniture details
      await StorageService.saveFurnitureImage(imageBase64);
      setIsAnalyzing(false);
      
      // Go directly to furniture details selection
      router.push('/scan-result');
    } catch (error) {
      console.error('Error processing image:', error);
      setIsAnalyzing(false);
      Alert.alert('Error', 'Failed to process image. Please try again.');
    }
  };

  const handleChangeImage = () => {
    setSelectedImage(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan</Text>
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
                  style={styles.changeImageButton}
                  onPress={handleChangeImage}
                  activeOpacity={0.7}
                >
                  <Ionicons name="refresh-outline" size={20} color="#2C2C2C" />
                  <Text style={styles.changeImageText}>Change Image</Text>
                </TouchableOpacity>
                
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
    </View>
  );
}
