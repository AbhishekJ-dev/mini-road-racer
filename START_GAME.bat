@echo off
setlocal
cd /d "%~dp0"
title Mini Road Racer 3D
 echo ==========================================
 echo        MINI ROAD RACER 3D
 echo ==========================================
echo.
for %%F in (index.html game.js loader.js style.css START_GAME.ps1) do (
  if not exist "%~dp0%%F" (
    echo ERROR: %%F is missing. Extract the complete ZIP using Extract All.
    pause
    exit /b 1
  )
)
echo Starting the game server and opening your browser...
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0START_GAME.ps1"
if errorlevel 1 (
 echo.
 echo Could not start the game. Check that Python 3 is installed.
 pause
 exit /b 1
)
exit /b 0
