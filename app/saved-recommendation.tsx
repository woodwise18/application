import { styles } from '@/styles/saved-recommendation.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, RefreshControl, ScrollView, Text, TouchableWithoutFeedback, View } from 'react-native';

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
}

export default function SavedRecommendationScreen() {
  const [savedTreatments, setSavedTreatments] = useState<SavedTreatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user: any) => {
      if (user) {
        setCurrentUserId(user.uid);
        loadSavedTreatments(user.uid);
      } else {
        setCurrentUserId(null);
        setSavedTreatments([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadSavedTreatments = async (userId: string) => {
    try {
      setLoading(true);
      
      const querySnapshot = await db.collection('treatments')
        .where('userId', '==', userId)
        .where('saved', '==', true)
        .orderBy('date', 'desc')
        .get();
      
      const treatments: SavedTreatment[] = [];
      querySnapshot.forEach((doc: any) => {
        treatments.push(doc.data() as SavedTreatment);
      });
      
      setSavedTreatments(treatments);
    } catch (error) {
      console.error('Error loading saved treatments:', error);
      setSavedTreatments([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    if (!currentUserId) return;
    setRefreshing(true);
    await loadSavedTreatments(currentUserId);
    setRefreshing(false);
  };

  const handleViewTreatment = (treatment: SavedTreatment) => {
    router.push({
      pathname: '/treatment',
      params: { treatmentId: treatment.id }
    });
  };

  const handleRemove = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteModal(true);
  };

  const confirmRemove = async () => {
    if (!currentUserId || !deleteTargetId) return;
    
    try {
      setShowDeleteModal(false);
      
      // Mark as not saved instead of deleting
      await db.collection('treatments').doc(deleteTargetId).update({
        saved: false
      });

      // Update local state
      const updatedTreatments = savedTreatments.filter((t) => t.id !== deleteTargetId);
      setSavedTreatments(updatedTreatments);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error removing from saved:', error);
      Alert.alert('Error', 'Failed to remove treatment');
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

  const getProgressColor = (progress: number) => {
    if (progress >= 75) return styles.progressHigh;
    if (progress >= 50) return styles.progressMedium;
    return styles.progressLow;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#2C2C2C" />
          </Pressable>
          <Text style={styles.title}>Saved Recommendations</Text>
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5D4E37" />
          <Text style={styles.loadingText}>Loading saved treatments...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2C2C2C" />
        </Pressable>
        <Text style={styles.title}>Saved Recommendations</Text>
      </View>

      {/* Subtitle */}
      <Text style={styles.subtitle}>Your bookmarked wood care recommendations</Text>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#5D4E37"
            colors={['#5D4E37']}
          />
        }
      >
        {savedTreatments.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="bookmark-outline" size={64} color="#CCCCCC" />
            </View>
            <Text style={styles.emptyTitle}>No saved recommendations</Text>
            <Text style={styles.emptyText}>
              Recommendations you save will appear here
            </Text>
          </View>
        ) : (
          savedTreatments.map((treatment) => (
            <View key={treatment.id} style={styles.treatmentCard}>
              {/* Image Section */}
              <Pressable onPress={() => handleViewTreatment(treatment)}>
                {treatment.image ? (
                  <Image 
                    source={{ uri: treatment.image }} 
                    style={styles.treatmentImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Ionicons name="image-outline" size={48} color="#CCCCCC" />
                  </View>
                )}
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{treatment.defectType}</Text>
                </View>
              </Pressable>

              {/* Content Section */}
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <Text style={styles.treatmentTitle} numberOfLines={1}>
                    {treatment.title}
                  </Text>
                  <Text style={styles.savedDate}>
                    {formatDate(treatment.date)}
                  </Text>
                </View>

                <Text style={styles.treatmentDescription} numberOfLines={2}>
                  {treatment.placement} {treatment.furnitureType} - {treatment.description}
                </Text>

                {/* Progress Section */}
                <View style={styles.progressSection}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        getProgressColor(treatment.progress)
                      ]}
                    >
                      <View style={{ width: `${treatment.progress}%` }} />
                    </View>
                  </View>
                  <Text style={styles.progressText}>{treatment.progress}% Complete</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.cardFooter}>
                  <Pressable 
                    style={styles.removeButton}
                    onPress={() => handleRemove(treatment.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#DC3545" />
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </Pressable>

                  <Pressable 
                    style={styles.viewButton}
                    onPress={() => handleViewTreatment(treatment)}
                  >
                    <Ionicons name="eye-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.viewButtonText}>View Details</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        )}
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
                <Text style={styles.modalTitle}>Remove Treatment</Text>
                <Text style={styles.modalMessage}>
                  Are you sure you want to remove this saved treatment? You can save it again later.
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
                    onPress={confirmRemove}
                  >
                    <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>Remove</Text>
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
