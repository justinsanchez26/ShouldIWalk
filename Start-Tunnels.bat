@echo off
title ShouldIWalk Tunnels
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "%~dp0Start-Tunnels.ps1"
