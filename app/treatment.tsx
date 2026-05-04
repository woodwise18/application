import { TreatmentData } from '@/services/openai.service';
import { StorageService } from '@/services/storage.service';
import { NotificationService } from '@/services/notification.service';
import { styles } from '@/styles/treatment.styles';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';

// Import Firebase properly (COMPAT API)
import { auth, db } from '@/lib/firebase';

export default function TreatmentScreen() {
  const params = useLocalSearchParams();
  const existingTreatmentId = params.treatmentId as string | undefined;
  
  const [treatmentData, setTreatmentData] = useState<TreatmentData | null>(null);
  const [furnitureImage, setFurnitureImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
  const [checkedTasks, setCheckedTasks] = useState<{ [key: string]: boolean }>({});
  const [checkedMainTasks, setCheckedMainTasks] = useState<{ [key: number]: boolean }>({});
  const [checkedMaterials, setCheckedMaterials] = useState<{ [key: number]: boolean }>({});
  const [treatmentId, setTreatmentId] = useState<string>('');
  const [treatmentTitle, setTreatmentTitle] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    loadTreatmentData();
  }, [existingTreatmentId]);

  const loadTreatmentData = async () => {
    try {
      // If we have an existing treatment ID, load from Firebase
      if (existingTreatmentId) {
        const userId = auth.currentUser?.uid;
        if (!userId) {
          Alert.alert('Error', 'Please sign in to view treatments.');
          router.back();
          return;
        }

        try {
          const doc = await db.collection('treatments').doc(existingTreatmentId).get();
          
          if (doc.exists) {
            const savedTreatment = doc.data();
            
            // Verify this treatment belongs to the current user
            if (savedTreatment?.userId !== userId) {
              Alert.alert('Error', 'You do not have permission to view this treatment.');
              router.back();
              return;
            }

            setTreatmentData(savedTreatment.treatmentData);
            setFurnitureImage(savedTreatment.image);
            setTreatmentId(existingTreatmentId);
            setTreatmentTitle(savedTreatment.title || `${savedTreatment.furnitureType} Treatment Plan`);
            
            // Restore checkbox states
            if (savedTreatment.checkedSteps) {
              setCheckedTasks(savedTreatment.checkedSteps);
            }
            if (savedTreatment.checkedMainTasks) {
              setCheckedMainTasks(savedTreatment.checkedMainTasks);
            }
            if (savedTreatment.checkedMaterials) {
              setCheckedMaterials(savedTreatment.checkedMaterials);
            }
            
            // Restore saved state
            setIsSaved(savedTreatment.saved || false);
          } else {
            Alert.alert('Error', 'Treatment not found.');
            router.back();
            return;
          }
        } catch (error) {
          console.error('Error loading treatment from Firebase:', error);
          Alert.alert('Error', 'Failed to load treatment.');
          router.back();
          return;
        }
      } else {
        // New treatment from scan
        const data = await StorageService.getTreatmentData();
        const image = await StorageService.getFurnitureImage();
        
        if (data) {
          setTreatmentData(data);
          setFurnitureImage(image);
          setTreatmentTitle(`${data.furnitureType} Treatment Plan`);
          
          // Generate new treatment ID
          const id = `treatment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          setTreatmentId(id);
        } else {
          Alert.alert('Error', 'No treatment data found. Please scan again.');
          router.back();
        }
      }
    } catch (error) {
      console.error('Error loading treatment data:', error);
      Alert.alert('Error', 'Failed to load treatment data.');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const toggleTask = (taskKey: string) => {
    setCheckedTasks(prev => ({
      ...prev,
      [taskKey]: !prev[taskKey]
    }));
  };

  const toggleMainTask = (stepIndex: number) => {
    const newMainTaskState = !checkedMainTasks[stepIndex];
    setCheckedMainTasks(prev => ({
      ...prev,
      [stepIndex]: newMainTaskState
    }));

    // Toggle all subtasks under this main task
    if (treatmentData) {
      const step = treatmentData.treatmentSteps[stepIndex];
      const newCheckedTasks = { ...checkedTasks };
      
      step.steps.forEach((_, substepIndex) => {
        const taskKey = `step-${stepIndex}-${substepIndex}`;
        newCheckedTasks[taskKey] = newMainTaskState;
      });
      
      setCheckedTasks(newCheckedTasks);
    }
  };

  const toggleMaterial = (index: number) => {
    setCheckedMaterials(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleSave = async () => {
    try {
      if (!treatmentData || !treatmentId) return;
      
      const userId = auth.currentUser?.uid;
      if (!userId) {
        Alert.alert('Error', 'Please sign in to save treatments.');
        return;
      }

      // Toggle saved state
      const newSavedState = !isSaved;
      setIsSaved(newSavedState);

      const completedSteps = Object.values(checkedTasks).filter(Boolean).length;
      const totalSteps = treatmentData.treatmentSteps.reduce(
        (sum, step) => sum + step.steps.length,
        0
      );
      const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

      // Generate notification schedules
      const notificationSchedules = NotificationService.generateNotificationSchedules(treatmentData);

      // Handle image compression - ALWAYS ensure it's under 700KB
      let imageToSave = '';
      if (furnitureImage) {
        try {
          if (furnitureImage.startsWith('data:image')) {
            const base64Data = furnitureImage.split(',')[1] || furnitureImage;
            const currentSize = (base64Data.length * 3) / 4;
            
            if (currentSize > 700000) {
              const compressed = await StorageService.compressImage(furnitureImage);
              const compressedData = compressed.split(',')[1] || compressed;
              const compressedSize = (compressedData.length * 3) / 4;
              
              if (compressedSize < 700000 && compressed) {
                imageToSave = compressed;
                setFurnitureImage(compressed);
              }
            } else {
              imageToSave = furnitureImage;
            }
          }
        } catch (compressError) {
          console.error('Failed to compress image:', compressError);
        }
      }

      const treatmentEntry = {
        id: treatmentId,
        userId: userId,
        title: treatmentTitle,
        description: treatmentData.defectDescription,
        image: imageToSave,
        progress: progress,
        furnitureType: treatmentData.furnitureType,
        placement: treatmentData.placement,
        defectType: treatmentData.defectType,
        date: new Date().toISOString(),
        treatmentData: treatmentData,
        checkedSteps: checkedTasks,
        checkedMainTasks: checkedMainTasks,
        checkedMaterials: checkedMaterials,
        notificationSchedules: notificationSchedules,
        saved: newSavedState,
      };

      await db.collection('treatments').doc(treatmentId).set(treatmentEntry, { merge: true });
      
      Alert.alert('Success', newSavedState ? 'Treatment saved to recommendations!' : 'Treatment removed from saved recommendations');
    } catch (error) {
      console.error('Error saving treatment:', error);
      Alert.alert('Error', 'Failed to save treatment plan.');
      // Revert state on error
      setIsSaved(!isSaved);
    }
  };

  const handleDone = async () => {
    setIsSaving(true);
    
    try {
      if (!treatmentData || !treatmentId) {
        setIsSaving(false);
        router.push('/(tabs)');
        return;
      }
      
      const userId = auth.currentUser?.uid;
      if (!userId) {
        setIsSaving(false);
        router.push('/(tabs)');
        return;
      }

      const completedSteps = Object.values(checkedTasks).filter(Boolean).length;
      const totalSteps = treatmentData.treatmentSteps.reduce(
        (sum, step) => sum + step.steps.length,
        0
      );
      const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

      // Generate notification schedules
      const notificationSchedules = NotificationService.generateNotificationSchedules(treatmentData);

      // Handle image compression - ALWAYS ensure it's under 700KB
      let imageToSave = '';
      if (furnitureImage) {
        try {
          if (furnitureImage.startsWith('data:image')) {
            const base64Data = furnitureImage.split(',')[1] || furnitureImage;
            const currentSize = (base64Data.length * 3) / 4;
            
            if (currentSize > 700000) {
              const compressed = await StorageService.compressImage(furnitureImage);
              const compressedData = compressed.split(',')[1] || compressed;
              const compressedSize = (compressedData.length * 3) / 4;
              
              if (compressedSize < 700000 && compressed) {
                imageToSave = compressed;
              }
            } else {
              imageToSave = furnitureImage;
            }
          }
        } catch (compressError) {
          console.error('Failed to compress image:', compressError);
        }
      }

      const treatmentEntry = {
        id: treatmentId,
        userId: userId,
        title: treatmentTitle,
        description: treatmentData.defectDescription,
        image: imageToSave,
        progress: progress,
        furnitureType: treatmentData.furnitureType,
        placement: treatmentData.placement,
        defectType: treatmentData.defectType,
        date: new Date().toISOString(),
        treatmentData: treatmentData,
        checkedSteps: checkedTasks,
        checkedMainTasks: checkedMainTasks,
        checkedMaterials: checkedMaterials,
        notificationSchedules: notificationSchedules,
        saved: isSaved,
      };

      await db.collection('treatments').doc(treatmentId).set(treatmentEntry, { merge: true });

      // Wait at least 1 second to show saving indicator
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSaving(false);
      router.push('/(tabs)');
    } catch (error) {
      console.error('Error saving treatment:', error);
      setIsSaving(false);
      router.push('/(tabs)');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#5D4E37" />
        <Text style={{ marginTop: 16, color: '#666666' }}>Loading treatment plan...</Text>
      </View>
    );
  }

  if (!treatmentData) {
    return null;
  }

  // Calculate progress
  const totalTasks = treatmentData.treatmentSteps.reduce(
    (sum, step) => sum + step.steps.length,
    0
  );
  const completedTasks = Object.values(checkedTasks).filter(Boolean).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header with Back, Title, and Actions */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {treatmentTitle}
          </Text>
        </View>
        
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Ionicons 
            name={isSaved ? "bookmark" : "bookmark-outline"} 
            size={24} 
            color="#FFFFFF" 
          />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Image and Details Section */}
        <View style={styles.imageSection}>
          {furnitureImage && (
            <Image source={{ uri: furnitureImage }} style={styles.furnitureImage} />
          )}
          
          <View style={styles.detailsCard}>
            <View style={styles.defectBadge}>
              <Text style={styles.defectBadgeText}>{treatmentData.defectType}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Ionicons name="home-outline" size={18} color="#5D4E37" />
              <Text style={styles.detailText}>
                {treatmentData.placement} {treatmentData.furnitureType}
              </Text>
            </View>
            
            <Text style={styles.defectDescription}>
              {treatmentData.defectDescription}
            </Text>
          </View>
        </View>

        {/* Materials Needed */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Materials Needed</Text>
          </View>
          <View style={styles.materialsGrid}>
            {treatmentData.materialsNeeded.map((material, index) => (
              <Pressable
                key={index}
                style={[
                  styles.materialCard,
                  checkedMaterials[index] && styles.materialCardChecked
                ]}
                onPress={() => toggleMaterial(index)}
              >
                <Ionicons
                  name={checkedMaterials[index] ? "checkbox" : "square-outline"}
                  size={20}
                  color="#5D4E37"
                />
                <View style={styles.materialInfo}>
                  <Text style={styles.materialName}>{material.name}</Text>
                  {material.quantity && (
                    <Text style={styles.materialQuantity}>{material.quantity}</Text>
                  )}
                </View>
              </Pressable>
            ))}
          </View>

          {/* DIY Solutions */}
          {treatmentData.diyRecipes.length > 0 && (
            <Pressable
              style={styles.diyToggle}
              onPress={() => toggleSection('diy')}
            >
              <Text style={styles.diyToggleText}>DIY Solutions</Text>
              <Ionicons
                name={expandedSections.diy ? "chevron-up" : "chevron-down"}
                size={20}
                color="#5D4E37"
              />
            </Pressable>
          )}

          {expandedSections.diy && (
            <View style={styles.diyContent}>
              {treatmentData.diyRecipes.map((recipe, index) => (
                <View key={index} style={styles.recipeCard}>
                  <Text style={styles.recipeTitle}>{recipe.name}</Text>
                  
                  <Text style={styles.recipeSubtitle}>Ingredients</Text>
                  {recipe.ingredients.map((ingredient, i) => (
                    <Text key={i} style={styles.recipeItem}>• {ingredient}</Text>
                  ))}
                  
                  <Text style={styles.recipeSubtitle}>Instructions</Text>
                  {recipe.instructions.map((instruction, i) => (
                    <Text key={i} style={styles.recipeItem}>{i + 1}. {instruction}</Text>
                  ))}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Treatment Steps */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Step-by-Step Treatment</Text>
          </View>
          
          {/* Progress Bar */}
          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {progress}% Complete
            </Text>
          </View>

          {/* Steps */}
          {treatmentData.treatmentSteps.map((step, stepIndex) => (
            <View key={stepIndex} style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{stepIndex + 1}</Text>
              </View>
              
              <View style={styles.stepContent}>
                {/* Main Task Checkbox */}
                <Pressable
                  style={styles.mainTaskHeader}
                  onPress={() => toggleMainTask(stepIndex)}
                >
                  <Ionicons
                    name={checkedMainTasks[stepIndex] ? "checkbox" : "square-outline"}
                    size={24}
                    color="#5D4E37"
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.stepTitle} numberOfLines={0}>{step.title}</Text>
                    <Text style={styles.stepDescription} numberOfLines={0}>{step.description}</Text>
                  </View>
                </Pressable>
                
                {/* Subtasks */}
                <View style={styles.subtasksContainer}>
                  {step.steps.map((substep, substepIndex) => {
                    const taskKey = `step-${stepIndex}-${substepIndex}`;
                    return (
                      <Pressable
                        key={substepIndex}
                        style={styles.taskItem}
                        onPress={() => toggleTask(taskKey)}
                      >
                        <Ionicons
                          name={checkedTasks[taskKey] ? "checkbox" : "square-outline"}
                          size={20}
                          color="#5D4E37"
                          style={{ marginTop: 2 }}
                        />
                        <Text style={styles.taskText}>{substep}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Done Button */}
        <TouchableOpacity
          style={styles.doneButton}
          onPress={handleDone}
          activeOpacity={0.7}
        >
          <Text style={styles.doneButtonText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Saving Modal */}
      <Modal
        visible={isSaving}
        transparent
        animationType="fade"
      >
        <View style={styles.savingOverlay}>
          <View style={styles.savingModal}>
            <ActivityIndicator size="large" color="#5D4E37" />
            <Text style={styles.savingText}>Saving changes...</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
