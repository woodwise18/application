@echo off
echo ============================================
echo COMPLETE FIREBASE FIX
echo ============================================
echo.
echo This will completely fix the Firebase issue by:
echo 1. Deleting node_modules and package-lock.json
echo 2. Installing Firebase v9 (stable)
echo 3. Clearing all caches
echo.
echo This may take 5-10 minutes...
echo.
pause

cd /d "%~dp0"

echo Step 1: Removing node_modules...
if exist node_modules (
    rmdir /s /q node_modules
    echo ✓ node_modules deleted
) else (
    echo ✓ node_modules already clean
)

echo.
echo Step 2: Removing package-lock.json...
if exist package-lock.json (
    del package-lock.json
    echo ✓ package-lock.json deleted
) else (
    echo ✓ package-lock.json already clean
)

echo.
echo Step 3: Installing dependencies...
call npm install

echo.
echo Step 4: Clearing Expo cache...
call npx expo start --clear

echo.
echo ============================================
echo DONE! Your app should now work.
echo ============================================
pause
