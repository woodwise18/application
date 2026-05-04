import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { TreatmentData } from './openai.service';

const TREATMENT_DATA_KEY = 'treatment_data';
const FURNITURE_IMAGE_KEY = 'furniture_image';
const SCAN_HISTORY_KEY = 'scan_history';
const MAHOGANY_CLASSIFICATION_KEY = 'mahogany_classification';
const DEFECT_ANALYSIS_KEY = 'defect_analysis';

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
   * Compresses to under 600KB to stay well within Firestore 1MB document limit
   * Uses aggressive compression with multiple passes if needed
   */
  static async compressImage(imageBase64: string): Promise<string> {
    try {
      console.log('🔄 Starting image compression...');
      
      // Remove data URI prefix if present
      const base64Data = imageBase64.includes(',') 
        ? imageBase64.split(',')[1] 
        : imageBase64;

      // Calculate original size
      const originalSize = (base64Data.length * 3) / 4;
      console.log(`📊 Original image size: ${Math.round(originalSize / 1024)}KB`);

      // If already small enough, return as is
      if (originalSize < 600000) {
        console.log('✅ Image already small enough, no compression needed');
        return imageBase64;
      }

      // Write to temp file
      const tempPath = `${FileSystem.cacheDirectory}temp_compress.jpg`;
      await FileSystem.writeAsStringAsync(tempPath, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Start with very aggressive compression settings
      let width = 1024; // Start even smaller
      let quality = 0.5; // Lower quality
      let compressed;
      let compressedBase64;
      let compressedSize;
      let attempts = 0;
      const maxAttempts = 6;
      const targetSize = 600000; // 600KB target (safer margin)

      do {
        attempts++;
        console.log(`🔄 Compression attempt ${attempts}: width=${width}, quality=${quality.toFixed(2)}`);

        // Compress using expo-image-manipulator
        compressed = await manipulateAsync(
          tempPath,
          [{ resize: { width } }],
          { compress: quality, format: SaveFormat.JPEG }
        );

        // Read compressed image as base64
        compressedBase64 = await FileSystem.readAsStringAsync(compressed.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Calculate size
        compressedSize = (compressedBase64.length * 3) / 4;
        console.log(`📊 Compressed size: ${Math.round(compressedSize / 1024)}KB`);

        // Clean up compressed temp file
        await FileSystem.deleteAsync(compressed.uri, { idempotent: true });

        // If still too large, reduce dimensions and quality more aggressively
        if (compressedSize > targetSize && attempts < maxAttempts) {
          width = Math.floor(width * 0.7); // Reduce by 30%
          quality = Math.max(0.2, quality - 0.1); // Reduce quality, minimum 0.2
        } else {
          break;
        }
      } while (compressedSize > targetSize && attempts < maxAttempts);

      // Clean up original temp file
      await FileSystem.deleteAsync(tempPath, { idempotent: true });

      // If still too large after all attempts, return empty string
      if (compressedSize > targetSize) {
        console.error(`❌ Image still ${Math.round(compressedSize / 1024)}KB after ${attempts} attempts - TOO LARGE`);
        return '';
      }

      console.log(`✅ Image compressed successfully to ${Math.round(compressedSize / 1024)}KB in ${attempts} attempts`);

      // Return with data URI prefix
      return `data:image/jpeg;base64,${compressedBase64}`;
    } catch (error) {
      console.error('❌ Error compressing image:', error);
      // If compression fails completely, return empty string to avoid Firestore error
      console.warn('⚠️ Compression failed, returning empty string to prevent Firestore error');
      return '';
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

  // Save mahogany classification
  static async saveMahoganyClassification(data: any): Promise<void> {
    try {
      const jsonData = JSON.stringify(data);
      console.log('💾 Saving mahogany classification:', jsonData);
      await SecureStore.setItemAsync(MAHOGANY_CLASSIFICATION_KEY, jsonData);
      console.log('✅ Mahogany classification saved successfully');
    } catch (error) {
      console.error('❌ Error saving mahogany classification:', error);
      throw error;
    }
  }

  // Get mahogany classification
  static async getMahoganyClassification(): Promise<any | null> {
    try {
      console.log('📖 Reading mahogany classification...');
      const data = await SecureStore.getItemAsync(MAHOGANY_CLASSIFICATION_KEY);
      if (data) {
        console.log('✅ Mahogany classification found:', data);
        return JSON.parse(data);
      } else {
        console.log('⚠️ No mahogany classification found');
        return null;
      }
    } catch (error) {
      console.error('❌ Error getting mahogany classification:', error);
      return null;
    }
  }

  // Save defect analysis
  static async saveDefectAnalysis(data: any): Promise<void> {
    try {
      const jsonData = JSON.stringify(data);
      console.log('💾 Saving defect analysis:', jsonData);
      await SecureStore.setItemAsync(DEFECT_ANALYSIS_KEY, jsonData);
      console.log('✅ Defect analysis saved successfully');
    } catch (error) {
      console.error('❌ Error saving defect analysis:', error);
      throw error;
    }
  }

  // Get defect analysis
  static async getDefectAnalysis(): Promise<any | null> {
    try {
      console.log('📖 Reading defect analysis...');
      const data = await SecureStore.getItemAsync(DEFECT_ANALYSIS_KEY);
      if (data) {
        console.log('✅ Defect analysis found:', data);
        return JSON.parse(data);
      } else {
        console.log('⚠️ No defect analysis found');
        return null;
      }
    } catch (error) {
      console.error('❌ Error getting defect analysis:', error);
      return null;
    }
  }
}
