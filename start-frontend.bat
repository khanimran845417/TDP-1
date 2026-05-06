@echo off
REM Start Health E-Learning Frontend
REM This script starts a simple HTTP server for the front-end

echo.
echo ========================================
echo Health E-Learning Frontend Startup
echo ========================================
echo.
echo Opening http://localhost:8000 in browser...
echo Press Ctrl+C to stop the server
echo.

start http://localhost:8000

python -m http.server 8000

pause
