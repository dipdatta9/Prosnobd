@echo off
title prosnobd Educational Portal Server
cd /d "%~dp0"
set PYTHON_EXE=%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe
if not exist "%PYTHON_EXE%" set PYTHON_EXE=python
echo Starting prosnobd on http://127.0.0.1:8080 ...
"%PYTHON_EXE%" app.py
pause
