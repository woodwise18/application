# OpenAI Integration - Mobile App

This document describes the OpenAI integration implemented in the WoodWise mobile application to match the website functionality.

## Overview

The mobile app now uses the same OpenAI GPT-4o Vision API as the website to analyze furniture images and generate treatment recommendations. Both systems are synchronized and use the same API key and prompt structure.

## Architecture

### Services

1. **OpenAI Service** (`services/openai.service.ts`)
   - Handles communication with OpenAI API
   - Analyzes furniture images using GPT-4o Vision model
   - Parses and validates JSON responses
   - Returns structured treatment data

2. **Storage Service** (`services/storage.service.ts`)
   - Manages local data persistence using Expo SecureStore
   - Stores treatment data and furniture images securely
   - Handles large images by splitting into chunks
   - Maintains scan history (last 10 scans)
   - Provides data retrieval methods

### Configuration

**Config File** (`lib/config.ts`)
- Contains OpenAI API key (synchronized with website)
- API configuration settings

## User Flow

1. **Scan Screen** (`app/(tabs)/scan.tsx`)
   - User takes photo or uploads from gallery
   - Image is converted to base64
   - Image is saved to SecureStore (in chunks for large images)
   - Navigates to scan-result screen

2. **Scan Result Screen** (`app/scan-result.tsx`)
   - User selects furniture type (Table/Chair)
   - User selects placement (Indoor/Outdoor)
   - Displays analyzing modal
   - Calls OpenAI API with image and selections
   - Saves treatment data to storage
   - Navigates to treatment screen

3. **Treatment Screen** (`app/treatment.tsx`)
   - Loads treatment data from storage
   - Displays dynamic content from API:
     - Defect type and description
     - Materials needed
     - DIY solution recipes
     - Step-by-step treatment guide
   - Tracks user progress with checkboxes
   - Allows saving to recommendations

## Data Structure

```typescript
interface TreatmentData {
  furnitureType: string;        // "Table" or "Chair"
  placement: string;            // "Indoor" or "Outdoor"
  defectType: string;           // e.g., "Crack Detected"
  defectDescription: string;    // Brief description
  materialsNeeded: Material[];  // List of required materials
  diyRecipes: Recipe[];         // DIY solution recipes
  treatmentSteps: TreatmentStep[]; // Treatment phases
}
```

## API Integration

### OpenAI Request
- **Model**: gpt-4o (Vision)
- **Max Tokens**: 2000
- **Temperature**: 0.7
- **System Prompt**: Expert in mahogany wood furniture care
- **User Prompt**: Includes furniture type, placement, and image

### Response Handling
- Extracts JSON from response content
- Validates structure
- Handles errors gracefully
- Provides user-friendly error messages

## Dependencies Added

```json
{
  "expo-file-system": "~18.0.11",
  "expo-secure-store": "~14.0.0"
}
```

Note: Using Expo SecureStore instead of AsyncStorage for better security and native Expo compatibility.

## Installation

1. Install dependencies:
```bash
cd application_woodwise
npm install
```

2. Run the app:
```bash
npm start
```

## Synchronization with Website

Both systems use:
- Same OpenAI API key
- Same GPT-4o model
- Same prompt structure
- Same data structure
- Same treatment recommendation logic

This ensures consistent results across web and mobile platforms.

## Error Handling

- Network errors: Retry option provided
- API errors: User-friendly messages
- Missing data: Redirects to scan screen
- Storage errors: Graceful fallbacks

## Future Enhancements

- Offline mode with cached recommendations
- Multiple language support
- Image quality validation
- Treatment history with images
- Push notifications for maintenance reminders
