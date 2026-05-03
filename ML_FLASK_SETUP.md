# ML Flask API Setup Guide

## Quick Start

The mobile app connects to a Python Flask API (YOLOv8) for wood classification. This is the SAME API used by the website.

### 1. Navigate to ML API Folder
```bash
cd website_woodwise/app/api/wood-classifier
```

### 2. Install Python Dependencies (First Time Only)
```bash
pip install flask flask-cors ultralytics pillow numpy
```

### 3. Start the Flask Server
```bash
python app.py
```

The server will start on **http://localhost:5000**

### 4. Verify Connection
Open browser and visit: http://localhost:5000/health

You should see:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "model_path": "runs/classify/runs/classify/mahogany_classifier/weights/best.pt"
}
```

## Mobile App Configuration

### For Testing on Same Computer (Emulator)
The app is already configured to use `http://localhost:5000`

### For Testing on Physical Device
1. Find your computer's IP address:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` (look for inet)

2. Update `.env` file:
```
EXPO_PUBLIC_ML_API_URL=http://YOUR_COMPUTER_IP:5000
```

Example: `http://192.168.1.100:5000`

3. Restart Expo app

## How It Works (Same as Website)

The mobile app uses the EXACT same approach as the website:

1. **Convert base64 to Blob** - Image is converted from base64 string to binary blob
2. **Create FormData** - Blob is added to FormData with 'image' field name
3. **POST to /predict** - FormData is sent to Flask `/predict` endpoint
4. **Flask processes** - YOLOv8 model classifies the wood type
5. **Return results** - JSON response with classification and confidence

This matches `website_woodwise/lib/mlApi.ts` implementation.

## API Endpoints

- **GET /health** - Health check and model status
- **POST /predict** - Classify wood from file upload (FormData)
  - Accepts: multipart/form-data with 'image' field
  - Returns: JSON with classification results
- **POST /predict-base64** - Classify wood from base64 (JSON)
  - Accepts: JSON with 'image' field (base64 string)
  - Returns: JSON with classification results

## Response Format

```json
{
  "is_mahogany": true,
  "wood_type": "Mahogany",
  "confidence": 87.45,
  "class_name": "mahogany",
  "features": {
    "color": "Reddish-brown",
    "texture": "Medium grain",
    "grain_pattern": "Straight grain"
  },
  "all_probabilities": {
    "mahogany": 87.45,
    "non-mahogany": 12.55
  },
  "status": "success"
}
```

## Troubleshooting

### Error: "ML API not available"
- Ensure Flask server is running (`python app.py`)
- Check firewall settings (allow port 5000)
- Verify IP address if using physical device

### Error: "Model not loaded"
- The YOLOv8 model needs to be trained first
- Run: `python train_yolov8.py` (in the same folder)
- Or the app will use fallback logic

### Connection Refused
- Make sure you're in the correct directory: `website_woodwise/app/api/wood-classifier`
- Check if port 5000 is already in use
- Try restarting the Flask server

## What the ML API Does

1. Receives furniture image via FormData
2. Uses YOLOv8 model to classify wood type
3. Analyzes wood features (color, texture, grain)
4. Returns confidence scores and probabilities
5. Provides detailed classification results

## Training the Model (Optional)

If you want to train/retrain the YOLOv8 model:

```bash
cd website_woodwise/app/api/wood-classifier
python train_yolov8.py
```

The trained model will be saved to:
`runs/classify/runs/classify/mahogany_classifier/weights/best.pt`
