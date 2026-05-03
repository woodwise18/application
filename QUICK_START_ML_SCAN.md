# Quick Start: ML-Powered Scan Feature

## 🚀 Get Started in 5 Minutes

### Prerequisites

- ✅ Node.js installed
- ✅ Python 3.8+ installed
- ✅ Expo CLI installed
- ✅ OpenAI API key
- ✅ Mobile device or emulator

### Step 1: Start ML Server (2 minutes)

```bash
# Navigate to ML directory
cd machine_learning/app/api/wood-classifier

# Install dependencies (first time only)
pip install -r requirements.txt

# Start server
python app.py
```

**Expected Output:**
```
 * Running on http://127.0.0.1:5000
 * Model loaded successfully
```

### Step 2: Configure Mobile App (1 minute)

```bash
# Navigate to mobile app
cd application_woodwise

# Create/edit .env file
echo "EXPO_PUBLIC_ML_API_URL=http://localhost:5000" > .env
echo "EXPO_PUBLIC_OPENAI_API_KEY=your-api-key-here" >> .env
```

**For Physical Device:**
Replace `localhost` with your computer's local IP:
```bash
# Find your IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# Use in .env
EXPO_PUBLIC_ML_API_URL=http://192.168.1.100:5000
```

### Step 3: Start Mobile App (2 minutes)

```bash
# Install dependencies (first time only)
npm install

# Start Expo
npm start

# Scan QR code with Expo Go app
# Or press 'a' for Android, 'i' for iOS
```

### Step 4: Test the Feature

1. **Open the app** → Tap "Scan" tab
2. **Upload a photo** → Tap "Upload Photo"
3. **Select mahogany furniture image**
4. **Tap "Analyze Image"**
5. **Wait 10-15 seconds**
6. **View results:**
   - ✅ Mahogany classification
   - 📊 Confidence bar (74-82%)
   - 🔍 Defect analysis
   - 📝 Severity level
7. **Select furniture type** (Table/Chair)
8. **Select placement** (Indoor/Outdoor)
9. **Tap "Continue"**
10. **View treatment plan**

## ✅ Verification Checklist

- [ ] ML server running on port 5000
- [ ] Mobile app connected to ML server
- [ ] OpenAI API key configured
- [ ] Can upload/capture images
- [ ] ML classification appears
- [ ] Confidence bar displays
- [ ] Defect analysis works
- [ ] Treatment plan generates

## 🐛 Quick Troubleshooting

### ML Server Not Connecting

**Symptom:** "ML Service Unavailable" alert

**Fix:**
```bash
# Test ML server
curl http://localhost:5000/health

# Should return: {"status": "healthy"}
```

If fails:
1. Check Python server is running
2. Verify port 5000 is not blocked
3. For physical device, use local IP not localhost

### OpenAI API Error

**Symptom:** "Analysis Failed" alert

**Fix:**
1. Check API key is correct
2. Verify API key has credits
3. Check internet connection
4. Review console logs for details

### Image Not Analyzing

**Symptom:** Stuck on "Analyzing..." screen

**Fix:**
1. Check image file size (<5MB recommended)
2. Verify network connection
3. Check both ML and OpenAI APIs are working
4. Try a different image

## 📱 Test Images

### Mahogany Furniture (Should Detect)
- Dark reddish-brown wood
- Visible grain patterns
- Tables, chairs, cabinets

### Non-Mahogany Furniture (Should Warn)
- Light-colored wood (pine, oak)
- Different grain patterns
- Still generates treatment

### Non-Wood (Should Reject)
- Metal furniture
- Plastic furniture
- Fabric/upholstery
- Should show "No Wood Detected" alert

## 🎯 Expected Results

### Mahogany Detection

```
✅ Mahogany Detected
ML Confidence: 78.5%
████████████████░░░░░░

Scratches Detected
Light surface scratches on the table top...
[LIGHT SEVERITY]

Type of furniture: [Table] [Chair]
Placement: [Indoor] [Outdoor]

[Continue]
```

### Non-Mahogany Detection

```
⚠️ Non-Mahogany Detected
ML Confidence: 76.2%
████████████████░░░░░░

ℹ️ Treatment recommendations may not be
   fully precise for non-mahogany wood...

Mold Found
Visible mold growth on chair legs...
[MODERATE SEVERITY]

Type of furniture: [Table] [Chair]
Placement: [Indoor] [Outdoor]

[Continue]
```

## 📊 Performance Expectations

| Step | Time | What's Happening |
|------|------|------------------|
| Upload Image | <1s | Local file read |
| ML Classification | 2-5s | YOLOv8 analysis |
| Defect Analysis | 5-10s | OpenAI Vision API |
| Show Results | <1s | Render modal |
| Generate Treatment | 10-20s | OpenAI treatment plan |
| **Total** | **17-35s** | Complete flow |

## 🔧 Advanced Configuration

### Custom ML API URL

```typescript
// services/ml.service.ts
private static ML_API_URL = process.env.EXPO_PUBLIC_ML_API_URL || 'http://localhost:5000';
```

### Adjust Timeouts

```typescript
// services/ml.service.ts
signal: AbortSignal.timeout(30000), // 30 seconds

// Increase if needed:
signal: AbortSignal.timeout(60000), // 60 seconds
```

### Image Compression

```typescript
// Already optimized:
quality: 0.8,  // 80% quality
maxWidth: 800, // 800px max width
```

## 📚 Additional Resources

- **Full Documentation:** `ML_INTEGRATION_GUIDE.md`
- **Feature Summary:** `SCAN_FEATURE_SUMMARY.md`
- **Sync Guide:** `SYNC_FEATURE_GUIDE.md`
- **Setup Instructions:** `SETUP_SYNC_FEATURE.md`

## 🆘 Need Help?

1. **Check Documentation** - Read the guides above
2. **Review Console Logs** - Look for error messages
3. **Test APIs Individually** - Verify ML and OpenAI separately
4. **Check Network** - Ensure connectivity
5. **Verify Configuration** - Double-check API keys and URLs

## 🎉 Success!

If you see the ML classification badge and confidence bar, you're all set! The feature is working correctly.

**Next Steps:**
- Test with different furniture images
- Try mahogany vs non-mahogany
- Test error scenarios
- Explore treatment plans
- Check synchronization with web platform

## 💡 Pro Tips

1. **Use Good Lighting** - Clear, well-lit photos work best
2. **Close-Up Shots** - Focus on the furniture, not the room
3. **Show Defects Clearly** - Zoom in on scratches, mold, etc.
4. **Stable Network** - WiFi recommended for faster analysis
5. **Be Patient** - AI analysis takes 15-30 seconds

## 🔄 Quick Reset

If something goes wrong:

```bash
# Stop everything
Ctrl+C (in both terminals)

# Restart ML server
cd machine_learning/app/api/wood-classifier
python app.py

# Restart mobile app
cd application_woodwise
npm start

# Clear app cache (if needed)
expo start -c
```

---

**Ready to scan? Let's go! 📸🪵✨**
