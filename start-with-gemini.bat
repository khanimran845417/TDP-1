@echo off
REM This batch file starts the backend with Gemini API support
REM First, replace YOUR_API_KEY_HERE with your actual Gemini API key from https://aistudio.google.com/app/apikey

cls
echo ====================================
echo Health E-Learning with Gemini AI
echo ====================================
echo.

REM Set your Gemini API key here
set GOOGLE_GEMINI_API_KEY=YOUR_API_KEY_HERE

if "%GOOGLE_GEMINI_API_KEY%"=="YOUR_API_KEY_HERE" (
    echo ERROR: Please set your Gemini API key!
    echo.
    echo Steps:
    echo 1. Go to https://aistudio.google.com/app/apikey
    echo 2. Get your free API key
    echo 3. Edit this file and replace YOUR_API_KEY_HERE with your key
    echo.
    pause
    exit /b 1
)

echo Starting backend server with Gemini API enabled...
echo API Key: %GOOGLE_GEMINI_API_KEY:~0,10%... (hidden for security)
echo.
echo Server will start on http://localhost:3000
echo Frontend: http://localhost:8000
echo.

node server-simple.js

pause
