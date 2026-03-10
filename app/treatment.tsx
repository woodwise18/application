import { styles } from '@/styles/treatment.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { StorageService } from '@/services/storage.service';
import { TreatmentData } from '@/services/openai.service';

export default function TreatmentScreen() {
  const [treatmentData, setTreatmentData] = useState<TreatmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
  const [checkedTasks, setCheckedTasks] = useState<{ [key: string]: boolean }>({});
  const [maintenanceReminder, setMaintenanceReminder] = useState(false);

  useEffect(() => {
    loadTreatmentData();
  }, []);

  const loadTreatmentData = async () => {
    try {
      const data = await StorageService.getTreatmentData();
      if (data) {
        setTreatmentData(data);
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

  const handleSave = async () => {
    Alert.alert('Success', 'Treatment plan saved to your recommendations!');
    router.push('/(tabs)');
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

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Fixed Back Button */}
      <View style={styles.headerContainer}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.headerIcon}>
            <Ionicons name="alert-circle-outline" size={20} color="#333333" />
          </View>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              {treatmentData.placement} {treatmentData.furnitureType} - {treatmentData.defectType}
            </Text>
            <Text style={styles.headerSubtitle}>
              {treatmentData.defectDescription}
            </Text>
          </View>
        </View>

        {/* Materials Needed */}
        <Pressable style={styles.section} onPress={() => toggleSection('materials')}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Materials Needed</Text>
            <Ionicons 
              name={expandedSections.materials ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#333333" 
            />
          </View>
          {expandedSections.materials && (
            <View style={styles.sectionContent}>
              {treatmentData.materialsNeeded.map((material, index) => (
                <Text key={index} style={styles.bulletPoint}>
                  • {material.name}{material.quantity ? ` (${material.quantity})` : ''}
                </Text>
              ))}
            </View>
          )}
        </Pressable>

        {/* DIY Solution Recipes */}
        {treatmentData.diyRecipes.length > 0 && (
          <Pressable style={styles.section} onPress={() => toggleSection('diy')}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>DIY Solution Recipes</Text>
              <Ionicons 
                name={expandedSections.diy ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#333333" 
              />
            </View>
            {expandedSections.diy && (
              <View style={styles.nestedSections}>
                {treatmentData.diyRecipes.map((recipe, recipeIndex) => (
                  <Pressable 
                    key={recipeIndex} 
                    style={styles.nestedSection} 
                    onPress={() => toggleSection(`recipe-${recipeIndex}`)}
                  >
                    <View style={styles.sectionHeader}>
                      <Text style={styles.nestedSectionTitle}>{recipe.name}</Text>
                      <Ionicons 
                        name={expandedSections[`recipe-${recipeIndex}`] ? "chevron-up" : "chevron-down"} 
                        size={18} 
                        color="#333333" 
                      />
                    </View>
                    {expandedSections[`recipe-${recipeIndex}`] && (
                      <View style={styles.sectionContent}>
                        <Text style={styles.subheading}>Ingredients:</Text>
                        {recipe.ingredients.map((ingredient, i) => (
                          <Text key={i} style={styles.bulletPoint}>• {ingredient}</Text>
                        ))}
                        
                        <Text style={styles.subheading}>Instructions:</Text>
                        {recipe.instructions.map((instruction, i) => (
                          <Text key={i} style={styles.bulletPoint}>{i + 1}. {instruction}</Text>
                        ))}
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            )}
          </Pressable>
        )}

        {/* Treatment Guide */}
        <Pressable style={styles.section} onPress={() => toggleSection('treatmentGuide')}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Treatment Guide</Text>
            <Ionicons 
              name={expandedSections.treatmentGuide ? "chevron-up" : "chevron-down"} 
              size={20} 
              color="#333333" 
            />
          </View>
          {expandedSections.treatmentGuide && (
            <View style={styles.nestedSections}>
              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <Text style={styles.progressLabel}>Progress:</Text>
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarBackground}>
                    <View 
                      style={[
                        styles.progressBarFill, 
                        { width: totalTasks > 0 ? `${(completedTasks / totalTasks) * 100}%` : '0%' }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>{completedTasks}/{totalTasks}</Text>
                </View>
              </View>

              {/* Treatment Steps */}
              {treatmentData.treatmentSteps.map((step, stepIndex) => (
                <Pressable 
                  key={stepIndex} 
                  style={styles.nestedSection} 
                  onPress={() => toggleSection(`step-${stepIndex}`)}
                >
                  <View style={styles.sectionHeader}>
                    <Text style={styles.nestedSectionTitle}>{step.title}</Text>
                    <Ionicons 
                      name={expandedSections[`step-${stepIndex}`] ? "chevron-up" : "chevron-down"} 
                      size={18} 
                      color="#333333" 
                    />
                  </View>
                  {expandedSections[`step-${stepIndex}`] && (
                    <View style={styles.sectionContent}>
                      <Text style={styles.stepDescription}>{step.description}</Text>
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
                              color="#666666" 
                            />
                            <Text style={styles.taskLabel}>{substep}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </Pressable>

        {/* Maintenance Reminder Checkbox */}
        <Pressable 
          style={styles.checkboxContainer}
          onPress={() => setMaintenanceReminder(!maintenanceReminder)}
        >
          <Ionicons 
            name={maintenanceReminder ? "checkbox" : "square-outline"} 
            size={24} 
            color="#666666" 
          />
          <Text style={styles.checkboxText}>Get Maintenance Reminders?</Text>
        </Pressable>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleSave}
            activeOpacity={0.7}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.doneButton} 
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
