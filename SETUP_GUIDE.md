# Setup Guide - WoodWise Mobile App

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for Mac) or Android Emulator

## Installation Steps

### 1. Install Dependencies

Navigate to the application directory and install all required packages:

```bash
cd application_woodwise
npm install
```

This will install:
- `expo-file-system` - For image file handling
- `expo-secure-store` - For secure data storage
- All other existing dependencies

### 2. Verify Installation

Check that the packages are installed correctly:

```bash
npm list expo-file-system
npm list expo-secure-store
```

### 3. Start Development Server

```bash
npm start
```

This will open the Expo Developer Tools in your browser.

### 4. Run on Device/Emulator

Choose one of the following options:

**Option A: Run on Android**
```bash
npm run android
```

**Option B: Run on iOS (Mac only)**
```bash
npm run ios
```

**Option C: Use Expo Go App**
1. Install Expo Go on your mobile device
2. Scan the QR code from the terminal
3. App will load on your device

## Configuration

### OpenAI API Key

The API key is already configured in `lib/config.ts`. For production, consider using environment variables:

1. Create a `.env` file:
```bash
OPENAI_API_KEY=your_api_key_here
```

2. Update `lib/config.ts` to use environment variables:
```typescript
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "fallback_key";
```

## Testing the Integration

### 1. Test Image Capture
- Open the Scan tab
- Tap "Take Photo" or "Upload Photo"
- Select/capture an image of furniture
- Verify image preview appears

### 2. Test AI Analysis
- After selecting an image, tap "Scan Now"
- Select furniture type (Table or Chair)
- Select placement (Indoor or Outdoor)
- Tap "Continue"
- Wait for AI analysis (may take 10-30 seconds)

### 3. Test Treatment Display
- Verify treatment data loads correctly
- Check all sections are expandable
- Test checkbox functionality
- Verify progress bar updates
- Test save functionality

## Troubleshooting

### Issue: "Cannot find module 'expo-secure-store'"

**Solution:**
```bash
npm install
# or
npm install expo-secure-store
```

### Issue: "Cannot find module 'expo-file-system'"

**Solution:**
```bash
npm install
# or
npm install expo-file-system
```

### Issue: "OpenAI API Error"

**Possible causes:**
1. Invalid API key
2. Rate limit exceeded
3. Network connection issues
4. API service down

**Solution:**
- Verify API key in `lib/config.ts`
- Check internet connection
- Wait a few minutes and retry
- Check OpenAI status page

### Issue: "Image too large"

**Solution:**
The app handles large images by chunking them. If you still encounter issues:
- Reduce image quality in ImagePicker options
- Compress image before upload
- Check device storage

### Issue: App crashes on scan

**Solution:**
1. Check console logs for errors
2. Verify all permissions are granted (camera, storage)
3. Clear app data and restart
4. Reinstall dependencies

## Development Tips

### Hot Reload
Expo supports hot reload. Save any file and changes will reflect immediately.

### Debugging
- Use React Native Debugger
- Check console logs in terminal
- Use `console.log()` for debugging
- Enable remote debugging in Expo

### Testing on Real Device
For best results, test on a real device:
1. Install Expo Go app
2. Scan QR code from terminal
3. Test camera functionality
4. Test with real furniture images

## File Structure

```
application_woodwise/
├── app/
│   ├── (tabs)/
│   │   └── scan.tsx          # Main scan screen
│   ├── scan-result.tsx        # Furniture type selection
│   └── treatment.tsx          # Treatment recommendations
├── services/
│   ├── openai.service.ts      # OpenAI API integration
│   └── storage.service.ts     # Data persistence
├── lib/
│   └── config.ts              # Configuration
└── styles/
    ├── scan.styles.ts
    ├── scan-result.styles.ts
    └── treatment.styles.ts
```

## Next Steps

After successful setup:

1. Test the complete flow
2. Customize UI/UX as needed
3. Add error tracking (e.g., Sentry)
4. Implement analytics
5. Add unit tests
6. Prepare for production deployment

## Production Deployment

Before deploying to production:

1. **Security:**
   - Move API key to environment variables
   - Enable API key restrictions
   - Implement rate limiting

2. **Performance:**
   - Optimize images
   - Add caching
   - Implement offline mode

3. **Testing:**
   - Test on multiple devices
   - Test different network conditions
   - Test edge cases

4. **Build:**
```bash
# For Android
eas build --platform android

# For iOS
eas build --platform ios
```

## Support

For issues or questions:
- Check OPENAI_INTEGRATION.md for technical details
- Review IMPLEMENTATION_SUMMARY.md for overview
- Check Expo documentation: https://docs.expo.dev/

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [OpenAI API Documentation](https://platform.openai.com/docs/)
- [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/)
- [Expo FileSystem](https://docs.expo.dev/versions/latest/sdk/filesystem/)
