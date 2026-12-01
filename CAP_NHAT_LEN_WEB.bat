@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================================
echo   TU DONG CAP NHAT GAME HOC CHU CAI BE DUNG LEN GITHUB WEB
echo ============================================================
echo.
python tools\publish.py %*
echo.
pause
