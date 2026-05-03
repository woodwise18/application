import { auth, db } from '@/lib/firebase';
import { TreatmentData } from './openai.service';

export interface SavedTreatment {
  id: string;
  userId: string;
  title: string;
  description: string;
  image: string;
  progress: number;
  furnitureType: string;
  placement: string;
  defectType: string;
  date: string;
  treatmentData: TreatmentData;
  checkedSteps: any;
  checkedMaterials: any;
}

export class TreatmentService {
  /**
   * Load a specific treatment by ID
   */
  static async loadTreatment(treatmentId: string): Promise<SavedTreatment | null> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const doc = await db.collection('treatments').doc(treatmentId).get();
      
      if (!doc.exists) {
        return null;
      }

      const treatment = doc.data() as SavedTreatment;
      
      // Verify ownership
      if (treatment.userId !== userId) {
        throw new Error('Unauthorized access to treatment');
      }

      return treatment;
    } catch (error) {
      console.error('Error loading treatment:', error);
      throw error;
    }
  }

  /**
   * Load all treatments for the current user
   */
  static async loadUserTreatments(limit: number = 10): Promise<SavedTreatment[]> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        return [];
      }

      const querySnapshot = await db
        .collection('treatments')
        .where('userId', '==', userId)
        .orderBy('date', 'desc')
        .limit(limit)
        .get();

      const treatments: SavedTreatment[] = [];
      querySnapshot.forEach((doc: any) => {
        treatments.push(doc.data() as SavedTreatment);
      });

      return treatments;
    } catch (error) {
      console.error('Error loading user treatments:', error);
      return [];
    }
  }

  /**
   * Save or update a treatment
   */
  static async saveTreatment(treatment: SavedTreatment): Promise<void> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      // Ensure userId matches
      treatment.userId = userId;

      await db.collection('treatments').doc(treatment.id).set(treatment, { merge: true });
    } catch (error) {
      console.error('Error saving treatment:', error);
      throw error;
    }
  }

  /**
   * Delete a treatment
   */
  static async deleteTreatment(treatmentId: string): Promise<void> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      // Verify ownership before deleting
      const treatment = await this.loadTreatment(treatmentId);
      if (!treatment) {
        throw new Error('Treatment not found');
      }

      await db.collection('treatments').doc(treatmentId).delete();
    } catch (error) {
      console.error('Error deleting treatment:', error);
      throw error;
    }
  }

  /**
   * Update treatment title
   */
  static async updateTreatmentTitle(treatmentId: string, newTitle: string): Promise<void> {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        throw new Error('User not authenticated');
      }

      // Verify ownership
      const treatment = await this.loadTreatment(treatmentId);
      if (!treatment) {
        throw new Error('Treatment not found');
      }

      await db.collection('treatments').doc(treatmentId).update({
        title: newTitle,
      });
    } catch (error) {
      console.error('Error updating treatment title:', error);
      throw error;
    }
  }

  /**
   * Calculate progress based on checked steps
   */
  static calculateProgress(
    treatmentData: TreatmentData,
    checkedSteps: { [key: string]: boolean }
  ): number {
    const totalSteps = treatmentData.treatmentSteps.reduce(
      (sum, step) => sum + step.steps.length,
      0
    );
    const completedSteps = Object.values(checkedSteps).filter(Boolean).length;
    return totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  }
}
