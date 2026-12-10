@echo off
title AS-SAFI Live Preview
cd /d "%~dp0"
echo Starting AS-SAFI website...
start "" http://localhost:3000
npm.cmd run dev
