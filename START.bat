@echo off
cd /d "%~dp0"
if exist "index.html" (start "" "%~dp0index.html") else (echo Extract all files first. & pause)
