@echo off
echo === Installing packages (first time only) ===
call npm install
if errorlevel 1 goto :err
if not exist android (
  echo === Creating Android project ===
  call npm run apk:add
  if errorlevel 1 goto :err
)
echo === Building APK ===
call npm run apk:build
if errorlevel 1 goto :err
echo.
echo Done. Your file: android\app\build\outputs\apk\debug\app-debug.apk
pause
exit /b 0
:err
echo.
echo Something failed. Make sure Node.js, JDK 21 and Android Studio (Android SDK) are installed.
pause
exit /b 1
