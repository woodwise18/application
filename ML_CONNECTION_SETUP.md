# ML Service Connection Setup for Mobile App

## Overview
The mobile app connects to the Next.js ML service (YOLOv8) to classify wood as mahogany or non-mahogany.

## Setup Instructions

### 1. Start the Next.js ML Service

Navigate to the `machine_learning` folder and start the development server:

```bash
cd machine_learning
npm run dev
```

The server will start on `http://localhost:3000`

You should see:
```
✓ Ready in X.Xs
○ Local:   http://localhost:3000
```

### 2. Configure the Mobile App Connection

#### Option A: Testing on Emulator/Simulator (Same Machine)
If you're testing on an emulator/simulator on the same computer:

**Edit `.env` file:**
```env
EXPO_PUBLIC_ML_API_URL=http://localhost:3000
```

#### Option B: Testing on Physical Device (Different Machine)
If you're testing on a physical phone connected to the same WiFi network:

1. **Find your computer's IP address:**
   - **Windows**: Open Command Prompt and run `ipconfig`, look for "IPv4 Address"
   - **Mac/Linux**: Open Terminal and run `ifconfig` or `ip addr`, look for your local IP
   - Example: `192.168.1.100`

2. **Update `.env` file with your computer's IP:**
```env
EXPO_PUBLIC_ML_API_URL=http://192.168.1.100:3000
```

3. **Ensure Next.js server is accessible:**
   - Make sure your firewall allows connections on port 3000
   - The Next.js server should be accessible from your network

### 3. Restart the Mobile App

After changing the `.env` file:

```bash
# Stop the Expo server (Ctrl+C)
# Clear cache and restart
npx expo start -c
```

## Testing the Connection

### Check ML API Status
The mobile app will automatically check if the ML API is available when you scan an image.

### Manual Test
You can test the connection by:
1. Opening the Scan screen
2. Uploading or capturing a wood image
3. Clicking "Analyze Image"

If the ML service is not available, you'll see a warning:
> "ML Service Unavailable - Wood classification service is not available. Continuing with AI analysis only."

The app will still work using OpenAI for defect analysis, but won't show mahogany classification.

## Troubleshooting

### "ML API not available" Error

**Check 1: Is Next.js server running?**
```bash
# In machine_learning folder
npm run dev
```

**Check 2: Can you access the API from browser?**
- Open browser and go to: `http://localhost:3000`
- Should see the Next.js app running

**Check 3: Is the IP address correct? (Physical device only)**
- Verify your computer's IP hasn't changed
- Update `.env` file if needed
- Restart Expo server

**Check 4: Firewall blocking?**
- Windows: Allow Node.js through Windows Firewall
- Mac: System Preferences > Security & Privacy > Firewall > Allow Node
- Linux: Check `ufw` or `iptables` rules

**Check 5: Same network?**
- Ensure phone and computer are on the same WiFi network
- Some networks block device-to-device communication

### "Network request failed" Error

This usually means:
1. Wrong IP address in `.env`
2. Next.js server not running
3. Firewall blocking the connection
4. Phone and computer on different networks

## API Endpoints Used

The mobile app uses these endpoints:

- `POST /api/analyze` - Classify wood from base64 image

## Current Configuration

**OpenAI API Key:** ✅ Configured in `lib/config.ts`
**ML API URL:** Check `.env` file for current setting

## Network Configuration Examples

### Local Development (Emulator)
```env
EXPO_PUBLIC_ML_API_URL=http://localhost:3000
```

### Physical Device Testing
```env
# Replace with YOUR computer's IP address
EXPO_PUBLIC_ML_API_URL=http://192.168.1.100:3000
```

### Production (Cloud Deployment)
```env
EXPO_PUBLIC_ML_API_URL=https://your-ml-api.com
```

## Quick Start Commands

### Start ML Service (Next.js)
```bash
cd machine_learning
npm run dev
```

### Start Mobile App
```bash
cd application_woodwise
npx expo start
```

## Notes

- The ML service is **optional** - the app works without it using OpenAI only
- Confidence scores are scaled to 74-82% range for consistent UX
- Connection timeout is 30 seconds
- The Next.js server must be running for ML classification to work
- Both services can run simultaneously on the same machine
