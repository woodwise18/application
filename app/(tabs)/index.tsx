import { styles } from '@/styles/home.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View, Alert, Modal, TextInput, TouchableWithoutFeedback } from 'react-native';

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

  const loadTreatments = async () => {
    try {
      setLoading(true);
      
      // Try to load from Firebase
      try {
        const { auth, db } = await import('@/lib/firebase');
        const { collection, query, where, orderBy, getDocs, limit } = await import('firebase/firestore');
        const { onAuthStateChanged } = await import('firebase/auth');
        
        onAuthStateChanged(auth, async (user: any) => {
          if (user) {
            setCurrentUserId(user.uid);
            if (user.displayName) {
              const firstName = user.displayName.split(' ')[0];
              setUserName(firstName);
            }
            
            try {
              const treatmentsRef = collection(db, 'treatments');
              const q = query(
                treatmentsRef,
                where('userId', '==', user.uid),
                orderBy('date', 'desc'),
                limit(5)
              );
              
              const querySnapshot = await getDocs(q);
              
              const loadedTreatments: SavedTreatment[] = [];
              querySnapshot.forEach((doc: any) => {
                loadedTreatments.push(doc.data() as SavedTreatment);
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
      const { db } = await import('@/lib/firebase');
      const { doc, updateDoc } = await import('firebase/firestore');
      
      const treatmentDoc = doc(db, 'treatments', renameTargetId);
      await updateDoc(treatmentDoc, {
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
      const { db } = await import('@/lib/firebase');
      const { doc, deleteDoc } = await import('firebase/firestore');
      
      const treatmentDoc = doc(db, 'treatments', deleteTargetId);
      await deleteDoc(treatmentDoc);

      // Update local state
      const updatedTreatments = treatments.filter((t) => t.id !== deleteTargetId);
      setTreatments(updatedTreatments);
      setShowDeleteModal(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting treatment:', error);
      Alert.alert('Error', 'Failed to delete treatment');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    return `${dateStr} at ${timeStr}`;
  };

  const getFurnitureIcon = (type: string) => {
    return type.toLowerCase() === 'chair' ? 'easel-outline' : 'grid-outline';
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Logo */}
      <View style={styles.header}>
        <Text style={styles.logoText}>WOOD</Text>
        <Text style={styles.logoSubtext}>Wise</Text>
      </View>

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
            treatments.map((treatment) => (
              <View key={treatment.id} style={styles.scanCard}>
                {/* Treatment Image */}
                <Pressable onPress={() => handleViewTreatment(treatment)}>
                  {treatment.image ? (
                    <Image 
                      source={{ uri: treatment.image }} 
                      style={styles.scanImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.iconContainer}>
                      <Ionicons 
                        name={getFurnitureIcon(treatment.furnitureType)} 
                        size={48} 
                        color="#5D4E37" 
                      />
                    </View>
                  )}
                </Pressable>

                {/* Menu Actions */}
                <View style={styles.cardActions}>
                  <Pressable 
                    style={styles.menuButton}
                    onPress={() => setActiveMenu(activeMenu === treatment.id ? null : treatment.id)}
                  >
                    <Ionicons name="ellipsis-vertical" size={20} color="#2C2C2C" />
                  </Pressable>

                  {activeMenu === treatment.id && (
                    <View style={styles.menuDropdown}>
                      <Pressable 
                        style={styles.menuItem}
                        onPress={() => handleViewTreatment(treatment)}
                      >
                        <Ionicons name="eye-outline" size={18} color="#5D4E37" />
                        <Text style={styles.menuItemText}>View</Text>
                      </Pressable>
                      
                      <Pressable 
                        style={styles.menuItem}
                        onPress={() => handleRename(treatment)}
                      >
                        <Ionicons name="create-outline" size={18} color="#5D4E37" />
                        <Text style={styles.menuItemText}>Rename</Text>
                      </Pressable>
                      
                      <Pressable 
                        style={styles.menuItem}
                        onPress={() => handleDelete(treatment.id)}
                      >
                        <Ionicons name="trash-outline" size={18} color="#DC3545" />
                        <Text style={[styles.menuItemText, styles.menuItemDanger]}>Delete</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
                
                {/* Treatment Content */}
                <Pressable 
                  style={styles.scanInfo}
                  onPress={() => handleViewTreatment(treatment)}
                >
                  <Text style={styles.scanTitle} numberOfLines={1}>
                    {treatment.title}
                  </Text>
                  
                  <Text style={styles.scanDate}>
                    {formatDate(treatment.date)}
                  </Text>
                  
                  <Text style={styles.scanDescription} numberOfLines={2}>
                    {treatment.description}
                  </Text>
                  
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[styles.progressFill, { width: `${treatment.progress}%` }]} 
                      />
                    </View>
                    <Text style={styles.progressText}>{treatment.progress}% Complete</Text>
                  </View>
                </Pressable>
              </View>
            ))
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
