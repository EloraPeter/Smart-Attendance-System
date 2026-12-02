@echo off
setlocal
cd /d "%~dp0"
where docker >nul 2>&1
if errorlevel 1 (
  echo Docker Desktop is required. Install and start Docker Desktop, then retry.
  exit /b 1
)
docker compose up --build -d
if errorlevel 1 exit /b 1
echo Smart Attendance is running at http://localhost:3000
echo PocketBase setup and first-admin steps are in README.md.
start "" http://localhost:3000
