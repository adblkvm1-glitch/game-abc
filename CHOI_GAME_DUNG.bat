@echo off
chcp 65001 >nul
title Biet Doi Chu Cai Cua Doi Truong DUNG
cd /d "%~dp0"

REM Khoi dong may chu cuc bo ngam de ho tro Micro va Am thanh 100% offline
start "" /b pythonw server.py 8765 2>nul || start "" /min python server.py 8765

timeout /t 1 /nobreak >nul

REM Mo che do Cua So Ung Dung (App Mode) khong thanh dia chi gay xao nhang cho be 4 tuoi
where msedge >nul 2>nul
if %errorlevel%==0 (
    start "" msedge --app=http://localhost:8765 --start-maximized
    exit /b
)

start "" http://localhost:8765
