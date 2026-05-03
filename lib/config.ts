// OpenAI Configuration
// Uses environment variable if available, otherwise falls back to hardcoded key
export const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || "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";

// API Configuration
export const API_CONFIG = {
  timeout: 30000, // 30 seconds
  maxRetries: 3,
};
