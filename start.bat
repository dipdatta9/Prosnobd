@echo off
title prosnobd Educational Portal Server (Node.js)
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 20+ LTS is required. Download from https://nodejs.org/
  pause
  exit /b 1
)
echo Starting prosnobd Node.js server on http://127.0.0.1:8080 ...
node server.js
pause
