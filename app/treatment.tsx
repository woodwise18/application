import { TreatmentData } from '@/services/openai.service';
import { StorageService } from '@/services/storage.service';
import { styles } from '@/styles/treatment.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';

// Lazy load Firebase to prevent route registration issues
let auth: any = null;
let db: any = null;
let doc: any = null;
let setDoc: any = null;

try {
  const firebase = require('@/lib/firebase');
  const firestore = require('firebase/firestore');
  auth = firebase.auth;
  db = firebase.db;
  doc = firestore.doc;
  setDoc = firestore.setDoc;
} catch (error) {
  console.log('Firebase not available in treatment screen:', error);
}

export default function TreatmentScreen() {
  const [treatmentData, setTreatmentData] = useState<TreatmentData | null>(null);
  const [furnitureImage, setFurnitureImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
  const [checkedTasks, setCheckedTasks] = useState<{ [key: string]: boolean }>({});
  const [checkedMaterials, setCheckedMaterials] = useState<{ [key: number]: boolean }>({});
  const [treatmentId, setTreatmentId] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadTreatmentData();
  }, []);

  // Auto-save to Firebase whenever checkboxes change
  useEffect(() => {
    if (!treatmentData || !treatmentId || loading || !auth || !db) return;
    
    const autoSave = async () => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId) return;

        const completedSteps = Object.values(checkedTasks).filter(Boolean).length;
        const totalSteps = treatmentData.treatmentSteps.reduce(
          (sum, step) => sum + step.steps.length,
          0
        );
        const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

        const treatmentEntry = {
          id: treatmentId,
          userId: userId,
          title: `${treatmentData.furnitureType} Treatment Plan`,
          description: treatmentData.defectDescription,
          image: furnitureImage || '',
          progress: progress,
          furnitureType: treatmentData.furnitureType,
          placement: treatmentData.placement,
          defectType: treatmentData.defectType,
          date: new Date().toISOString(),
          treatmentData: treatmentData,
          checkedSteps: checkedTasks,
          checkedMaterials: checkedMaterials,
        };

        const treatmentDoc = doc(db, 'treatments', treatmentId);
        await setDoc(treatmentDoc, treatmentEntry, { merge: true });
      } catch (error) {
        console.error('Error auto-saving treatment:', error);
      }
    };

    const timeoutId = setTimeout(autoSave, 500);
    return () => clearTimeout(timeoutId);
  }, [checkedTasks, checkedMaterials, treatmentData, treatmentId, furnitureImage, loading]);

  const loadTreatmentData = async () => {
    try {
      const data = await StorageService.getTreatmentData();
      const image = await StorageService.getFurnitureImage();
      
      if (data) {
        setTreatmentData(data);
        setFurnitureImage(image);
        
        // Generate or retrieve treatment ID
        const id = `treatment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setTreatmentId(id);
      } else {
        Alert.alert('Error', 'No treatment data found. Please scan again.');
        router.back();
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

  const toggleMaterial = (index: number) => {
    setCheckedMaterials(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleSave = async () => {
    try {
      if (!treatmentData || !treatmentId) return;
      
      if (!auth || !db) {
        Alert.alert('Info', 'Treatment saved locally. Firebase not available.');
        return;
      }
      
      const userId = auth.currentUser?.uid;
      if (!userId) {
        Alert.alert('Error', 'Please sign in to save treatments.');
        return;
      }

      const completedSteps = Object.values(checkedTasks).filter(Boolean).length;
      const totalSteps = treatmentData.treatmentSteps.reduce(
        (sum, step) => sum + step.steps.length,
        0
      );
      const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

      const treatmentEntry = {
        id: treatmentId,
        userId: userId,
        title: `${treatmentData.furnitureType} Treatment Plan`,
        description: treatmentData.defectDescription,
        image: furnitureImage || '',
        progress: progress,
        furnitureType: treatmentData.furnitureType,
        placement: treatmentData.placement,
        defectType: treatmentData.defectType,
        date: new Date().toISOString(),
        treatmentData: treatmentData,
        checkedSteps: checkedTasks,
        checkedMaterials: checkedMaterials,
      };

      const treatmentDoc = doc(db, 'treatments', treatmentId);
      await setDoc(treatmentDoc, treatmentEntry, { merge: true });
      
      Alert.alert('Success', 'Treatment plan saved!');
    } catch (error) {
      console.error('Error saving treatment:', error);
      Alert.alert('Error', 'Failed to save treatment plan.');
    }
  };

  const handleDone = async () => {
    setIsSaving(true);
    
    try {
      if (!auth || !db || !treatmentData || !treatmentId) {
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

      const treatmentEntry = {
        id: treatmentId,
        userId: userId,
        title: `${treatmentData.furnitureType} Treatment Plan`,
        description: treatmentData.defectDescription,
        image: furnitureImage || '',
        progress: progress,
        furnitureType: treatmentData.furnitureType,
        placement: treatmentData.placement,
        defectType: treatmentData.defectType,
        date: new Date().toISOString(),
        treatmentData: treatmentData,
        checkedSteps: checkedTasks,
        checkedMaterials: checkedMaterials,
      };

      const treatmentDoc = doc(db, 'treatments', treatmentId);
      await setDoc(treatmentDoc, treatmentEntry, { merge: true });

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
      
      {/* Header with Back and Save */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        
        <Text style={styles.headerTitle}>
          {treatmentData.furnitureType} Treatment Plan
        </Text>
        
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="bookmark-outline" size={24} color="#FFFFFF" />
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
              {completedTasks} of {totalTasks} steps completed
            </Text>
          </View>

          {/* Steps */}
          {treatmentData.treatmentSteps.map((step, stepIndex) => (
            <View key={stepIndex} style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{stepIndex + 1}</Text>
              </View>
              
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle} numberOfLines={0}>{step.title}</Text>
                <Text style={styles.stepDescription} numberOfLines={0}>{step.description}</Text>
                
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
