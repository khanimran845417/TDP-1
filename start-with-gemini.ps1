# Gemini API Setup Script for PowerShell
# This script helps you set up and start the Health E-Learning app with Gemini API

param(
    [string]$ApiKey = ""
)

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Health E-Learning - Gemini Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# If no API key provided, ask for it
if (-not $ApiKey) {
    Write-Host "Do you have a Gemini API key?" -ForegroundColor Yellow
    Write-Host "If not, get one free at: https://aistudio.google.com/app/apikey" -ForegroundColor Green
    Write-Host ""
    $ApiKey = Read-Host "Enter your Gemini API key (or press Enter to continue without it)"
}

# Set the environment variable
if ($ApiKey) {
    $env:GOOGLE_GEMINI_API_KEY = $ApiKey
    Write-Host "✓ Gemini API key configured" -ForegroundColor Green
    
    # Test the API
    Write-Host ""
    Write-Host "Testing Gemini API connection..." -ForegroundColor Yellow
    
    $testResponse = Invoke-WebRequest -Uri "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=$ApiKey" `
        -Method POST `
        -ContentType "application/json" `
        -Body '{"contents":[{"parts":[{"text":"Say hello"}]}]}' `
        -ErrorAction SilentlyContinue
    
    if ($testResponse.StatusCode -eq 200) {
        Write-Host "✓ API connection successful!" -ForegroundColor Green
    } else {
        Write-Host "⚠ API test failed. Check your API key." -ForegroundColor Yellow
    }
} else {
    Write-Host "ℹ Starting without Gemini API key" -ForegroundColor Yellow
    Write-Host "  - Chat will use local responses instead" -ForegroundColor Gray
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Starting Backend Server..." -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Server URL:   http://localhost:3000" -ForegroundColor Cyan
Write-Host "Frontend URL: http://localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the server
node server-simple.js
