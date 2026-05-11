@echo off
REM Game Preference Network - Start Backend and Frontend

cd /d %~dp0
start "Game Preference API" cmd /k "cd /d %~dp0server && npm run dev"
start "Game Preference UI" cmd /k "cd /d %~dp0client && npm run dev"

