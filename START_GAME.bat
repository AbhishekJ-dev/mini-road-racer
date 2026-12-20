@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo       MINI ROAD RACER 3D
echo ==========================================
echo Starting local web server...
where py >nul 2>nul
if %errorlevel%==0 (
  start "Mini Road Racer 3D Server" cmd /k py -m http.server 8000
) else (
  start "Mini Road Racer 3D Server" cmd /k python -m http.server 8000
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8000
echo If the browser does not open, visit http://localhost:8000
endlocal
