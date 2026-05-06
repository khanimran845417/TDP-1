@echo off
REM Create shortcut for auto-start on Windows boot
REM This script adds Health Chat to Windows Startup folder

setlocal enabledelayedexpansion

REM Define paths
set "STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "BAT_FILE=c:\Users\Imran Khan\Desktop\TDP-01\START_CHAT.bat"
set "SHORTCUT_PATH=%STARTUP_FOLDER%\Health_Chat_Startup.lnk"

REM Check if bat file exists
if not exist "%BAT_FILE%" (
    echo Error: START_CHAT.bat not found!
    pause
    exit /b 1
)

REM Create VBScript to make shortcut (PowerShell alternative)
echo Creating Windows shortcut for auto-start...

REM Using PowerShell to create shortcut
powershell -NoProfile -Command "^
$WshShell = New-Object -ComObject WScript.Shell; ^
$Shortcut = $WshShell.CreateShortcut('%SHORTCUT_PATH%'); ^
$Shortcut.TargetPath = '%BAT_FILE%'; ^
$Shortcut.WorkingDirectory = 'c:\Users\Imran Khan\Desktop\TDP-01'; ^
$Shortcut.IconLocation = 'c:\Windows\System32\cmd.exe,0'; ^
$Shortcut.Save(); ^
Write-Host 'Shortcut created successfully!'
"

if %errorlevel% equ 0 (
    echo.
    echo ============================================
    echo ✓ SUCCESS!
    echo ============================================
    echo Chat app will now auto-start when you boot your laptop!
    echo.
    echo Location: %SHORTCUT_PATH%
    echo.
    echo To disable auto-start: Delete the shortcut from Startup folder
    echo.
) else (
    echo Error creating shortcut. Please try manual setup.
)

pause
