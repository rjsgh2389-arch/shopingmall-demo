@echo off
setlocal
set "ROOT=%~dp0"

if not exist "%ROOT%server\package.json" (
  echo [ERROR] server folder not found.
  echo Place this file in the shopping-mall-demo root folder.
  pause
  exit /b 1
)

if not exist "%ROOT%client\package.json" (
  echo [ERROR] client folder not found.
  pause
  exit /b 1
)

echo ========================================
echo   Shopping Mall Demo - Starting...
echo ========================================
echo.

echo [1/3] Starting server on port 5000...
start "Shopping Mall Server" cmd /k cd /d "%ROOT%server" ^&^& npm run dev

echo [2/3] Starting client on port 5173...
start "Shopping Mall Client" cmd /k cd /d "%ROOT%client" ^&^& npm run dev

echo [3/3] Opening browser in 6 seconds...
ping -n 7 127.0.0.1 >nul
start "" "http://localhost:5173"

echo.
echo Done!
echo - Server:  http://localhost:5000
echo - Website: http://localhost:5173
echo.
echo Close the Server and Client windows to stop.
echo MongoDB must be running for the server to work.
echo.
pause
