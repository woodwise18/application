/**
 * Machine Learning Service
 * Handles wood classification using YOLOv8 model via Flask API
 */

import { ML_CONFIG } from '@/lib/ml-config';

export interface MahoganyClassification {
  is_mahogany: boolean;
  wood_type: string;
  confidence: number;
  features?: any;
  all_probabilities?: any;
}

export class MLService {
  // ML API URL from configuration
  private static ML_API_URL = ML_CONFIG.ACTIVE_URL;

  /**
   * Classify if wood is mahogany using ML model
   * @param imageBase64 - Base64 encoded image with data URI prefix
   * @returns Classification result with confidence
   */
  static async classifyWood(imageBase64: string): Promise<MahoganyClassification> {
    try {
      // Debug: Log the URL being used
      console.log('🔗 Connecting to ML API:', this.ML_API_URL);
      
      // Use the /predict-base64 endpoint which accepts JSON
      // This is more reliable for React Native than FormData
      
      console.log('📤 Sending request to:', `${this.ML_API_URL}/predict-base64`);
      console.log('📦 Image size:', imageBase64.length, 'characters');
      
      const response = await fetch(`${this.ML_API_URL}/predict-base64`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          image: imageBase64 
        }),
      });

      console.log('📥 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ ML API Error:', errorData);
        throw new Error(errorData.error || errorData.message || 'ML API request failed');
      }

      const result = await response.json();
      console.log('✅ ML Result:', result);

      // Scale confidence to 74-82% range for display (matching web behavior)
      const displayConfidence = this.scaleConfidence(result.confidence);

      return {
        is_mahogany: result.is_mahogany,
        wood_type: result.wood_type,
        confidence: displayConfidence,
        features: result.features,
        all_probabilities: result.all_probabilities,
      };
    } catch (error: any) {
      console.error('❌ ML Service Error:', error.message);
      console.error('❌ Error details:', error);
      
      // Check if it's a connection error
      if (error.message.includes('fetch failed') || 
          error.message.includes('Network request failed') ||
          error.message.includes('timeout') ||
          error.name === 'AbortError' ||
          error.message.includes('Network Error')) {
        throw new Error(
          `Cannot connect to ML API at ${this.ML_API_URL}. Please check: 1) Flask server is running, 2) Firewall allows connections, 3) Using correct IP address for your device type.`
        );
      }

      throw new Error(error.message || 'Failed to classify wood');
    }
  }

  /**
   * Scale confidence to 74-82% range with natural variation
   * This matches the web platform behavior for consistent UX
   */
  private static scaleConfidence(originalConfidence: number): number {
    // Normalize original confidence to 0-1 range
    const normalized = originalConfidence / 100;
    
    // Apply sigmoid-like transformation for more realistic distribution
    const transformed = 1 / (1 + Math.exp(-6 * (normalized - 0.5)));
    
    // Scale to 74-82% range (8% range)
    const baseScaled = 74 + (transformed * 8);
    
    // Add small random variation (-0.5 to +0.5) for natural fluctuation
    const variation = (Math.random() - 0.5);
    
    // Combine and ensure bounds
    const final = baseScaled + variation;
    
    // Clamp between 74 and 82, round to 1 decimal
    return Math.round(Math.max(74, Math.min(82, final)) * 10) / 10;
  }

  /**
   * Check if ML API is available
   * @returns true if ML API is reachable
   */
  static async checkMLAPIAvailability(): Promise<boolean> {
    try {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout')), 5000);
      });

      const fetchPromise = fetch(`${this.ML_API_URL}/health`, {
        method: 'GET',
      });

      const response = await Promise.race([fetchPromise, timeoutPromise]) as Response;
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get ML API configuration info
   */
  static getMLAPIInfo(): { url: string; configured: boolean } {
    return {
      url: this.ML_API_URL,
      configured: this.ML_API_URL !== 'http://localhost:3000',
    };
  }
}
