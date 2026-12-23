@echo off
REM Safe PaceGuard Launcher (bypasses PowerShell execution policy only for this process)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1"
