import { styles } from '@/styles/home.styles';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';

// Import Firebase properly (COMPAT API)
import { auth, db } from '@/lib/firebase';

interface SavedTreatment {
  id: string;
  title: string;
  description: string;
  image: string;
  progress: number;
  furnitureType: string;
  placement: string;
  defectType: string;
  date: string;
  treatmentData: any;
  checkedSteps: any;
  checkedMaterials: any;
  saved?: boolean;
}

export default function HomeScreen() {
  const [userName, setUserName] = useState<string>('User');
  const [treatments, setTreatments] = useState<SavedTreatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameTargetId, setRenameTargetId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    loadTreatments();
  }, []);

  // Reload treatments when screen comes into focus (to catch renames and saves)
  useFocusEffect(
    useCallback(() => {
      loadTreatments();
    }, [])
  );

  const loadTreatments = async () => {
    try {
      setLoading(true);
      
      // Load from Firebase using COMPAT API
      try {
        auth.onAuthStateChanged(async (user: any) => {
          if (user) {
            setCurrentUserId(user.uid);
            if (user.displayName) {
              const firstName = user.displayName.split(' ')[0];
              setUserName(firstName);
            }
            
            try {
              const querySnapshot = await db.collection('treatments')
                .where('userId', '==', user.uid)
                .orderBy('date', 'desc')
                .get();
              
              const loadedTreatments: SavedTreatment[] = [];
              querySnapshot.forEach((doc: any) => {
                const data = doc.data();
                // Only show treatments that are NOT hidden from Recent Scans
                if (!data.hiddenFromRecent) {
                  loadedTreatments.push(data as SavedTreatment);
                }
              });
              
              setTreatments(loadedTreatments);
            } catch (error) {
              console.log('Error loading treatments from Firebase:', error);
              setTreatments([]);
            }
          } else {
            setCurrentUserId(null);
            setTreatments([]);
          }
          setLoading(false);
        });
      } catch (error) {
        console.log('Firebase not available, showing empty state:', error);
        setTreatments([]);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error in loadTreatments:', error);
      setTreatments([]);
      setLoading(false);
    }
  };

  const handleViewTreatment = (treatment: SavedTreatment) => {
    setActiveMenu(null);
    // Store treatment data to view it
    router.push({
      pathname: '/treatment',
      params: { treatmentId: treatment.id }
    });
  };

  const handleRename = (treatment: SavedTreatment) => {
    setRenameTargetId(treatment.id);
    setRenameValue(treatment.title);
    setShowRenameModal(true);
    setActiveMenu(null);
  };

  const confirmRename = async () => {
    if (!renameValue.trim() || !currentUserId || !renameTargetId) {
      setShowRenameModal(false);
      return;
    }

    try {
      await db.collection('treatments').doc(renameTargetId).update({
        title: renameValue
      });

      // Update local state
      const updatedTreatments = treatments.map((t) =>
        t.id === renameTargetId ? { ...t, title: renameValue } : t
      );
      setTreatments(updatedTreatments);
      setShowRenameModal(false);
      setRenameTargetId(null);
      setRenameValue('');
    } catch (error) {
      console.error('Error renaming treatment:', error);
      Alert.alert('Error', 'Failed to rename treatment');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteModal(true);
    setActiveMenu(null);
  };

  const confirmDelete = async () => {
    if (!currentUserId || !deleteTargetId) return;
    
    try {
      // Find the treatment to check if it's saved
      const treatment = treatments.find(t => t.id === deleteTargetId);
      
      if (treatment && treatment.saved) {
        // If saved, mark as hidden from Recent Scans but keep in Firestore
        await db.collection('treatments').doc(deleteTargetId).update({
          hiddenFromRecent: true
        });
        
        // Update local state - remove from list
        const updatedTreatments = treatments.filter((t) => t.id !== deleteTargetId);
        setTreatments(updatedTreatments);
        
        setShowDeleteModal(false);
        setDeleteTargetId(null);
        
        Alert.alert(
          'Removed from Recent Scans',
          'This treatment is still saved in your Saved Recommendations and Maintenance Schedule.',
          [{ text: 'OK' }]
        );
      } else {
        // If not saved, delete completely from Firestore
        await db.collection('treatments').doc(deleteTargetId).delete();
        
        // Update local state - remove from list
        const updatedTreatments = treatments.filter((t) => t.id !== deleteTargetId);
        setTreatments(updatedTreatments);
        
        setShowDeleteModal(false);
        setDeleteTargetId(null);
      }
    } catch (error) {
      console.error('Error deleting treatment:', error);
      Alert.alert('Error', 'Failed to delete treatment');
      setShowDeleteModal(false);
      setDeleteTargetId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getFurnitureIcon = (type: string) => {
    return type.toLowerCase() === 'chair' ? 'easel-outline' : 'grid-outline';
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>Welcome back, {userName}!</Text>
          <Text style={styles.welcomeSubtitle}>Ready to check your furniture's condition?</Text>
        </View>

        {/* Recent Scans Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Scans</Text>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#5D4E37" />
              <Text style={styles.loadingText}>Loading scans...</Text>
            </View>
          ) : treatments.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="camera-outline" size={48} color="#CCCCCC" />
              </View>
              <Text style={styles.emptyTitle}>No scans yet</Text>
              <Text style={styles.emptyText}>
                Start scanning your furniture to track its condition
              </Text>
              <Pressable 
                style={styles.scanButton}
                onPress={() => router.push('/scan')}
              >
                <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
                <Text style={styles.scanButtonText}>Scan Now</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {treatments.map((treatment) => (
                <View key={treatment.id} style={styles.gridCard}>
                  {/* Image */}
                  <Pressable onPress={() => handleViewTreatment(treatment)}>
                    {treatment.image ? (
                      <Image 
                        source={{ uri: treatment.image }} 
                        style={styles.gridImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.gridIconContainer}>
                        <Ionicons 
                          name={getFurnitureIcon(treatment.furnitureType)} 
                          size={32} 
                          color="#5D4E37" 
                        />
                      </View>
                    )}
                  </Pressable>

                  {/* Menu Actions */}
                  <View style={styles.gridCardActions}>
                    <Pressable 
                      style={styles.gridMenuButton}
                      onPress={() => setActiveMenu(activeMenu === treatment.id ? null : treatment.id)}
                    >
                      <Ionicons name="ellipsis-vertical" size={18} color="#2C2C2C" />
                    </Pressable>

                    {activeMenu === treatment.id && (
                      <View style={styles.gridMenuDropdown}>
                        <Pressable 
                          style={styles.menuItem}
                          onPress={() => handleViewTreatment(treatment)}
                        >
                          <Ionicons name="eye-outline" size={16} color="#5D4E37" />
                          <Text style={styles.menuItemText}>View</Text>
                        </Pressable>
                        
                        <Pressable 
                          style={styles.menuItem}
                          onPress={() => handleRename(treatment)}
                        >
                          <Ionicons name="create-outline" size={16} color="#5D4E37" />
                          <Text style={styles.menuItemText}>Rename</Text>
                        </Pressable>
                        
                        <Pressable 
                          style={styles.menuItem}
                          onPress={() => handleDelete(treatment.id)}
                        >
                          <Ionicons name="trash-outline" size={16} color="#DC3545" />
                          <Text style={[styles.menuItemText, styles.menuItemDanger]}>Delete</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                  
                  {/* Treatment Content */}
                  <Pressable 
                    style={styles.gridInfo}
                    onPress={() => handleViewTreatment(treatment)}
                  >
                    <Text style={styles.gridTitle} numberOfLines={2}>
                      {treatment.title}
                    </Text>
                    
                    <View style={styles.gridBadge}>
                      <Text style={styles.gridBadgeText}>{treatment.defectType}</Text>
                    </View>
                    
                    <Text style={styles.gridDate}>
                      {formatDate(treatment.date)}
                    </Text>
                    
                    <View style={styles.gridProgressContainer}>
                      <View style={styles.gridProgressBar}>
                        <View 
                          style={[styles.gridProgressFill, { width: `${treatment.progress}%` }]} 
                        />
                      </View>
                      <Text style={styles.gridProgressText}>{treatment.progress}%</Text>
                    </View>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowDeleteModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Delete Treatment Plan</Text>
                <Text style={styles.modalMessage}>
                  Are you sure you want to delete this treatment plan? This action cannot be undone.
                </Text>
                <View style={styles.modalButtons}>
                  <Pressable 
                    style={[styles.modalButton, styles.modalButtonCancel]}
                    onPress={() => {
                      setShowDeleteModal(false);
                      setDeleteTargetId(null);
                    }}
                  >
                    <Text style={[styles.modalButtonText, styles.modalButtonTextCancel]}>Cancel</Text>
                  </Pressable>
                  <Pressable 
                    style={[styles.modalButton, styles.modalButtonConfirm]}
                    onPress={confirmDelete}
                  >
                    <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Rename Modal */}
      <Modal
        visible={showRenameModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRenameModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowRenameModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Rename Treatment</Text>
                <TextInput
                  style={styles.renameInput}
                  value={renameValue}
                  onChangeText={setRenameValue}
                  placeholder="Enter new name"
                  autoFocus
                />
                <View style={styles.modalButtons}>
                  <Pressable 
                    style={[styles.modalButton, styles.modalButtonCancel]}
                    onPress={() => {
                      setShowRenameModal(false);
                      setRenameTargetId(null);
                      setRenameValue('');
                    }}
                  >
                    <Text style={[styles.modalButtonText, styles.modalButtonTextCancel]}>Cancel</Text>
                  </Pressable>
                  <Pressable 
                    style={[styles.modalButton, styles.modalButtonConfirm]}
                    onPress={confirmRename}
                  >
                    <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>Save</Text>
                  </Pressable>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}
