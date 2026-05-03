@echo off
echo ============================================
echo Fixing Firebase Configuration
echo ============================================
echo.
echo This will:
echo 1. Remove conflicting @react-native-firebase packages
echo 2. Downgrade to Firebase v9 (stable with Expo)
echo 3. Clear cache and reinstall
echo.
pause

cd application_woodwise

echo Removing conflicting packages...
call npm uninstall @react-native-firebase/app @react-native-firebase/auth @react-native-google-signin/google-signin

echo.
echo Installing Firebase v9...
call npm install firebase@^9.23.0

echo.
echo Clearing cache...
call npx expo start --clear

echo.
echo ============================================
echo Done! Restart your Expo app now.
echo ============================================
pause
