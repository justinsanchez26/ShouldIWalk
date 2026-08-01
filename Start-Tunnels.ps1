$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendPath = Join-Path $projectRoot "should-i-walk-client"
$logDir = Join-Path $env:TEMP "weatherwalk"
New-Item -ItemType Directory -Path $logDir -Force | Out-Null

$backendLog = Join-Path $logDir "backend-tunnel.log"
$frontendLog = Join-Path $logDir "frontend-tunnel.log"

Remove-Item $backendLog, $frontendLog -Force -ErrorAction SilentlyContinue

function Get-TunnelUrl($logFile) {
    for ($i = 0; $i -lt 30; $i++) {
        if (Test-Path $logFile) {
            $content = Get-Content $logFile -Raw -ErrorAction SilentlyContinue
            $match = [regex]::Match($content, 'https://[a-z0-9-]+\.trycloudflare\.com')
            if ($match.Success) {
                return $match.Value
            }
        }
        Start-Sleep -Seconds 2
    }
    return $null
}

Write-Host "=== ShouldIWalk Cloudflare Tunnels ===" -ForegroundColor Cyan
Write-Host ""

# Kill any existing frontend on port 3000
Write-Host "Checking port 3000..." -ForegroundColor DarkGray
$existing = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    foreach ($conn in $existing) {
        try {
            $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "Killing $($proc.ProcessName) (PID $($proc.Id)) on port 3000" -ForegroundColor Yellow
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            }
        } catch {}
    }
    Start-Sleep -Seconds 2
}

# Start backend tunnel
Write-Host "Starting backend tunnel (port 5136)..." -ForegroundColor Yellow
Start-Process cloudflared -ArgumentList "tunnel", "--url", "http://localhost:5136", "--logfile", $backendLog -WindowStyle Hidden

Write-Host "Waiting for backend tunnel URL..." -ForegroundColor DarkGray
$backendUrlValue = Get-TunnelUrl $backendLog

if (-not $backendUrlValue) {
    Write-Host "Backend tunnel failed. Is the backend running in Visual Studio?" -ForegroundColor Red
    pause
    exit 1
}

Write-Host "Backend tunnel: $backendUrlValue" -ForegroundColor Green
Write-Host ""

# Write .env.local so the frontend talks to the tunneled backend
$envFile = Join-Path $frontendPath ".env.local"
Set-Content -Path $envFile -Value "REACT_APP_API_URL=$backendUrlValue" -Encoding ASCII
Write-Host "Wrote API URL to .env.local" -ForegroundColor DarkGray

# Start frontend dev server
Write-Host "Starting frontend dev server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; `$env:HOST='0.0.0.0'; npm start" -WindowStyle Normal

Start-Sleep -Seconds 8

# Start frontend tunnel
Write-Host "Starting frontend tunnel (port 3000)..." -ForegroundColor Yellow
Start-Process cloudflared -ArgumentList "tunnel", "--url", "http://localhost:3000", "--logfile", $frontendLog -WindowStyle Hidden

Write-Host "Waiting for frontend tunnel URL..." -ForegroundColor DarkGray
$frontendUrlValue = Get-TunnelUrl $frontendLog

if (-not $frontendUrlValue) {
    Write-Host "Frontend tunnel failed." -ForegroundColor Red
    pause
    exit 1
}

Write-Host ""
Write-Host "Backend tunnel:  $backendUrlValue" -ForegroundColor Green
Write-Host "Frontend tunnel: $frontendUrlValue" -ForegroundColor Green
Write-Host ""
Write-Host "Open this on your iPhone: $frontendUrlValue" -ForegroundColor Cyan
Write-Host ""
Write-Host "Keep this window open. Tunnels stop when this window closes." -ForegroundColor DarkGray
Write-Host ""
pause
