@echo off
echo === Installing packages (first time only) ===
call npm install
if errorlevel 1 goto :err
echo === Building EXE ===
call npm run exe
if errorlevel 1 goto :err
echo.
echo Done. Your file: dist\LightingCRM.exe
pause
exit /b 0
:err
echo.
echo Something failed. Try running this file as Administrator.
pause
exit /b 1
