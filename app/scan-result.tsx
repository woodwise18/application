import { styles } from '@/styles/scan-result.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  SafeAreaView
} from 'react-native';
import { StorageService } from '@/services/storage.service';
import { OpenAIService } from '@/services/openai.service';

interface MahoganyClassification {
  is_mahogany: boolean;
  wood_type: string;
  confidence: number;
}

interface DefectAnalysis {
  isWood: boolean;
  defectType: string;
  defectDescription: string;
  severity?: string;
}

export default function ScanResultScreen() {
  const [mahoganyData, setMahoganyData] = useState<MahoganyClassification | null>(null);
  const [defectAnalysis, setDefectAnalysis] = useState<DefectAnalysis | null>(null);
  const [furnitureType, setFurnitureType] = useState<'Table' | 'Chair' | null>(null);
  const [placement, setPlacement] = useState<'Indoor' | 'Outdoor' | null>(null);
  const [isGeneratingTreatment, setIsGeneratingTreatment] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalysisData();
  }, []);

  const loadAnalysisData = async () => {
    try {
      console.log('📖 Loading mahogany classification...');
      const mahogany = await StorageService.getMahoganyClassification();
      console.log('📖 Mahogany data:', mahogany);
      
      console.log('📖 Loading defect analysis...');
      const defect = await StorageService.getDefectAnalysis();
      console.log('📖 Defect data:', defect);
      
      if (!mahogany) {
        console.error('❌ No mahogany classification found');
        Alert.alert('Error', 'No mahogany classification found. Please scan again.');
        router.back();
        return;
      }

      if (!defect) {
        console.error('❌ No defect analysis found');
        Alert.alert('Error', 'No defect analysis found. Please scan again.');
        router.back();
        return;
      }

      console.log('✅ Analysis data loaded successfully');
      setMahoganyData(mahogany);
      setDefectAnalysis(defect);
      setLoading(false);
    } catch (error: any) {
      console.error('❌ Error loading analysis data:', error);
      Alert.alert('Error', `Failed to load analysis data: ${error.message || 'Unknown error'}`);
      router.back();
    }
  };

  const handleContinue = async () => {
    if (!furnitureType || !placement) {
      Alert.alert('Missing Information', 'Please select furniture type and placement.');
      return;
    }

    setIsGeneratingTreatment(true);

    try {
      const imageBase64 = await StorageService.getFurnitureImage();
      
      if (!imageBase64) {
        throw new Error('No image found. Please scan again.');
      }

      // Show analyzing modal for at least 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Image is already compressed from scan screen, no need to compress again
      const treatmentData = await OpenAIService.analyzeFurniture(
        imageBase64,
        furnitureType,
        placement
      );

      // Add mahogany classification to treatment data if available
      if (mahoganyData) {
        (treatmentData as any).mahoganyClassification = mahoganyData;
      }

      await StorageService.saveTreatmentData(treatmentData);
      await StorageService.saveToHistory(treatmentData);

      setIsGeneratingTreatment(false);
      
      // Navigate to treatment screen
      router.replace('/treatment');
    } catch (error: any) {
      setIsGeneratingTreatment(false);
      Alert.alert(
        'Generation Failed',
        error.message || 'Failed to generate treatment. Please try again.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: handleContinue },
        ]
      );
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case 'light':
        return '#4CAF50';
      case 'moderate':
        return '#FF9800';
      case 'severe':
        return '#F44336';
      default:
        return '#5D4E37';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5D4E37" />
        <Text style={styles.loadingText}>Loading analysis...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#5D4E37" />
        </Pressable>
        <Text style={styles.headerTitle}>Analysis Results</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ML Disclaimer */}
        <View style={styles.mlDisclaimer}>
          <Ionicons name="warning-outline" size={18} color="#FF8C00" />
          <Text style={styles.mlDisclaimerText}>
            Note: Wood identification uses machine learning and may occasionally produce inaccurate results. The confidence level indicates the model's certainty, but misidentification is possible.
          </Text>
        </View>

        {/* Mahogany Classification */}
        {mahoganyData && (
          <View style={[
            styles.mahoganyInfo,
            !mahoganyData.is_mahogany && styles.nonMahoganyInfo
          ]}>
            <View style={styles.mahoganyBadge}>
              <Ionicons 
                name={mahoganyData.is_mahogany ? "checkmark-circle" : "alert-circle"} 
                size={22} 
                color={mahoganyData.is_mahogany ? "#2E7D32" : "#E65100"} 
              />
              <Text style={styles.mahoganyBadgeText}>
                {mahoganyData.wood_type} Detected
              </Text>
            </View>
            
            <View style={styles.confidenceSection}>
              <View style={styles.confidenceLabel}>
                <Text style={styles.confidenceLabelText}>ML Confidence:</Text>
                <Text style={styles.confidenceValue}>{mahoganyData.confidence}%</Text>
              </View>
              <View style={styles.confidenceBar}>
                <View 
                  style={[
                    styles.confidenceFill,
                    { 
                      width: `${mahoganyData.confidence}%`,
                      backgroundColor: mahoganyData.is_mahogany ? '#66BB6A' : '#FFB74D'
                    }
                  ]} 
                />
              </View>
            </View>

            {!mahoganyData.is_mahogany && (
              <View style={styles.disclaimer}>
                <Ionicons name="information-circle-outline" size={16} color="#BF360C" />
                <Text style={styles.disclaimerText}>
                  Treatment recommendations may not be fully precise for non-mahogany wood, but they will not harm your furniture.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Defect Analysis */}
        {defectAnalysis && (
          <View style={styles.defectInfo}>
            <Text style={styles.defectTitle}>{defectAnalysis.defectType}</Text>
            <Text style={styles.defectDescription}>
              {defectAnalysis.defectDescription}
            </Text>
            {defectAnalysis.severity && (
              <View style={[
                styles.severityBadge,
                { backgroundColor: getSeverityColor(defectAnalysis.severity) + '20' }
              ]}>
                <Text style={[
                  styles.severityText,
                  { color: getSeverityColor(defectAnalysis.severity) }
                ]}>
                  {defectAnalysis.severity.toUpperCase()} SEVERITY
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Furniture Type Selection */}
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

        {/* Placement Selection */}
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

        {/* Bottom padding for sticky button */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Sticky Continue Button */}
      <View style={styles.stickyFooter}>
        <Pressable
          style={[
            styles.continueButton,
            (!furnitureType || !placement || isGeneratingTreatment) && styles.continueButtonDisabled
          ]}
          onPress={handleContinue}
          disabled={!furnitureType || !placement || isGeneratingTreatment}
        >
          {isGeneratingTreatment ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.continueButtonText}>Continue</Text>
          )}
        </Pressable>
      </View>

      {/* Analyzing Modal */}
      <Modal
        visible={isGeneratingTreatment}
        transparent
        animationType="fade"
      >
        <View style={styles.analyzingOverlay}>
          <View style={styles.analyzingModal}>
            <View style={styles.analyzingIcon}>
              <ActivityIndicator size="large" color="#5D4E37" />
            </View>
            
            <Text style={styles.analyzingTitle}>AI is analyzing your image</Text>
            <Text style={styles.analyzingText}>
              Generating personalized treatment recommendations...
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
