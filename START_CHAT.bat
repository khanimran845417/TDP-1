@echo off
REM ============================================
REM Health Chat Assistant - Startup Script
REM ============================================
REM This script starts both backend and frontend servers
REM Run this file after booting or whenever you want to use the chat app

cd /d "c:\Users\Imran Khan\Desktop\TDP-01"

REM Kill any existing Node processes
taskkill /F /IM node.exe >nul 2>&1

REM Wait a bit
timeout /t 2 /nobreak

echo ============================================
echo Starting Health Chat Assistant...
echo ============================================
echo.

REM Start backend server in a new window
start "Health Chat - Backend" cmd /k "node server-app.js"

REM Wait for backend to start
timeout /t 3 /nobreak

REM Start frontend server in a new window
start "Health Chat - Frontend" cmd /k "node server-frontend.js"

REM Wait for both servers to be ready
timeout /t 2 /nobreak

REM Open browser
echo.
echo ============================================
echo ✓ Both servers started!
echo ✓ Opening chat app in browser...
echo ============================================
echo.
echo Backend: http://localhost:3000
echo Frontend: http://localhost:8000
echo.

start http://localhost:8000

echo Chat app is ready! You can now start chatting.
echo.
echo DO NOT CLOSE THIS WINDOW - It keeps the servers running!
echo To stop: Close the backend and frontend windows, or press Ctrl+C in those windows
echo.
pause
