# Quick Start Guide

## Get Running in 3 Steps

### Step 1: Install Dependencies
```bash
cd application_woodwise
npm install
```

### Step 2: Start the App
```bash
npm start
```

### Step 3: Open on Device
- Scan QR code with Expo Go app, OR
- Press `a` for Android emulator, OR
- Press `i` for iOS simulator

## Test the Integration

1. **Scan Tab** → Take/Upload photo
2. **Select** → Furniture type & placement
3. **Wait** → AI analyzes (10-30 seconds)
4. **View** → Treatment recommendations

## That's It! 🎉

The mobile app now uses the same OpenAI integration as the website.

## Need Help?

- 📖 Full setup: `SETUP_GUIDE.md`
- 🔧 Technical details: `OPENAI_INTEGRATION.md`
- 📋 Implementation: `IMPLEMENTATION_SUMMARY.md`

## Common Commands

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Clear cache and restart
npm start --clear
```

## What Changed?

✅ Added OpenAI GPT-4o Vision API integration
✅ Dynamic treatment recommendations
✅ Secure data storage with Expo SecureStore
✅ Synchronized with website functionality
✅ Real-time furniture defect analysis

## Files Added

- `services/openai.service.ts` - AI integration
- `services/storage.service.ts` - Data persistence
- `lib/config.ts` - Configuration

## Files Updated

- `app/(tabs)/scan.tsx` - Image handling
- `app/scan-result.tsx` - AI analysis
- `app/treatment.tsx` - Dynamic display
- `package.json` - New dependencies

## Dependencies Added

- `expo-file-system` - Image file handling
- `expo-secure-store` - Secure storage

---

**Ready to go!** Just run `npm install` and `npm start` 🚀
