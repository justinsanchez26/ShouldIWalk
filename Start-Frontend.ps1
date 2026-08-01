$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendPath = Join-Path $projectRoot "should-i-walk-client"

Write-Host "Checking for existing frontend process on port 3000..." -ForegroundColor DarkGray

$existing = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    foreach ($conn in $existing) {
        try {
            $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "Killing existing process: $($proc.ProcessName) (PID $($proc.Id)) on port 3000" -ForegroundColor Yellow
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            }
        } catch {}
    }
    Start-Sleep -Seconds 2
} else {
    Write-Host "No existing process on port 3000." -ForegroundColor Green
}

# Remove stale tunnel API URL so auto-detect (LAN) works
$envFile = Join-Path $frontendPath ".env.local"
if (Test-Path $envFile) {
    Remove-Item $envFile -Force
    Write-Host "Cleared tunnel API URL (.env.local)." -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "Starting ShouldIWalk Frontend..." -ForegroundColor Cyan
Write-Host "On this PC:   http://localhost:3000" -ForegroundColor Green
Write-Host "On iPhone:    http://192.168.1.2:3000" -ForegroundColor Green
Write-Host ""
Set-Location $frontendPath
$env:HOST = "0.0.0.0"
npm start
