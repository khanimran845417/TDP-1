@echo off
REM Start Health E-Learning Backend
REM This script starts the Node.js backend server

echo.
echo ========================================
echo Health E-Learning Backend Startup
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting backend on http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

node server.js

pause
