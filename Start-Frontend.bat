@echo off
title ShouldIWalk Frontend
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -Command "& '%~dp0Start-Frontend.ps1'"
