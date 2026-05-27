@echo off
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0"
echo ================================
echo   桌面看板 - 启动开发环境
echo ================================
echo.
echo [1/2] 清理旧 Electron 进程...
taskkill /F /IM electron.exe >nul 2>&1
echo [2/2] 启动 Vite + Electron...
call npx concurrently -k -n renderer,electron "npx vite" "npx electron ."
pause
