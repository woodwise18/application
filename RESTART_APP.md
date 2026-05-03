# How to Restart the App After API Key Change

## The Problem
When you update the OpenAI API key in `lib/config.ts`, the app needs to be completely restarted to pick up the new key. Simply refreshing won't work because the JavaScript bundle is cached.

## Solution: Clear Cache and Restart

### Step 1: Stop the Expo Server
Press `Ctrl+C` in the terminal where Expo is running

### Step 2: Clear All Caches
Run this command:
```bash
npx expo start -c
```

The `-c` flag clears:
- Metro bundler cache
- Expo cache
- JavaScript bundle cache

### Step 3: Reload the App
- **iOS Simulator**: Press `Cmd+R`
- **Android Emulator**: Press `R` twice quickly
- **Physical Device**: Shake the device and tap "Reload"

## Verify the New API Key is Working

After restarting, try scanning an image. You should see:
- ✅ No "Incorrect API key" errors
- ✅ Successful image analysis
- ✅ Treatment recommendations generated

## Current API Key Configuration

**Location**: `application_woodwise/lib/config.ts`

**Current Key**: 
```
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
```

## Alternative: Use Environment Variable (Recommended)

Instead of hardcoding the API key, you can use the `.env` file:

### 1. Update `lib/config.ts`:
```typescript
// OpenAI Configuration
export const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || "your-fallback-key";
```

### 2. The `.env` file already has it:
```env
EXPO_PUBLIC_OPENAI_API_KEY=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
```

### 3. Restart with cache clear:
```bash
npx expo start -c
```

## Troubleshooting

### Still Getting "Incorrect API Key" Error?

**Check 1: Verify the key in config.ts**
```bash
cat application_woodwise/lib/config.ts
```
Make sure it shows the new key starting with `sk-proj-4YlYdHQhuRRxiGlDpk7c...`

**Check 2: Clear Metro bundler cache manually**
```bash
# Delete cache folders
rm -rf node_modules/.cache
rm -rf .expo
npx expo start -c
```

**Check 3: Verify the key is valid**
Test the key with curl:
```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer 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"
```

If this returns an error, the key itself is invalid.

**Check 4: Restart your device/emulator**
Sometimes the app needs a complete restart:
- Close the Expo Go app completely
- Reopen it
- Scan the QR code again

## Quick Command Reference

```bash
# Stop Expo (Ctrl+C), then:

# Clear cache and restart
npx expo start -c

# Or clear everything manually
rm -rf node_modules/.cache
rm -rf .expo
npx expo start -c

# Reload app on device
# iOS: Cmd+R
# Android: R R (press R twice)
# Physical: Shake device > Reload
```

## Success Indicators

After properly restarting, you should see in the console:
```
✅ Defect analysis complete
✅ Treatment plan generated successfully
```

And in the app:
- Analysis completes without errors
- Treatment recommendations are displayed
- No "Incorrect API key" alerts
