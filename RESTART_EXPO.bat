@echo off
echo ========================================
echo  Restarting Expo with Cache Clear
echo ========================================
echo.
echo This will:
echo  1. Clear Metro bundler cache
echo  2. Clear Expo cache
echo  3. Restart the development server
echo.
echo Press Ctrl+C to cancel, or
pause

echo.
echo Clearing caches...
rmdir /s /q node_modules\.cache 2>nul
rmdir /s /q .expo 2>nul

echo.
echo Starting Expo with cache clear...
npx expo start -c
