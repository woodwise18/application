// OpenAI Configuration
// Uses environment variable if available, otherwise falls back to hardcoded key
export const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || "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";

// API Configuration
export const API_CONFIG = {
  timeout: 30000, // 30 seconds
  maxRetries: 3,
};
