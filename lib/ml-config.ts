// ML API Configuration Helper
// This helps diagnose connection issues

export const ML_CONFIG = {
  // Try these URLs in order based on your setup
  ANDROID_EMULATOR: 'http://10.0.2.2:5000',
  IOS_SIMULATOR: 'http://localhost:5000',
  NETWORK_IP: 'http://192.168.1.8:5000',
  
  // Current active URL (set via .env)
  ACTIVE_URL: process.env.EXPO_PUBLIC_ML_API_URL || 'http://192.168.1.8:5000',
};

// Test function to check ML API connectivity
export async function testMLConnection(): Promise<{success: boolean; message: string}> {
  const url = ML_CONFIG.ACTIVE_URL;
  
  try {
    console.log('Testing ML API connection to:', url);
    
    const response = await fetch(`${url}/health`, {
      method: 'GET',
    });
    
    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        message: `Connected! Model loaded: ${data.model_loaded}`
      };
    } else {
      return {
        success: false,
        message: `Server responded with status: ${response.status}`
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Connection failed: ${error.message}`
    };
  }
}
