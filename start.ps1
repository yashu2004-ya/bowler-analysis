# PaceGuard Windows Startup Script
Write-Host "==========================================================" -ForegroundColor Green
Write-Host " PACEGUARD — Cricket Fast Bowling Biomechanics & AI Platform" -ForegroundColor Green
Write-Host " Tagline: Bowl Better. Stay Strong." -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$venvPython = Join-Path $projectRoot "backend\.venv\Scripts\python.exe"
$pythonExe = if (Test-Path $venvPython) { $venvPython } else { "python" }

# 1. Start Backend in background
Write-Host "`n[1/2] Starting PaceGuard Backend API (FastAPI) on http://127.0.0.1:8000..." -ForegroundColor Cyan
$env:PYTHONPATH = "$projectRoot\backend"
$backendProcess = Start-Process $pythonExe -ArgumentList "-m uvicorn app.main:app --host 127.0.0.1 --port 8000" -WorkingDirectory "$projectRoot\backend" -PassThru

# 2. Start Frontend
Write-Host "`n[2/2] Starting PaceGuard Frontend (React + Vite) on http://localhost:5173..." -ForegroundColor Cyan
Start-Process "npm.cmd" -ArgumentList "run dev" -WorkingDirectory "$projectRoot\frontend"

Write-Host "`n✓ PaceGuard is launching! Open your browser at http://localhost:5173" -ForegroundColor Green
Write-Host "Press Ctrl+C to terminate the session." -ForegroundColor Yellow
