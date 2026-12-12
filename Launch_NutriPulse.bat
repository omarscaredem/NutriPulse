@echo off
title NutriPulse — Spatial Diet Tracker
cd /d "%~dp0"
set PATH=%~dp0..\node-v20;%PATH%

echo Starting NutriPulse for Desktop, iOS & Android on port 5173...
start "" http://localhost:5173/
npm run dev -- --host --port 5173
