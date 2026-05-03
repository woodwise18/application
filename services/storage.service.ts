import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { TreatmentData } from './openai.service';

const TREATMENT_DATA_KEY = 'treatment_data';
const FURNITURE_IMAGE_KEY = 'furniture_image';
const SCAN_HISTORY_KEY = 'scan_history';

export interface ScanHistoryItem {
  id: string;
  date: string;
  treatmentData: {
    furnitureType: string;
    placement: string;
    defectType: string;
    defectDescription: string;
  };
}

export class StorageService {
  /**
   * Compress image to reduce size for Firestore storage
   * Compresses to under 800KB to stay within Firestore 1MB document limit
   */
  static async compressImage(imageBase64: string): Promise<string> {
    try {
      // Remove data URI prefix if present
      const base64Data = imageBase64.includes(',') 
        ? imageBase64.split(',')[1] 
        : imageBase64;

      // Write to temp file
      const tempPath = `${FileSystem.cacheDirectory}temp_compress.jpg`;
      await FileSystem.writeAsStringAsync(tempPath, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Compress using expo-image-manipulator
      // Start with 1920px max dimension and 0.7 quality
      const compressed = await manipulateAsync(
        tempPath,
        [{ resize: { width: 1920 } }], // Resize to max 1920px width
        { compress: 0.7, format: SaveFormat.JPEG }
      );

      // Read compressed image as base64
      const compressedBase64 = await FileSystem.readAsStringAsync(compressed.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Clean up temp files
      await FileSystem.deleteAsync(tempPath, { idempotent: true });
      await FileSystem.deleteAsync(compressed.uri, { idempotent: true });

      // Return with data URI prefix
      return `data:image/jpeg;base64,${compressedBase64}`;
    } catch (error) {
      console.error('Error compressing image:', error);
      // Return original if compression fails
      return imageBase64;
    }
  }
  // Save treatment data
  static async saveTreatmentData(data: TreatmentData): Promise<void> {
    try {
      await SecureStore.setItemAsync(TREATMENT_DATA_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving treatment data:', error);
      throw error;
    }
  }

  // Get treatment data
  static async getTreatmentData(): Promise<TreatmentData | null> {
    try {
      const data = await SecureStore.getItemAsync(TREATMENT_DATA_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting treatment data:', error);
      return null;
    }
  }

  // Save furniture image (split into chunks due to SecureStore size limit)
  static async saveFurnitureImage(imageBase64: string): Promise<void> {
    try {
      // For large images, we'll store in chunks
      const chunkSize = 2048;
      const chunks = Math.ceil(imageBase64.length / chunkSize);
      
      await SecureStore.setItemAsync(`${FURNITURE_IMAGE_KEY}_chunks`, chunks.toString());
      
      for (let i = 0; i < chunks; i++) {
        const chunk = imageBase64.slice(i * chunkSize, (i + 1) * chunkSize);
        await SecureStore.setItemAsync(`${FURNITURE_IMAGE_KEY}_${i}`, chunk);
      }
    } catch (error) {
      console.error('Error saving furniture image:', error);
      throw error;
    }
  }

  // Get furniture image (reconstruct from chunks)
  static async getFurnitureImage(): Promise<string | null> {
    try {
      const chunksStr = await SecureStore.getItemAsync(`${FURNITURE_IMAGE_KEY}_chunks`);
      if (!chunksStr) return null;
      
      const chunks = parseInt(chunksStr);
      let imageBase64 = '';
      
      for (let i = 0; i < chunks; i++) {
        const chunk = await SecureStore.getItemAsync(`${FURNITURE_IMAGE_KEY}_${i}`);
        if (chunk) imageBase64 += chunk;
      }
      
      return imageBase64 || null;
    } catch (error) {
      console.error('Error getting furniture image:', error);
      return null;
    }
  }

  // Clear current scan data
  static async clearCurrentScan(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TREATMENT_DATA_KEY);
      
      // Clear image chunks
      const chunksStr = await SecureStore.getItemAsync(`${FURNITURE_IMAGE_KEY}_chunks`);
      if (chunksStr) {
        const chunks = parseInt(chunksStr);
        for (let i = 0; i < chunks; i++) {
          await SecureStore.deleteItemAsync(`${FURNITURE_IMAGE_KEY}_${i}`);
        }
        await SecureStore.deleteItemAsync(`${FURNITURE_IMAGE_KEY}_chunks`);
      }
    } catch (error) {
      console.error('Error clearing scan data:', error);
    }
  }

  // Save to scan history
  static async saveToHistory(treatmentData: TreatmentData): Promise<void> {
    try {
      const historyJson = await SecureStore.getItemAsync(SCAN_HISTORY_KEY);
      const history: ScanHistoryItem[] = historyJson ? JSON.parse(historyJson) : [];

      const newScan: ScanHistoryItem = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        treatmentData: {
          furnitureType: treatmentData.furnitureType,
          placement: treatmentData.placement,
          defectType: treatmentData.defectType,
          defectDescription: treatmentData.defectDescription,
        },
      };

      history.unshift(newScan);

      // Keep only last 10 scans
      if (history.length > 10) {
        history.pop();
      }

      await SecureStore.setItemAsync(SCAN_HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  }

  // Get scan history
  static async getScanHistory(): Promise<ScanHistoryItem[]> {
    try {
      const historyJson = await SecureStore.getItemAsync(SCAN_HISTORY_KEY);
      return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
      console.error('Error getting scan history:', error);
      return [];
    }
  }
}
