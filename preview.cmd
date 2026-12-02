@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   Personal site - local preview
echo   http://localhost:8000
echo   Press Ctrl+C to stop
echo.
where python >nul 2>nul
if errorlevel 1 (
  echo   [ERROR] Python not found. Install Python 3, or open index.html directly.
  pause
  exit /b 1
)
start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start "" http://localhost:8000"
python -m http.server 8000 --bind 127.0.0.1
