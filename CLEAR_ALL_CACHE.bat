@echo off
echo ========================================
echo  CLEARING ALL EXPO AND METRO CACHES
echo ========================================
echo.

echo Stopping any running Metro bundler...
taskkill /F /IM node.exe 2>nul

echo.
echo Clearing Expo cache...
rd /s /q .expo 2>nul

echo.
echo Clearing Metro cache...
rd /s /q node_modules\.cache 2>nul

echo.
echo Clearing Watchman cache...
watchman watch-del-all 2>nul

echo.
echo Clearing npm cache...
npm cache clean --force

echo.
echo Clearing iOS build cache...
rd /s /q ios\build 2>nul

echo.
echo ========================================
echo  ALL CACHES CLEARED!
echo ========================================
echo.
echo Now starting Expo with clean cache...
echo.

npx expo start -c

pause
