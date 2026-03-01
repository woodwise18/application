import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function TreatmentScreen() {
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({
    materials: false,
    diy: false,
    vinegarWater: false,
    antiMold: false,
    treatmentGuide: false,
    preparation: false,
    initial: false,
    deep: false,
    protection: false,
    drying: false,
  });

  const [checkedTasks, setCheckedTasks] = useState<{ [key: string]: boolean }>({
    clearArea: false,
    safetyCheck: false,
    dryBrush: false,
    applySolution: false,
    scrubThoroughly: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const toggleTask = (task: string) => {
    setCheckedTasks(prev => ({
      ...prev,
      [task]: !prev[task]
    }));
  };

  const totalTasks = Object.keys(checkedTasks).length;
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
            <Text style={styles.headerTitle}>Indoor Chair - Crack Detected</Text>
            <Text style={styles.headerSubtitle}>
              Moderate crack was found on your Indoor chair. Follow these steps to treat and protect your wood.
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
              <Text style={styles.bulletPoint}>• Epoxy: Finish-curing Hardener</Text>
              <Text style={styles.bulletPoint}>• Microfiber Cloths (2-4)</Text>
              <Text style={styles.bulletPoint}>• Soft Bristle Brush</Text>
              <Text style={styles.bulletPoint}>• White Vinegar (1 cup)</Text>
              <Text style={styles.bulletPoint}>• Warm Water</Text>
              <Text style={styles.bulletPoint}>• Sandpaper (120-grit)</Text>
              <Text style={styles.bulletPoint}>• Tea Tree Oil (optional)</Text>
              <Text style={styles.bulletPoint}>• Rubber Gloves</Text>
            </View>
          )}
        </Pressable>

        {/* DIY Solution Recipes - Parent Section */}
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
              {/* Vinegar-Water Mold Cleaner - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('vinegarWater')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Vinegar-Water Mold Cleaner</Text>
                  <Ionicons 
                    name={expandedSections.vinegarWater ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
                {expandedSections.vinegarWater && (
                  <View style={styles.sectionContent}>
                    <Text style={styles.subheading}>Ingredients:</Text>
                    <Text style={styles.bulletPoint}>• 1 cup white vinegar</Text>
                    <Text style={styles.bulletPoint}>• 1 cup warm water</Text>
                    <Text style={styles.bulletPoint}>• Spray bottle</Text>
                    
                    <Text style={styles.subheading}>Instructions:</Text>
                    <Text style={styles.bulletPoint}>1. Pour vinegar and water into spray bottle</Text>
                    <Text style={styles.bulletPoint}>2. Shake well for 10 seconds</Text>
                    <Text style={styles.bulletPoint}>3. Label bottle "Mold Cleaner - Outdoor"</Text>
                    <Text style={styles.bulletPoint}>4. Use within 2 weeks for best results</Text>
                  </View>
                )}
              </Pressable>

              {/* Anti-Mold Spray - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('antiMold')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Anti-Mold Spray</Text>
                  <Ionicons 
                    name={expandedSections.antiMold ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
                {expandedSections.antiMold && (
                  <View style={styles.sectionContent}>
                    <Text style={styles.subheading}>Ingredients:</Text>
                    <Text style={styles.bulletPoint}>• 1 cup white vinegar</Text>
                    <Text style={styles.bulletPoint}>• 1 cup water</Text>
                    <Text style={styles.bulletPoint}>• 15 drops tea tree oil (anti-fungal)</Text>
                    <Text style={styles.bulletPoint}>• 10 drops lemon essential oil (optional)</Text>
                    
                    <Text style={styles.subheading}>Instructions:</Text>
                    <Text style={styles.bulletPoint}>1. Combine all ingredients in spray bottle</Text>
                    <Text style={styles.bulletPoint}>2. Shake vigorously for 15 seconds</Text>
                    <Text style={styles.bulletPoint}>3. Test on small hidden area first</Text>
                    <Text style={styles.bulletPoint}>4. Shelf life: 3 weeks in cool, dark place</Text>
                  </View>
                )}
              </Pressable>
            </View>
          )}
        </Pressable>

        {/* Treatment Guide - Parent Section */}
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
                        { width: `${(completedTasks / totalTasks) * 100}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>{completedTasks}/{totalTasks}</Text>
                </View>
              </View>

              {/* Preparation - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('preparation')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Preparation</Text>
                  <Ionicons 
                    name={expandedSections.preparation ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
                {expandedSections.preparation && (
                  <View style={styles.sectionContent}>
                    <Pressable style={styles.taskItem} onPress={() => toggleTask('clearArea')}>
                      <Ionicons 
                        name={checkedTasks.clearArea ? "checkbox" : "square-outline"} 
                        size={20} 
                        color="#666666" 
                      />
                      <Text style={styles.taskLabel}>Clear the area</Text>
                    </Pressable>
                    <Text style={styles.bulletPoint}>• Move table to well-ventilated outdoor space</Text>
                    <Text style={styles.bulletPoint}>• Remove any items from the table surface</Text>
                    <Text style={styles.bulletPoint}>• Lay down tarp underneath to catch debris</Text>
                    
                    <Pressable style={styles.taskItem} onPress={() => toggleTask('safetyCheck')}>
                      <Ionicons 
                        name={checkedTasks.safetyCheck ? "checkbox" : "square-outline"} 
                        size={20} 
                        color="#666666" 
                      />
                      <Text style={styles.taskLabel}>Safety check</Text>
                    </Pressable>
                    <Text style={styles.bulletPoint}>• Put on rubber gloves</Text>
                    <Text style={styles.bulletPoint}>• Ensure good airflow around table</Text>
                    <Text style={styles.bulletPoint}>• Keep pets and children away during treatment</Text>
                  </View>
                )}
              </Pressable>

              {/* Initial Cleaning - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('initial')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Initial Cleaning</Text>
                  <Ionicons 
                    name={expandedSections.initial ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
                {expandedSections.initial && (
                  <View style={styles.sectionContent}>
                    <Pressable style={styles.taskItem} onPress={() => toggleTask('dryBrush')}>
                      <Ionicons 
                        name={checkedTasks.dryBrush ? "checkbox" : "square-outline"} 
                        size={20} 
                        color="#666666" 
                      />
                      <Text style={styles.taskLabel}>Dry brush mold</Text>
                    </Pressable>
                    <Text style={styles.bulletPoint}>• Use soft-bristle brush to remove loose mold</Text>
                    <Text style={styles.bulletPoint}>• Brush in direction of wood grain</Text>
                    <Text style={styles.bulletPoint}>• Dispose of debris in sealed bag</Text>
                  </View>
                )}
              </Pressable>

              {/* Deep Cleaning - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('deep')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Deep Cleaning</Text>
                  <Ionicons 
                    name={expandedSections.deep ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
                {expandedSections.deep && (
                  <View style={styles.sectionContent}>
                    <Pressable style={styles.taskItem} onPress={() => toggleTask('applySolution')}>
                      <Ionicons 
                        name={checkedTasks.applySolution ? "checkbox" : "square-outline"} 
                        size={20} 
                        color="#666666" 
                      />
                      <Text style={styles.taskLabel}>Apply cleaning solution</Text>
                    </Pressable>
                    <Text style={styles.bulletPoint}>• Spray vinegar-water solution generously on affected areas</Text>
                    <Text style={styles.bulletPoint}>• Let sit for 5 minutes to penetrate mold</Text>
                    <Text style={styles.bulletPoint}>• Don't oversaturate (no dripping)</Text>
                    
                    <Pressable style={styles.taskItem} onPress={() => toggleTask('scrubThoroughly')}>
                      <Ionicons 
                        name={checkedTasks.scrubThoroughly ? "checkbox" : "square-outline"} 
                        size={20} 
                        color="#666666" 
                      />
                      <Text style={styles.taskLabel}>Scrub thoroughly</Text>
                    </Pressable>
                    <Text style={styles.bulletPoint}>• Use soft brush in circular motions</Text>
                    <Text style={styles.bulletPoint}>• Pay extra attention to table seams and edges</Text>
                    <Text style={styles.bulletPoint}>• Reapply solution to stubborn spots</Text>
                  </View>
                )}
              </Pressable>

              {/* Drying - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('drying')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Drying</Text>
                  <Ionicons 
                    name={expandedSections.drying ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
              </Pressable>

              {/* Protection & Prevention - Nested */}
              <Pressable style={styles.nestedSection} onPress={() => toggleSection('protection')}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.nestedSectionTitle}>Protection & Prevention</Text>
                  <Ionicons 
                    name={expandedSections.protection ? "chevron-up" : "chevron-down"} 
                    size={18} 
                    color="#333333" 
                  />
                </View>
              </Pressable>
            </View>
          )}
        </Pressable>

        {/* Checkbox */}
        <Pressable style={styles.checkboxContainer}>
          <Ionicons name="square-outline" size={24} color="#666666" />
          <Text style={styles.checkboxText}>Get Maintenance Reminders?</Text>
        </Pressable>

        {/* Save Button */}
        <Pressable style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 10,
    backgroundColor: '#FAF9F6',
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  scrollContent: {
    paddingTop: 110,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  headerCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 12,
  },
  headerIcon: {
    width: 24,
    height: 24,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  nestedSections: {
    marginTop: 12,
    gap: 8,
  },
  nestedSection: {
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  nestedSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarBackground: {
    flex: 1,
    height: 24,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#D0D0D0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#333333',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
    minWidth: 40,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 8,
  },
  taskLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
  },
  sectionContent: {
    marginTop: 12,
    gap: 8,
  },
  subheading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333333',
    marginTop: 8,
    marginBottom: 4,
  },
  bulletPoint: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 18,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  checkboxText: {
    fontSize: 14,
    color: '#333333',
  },
  saveButton: {
    backgroundColor: '#6B5744',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
