@echo off
title Gran Hermano Virtual - Launcher
echo ========================================================
echo         INICIANDO GRAN HERMANO VIRTUAL 24/7
echo ========================================================
echo.

echo 1. Iniciando Servidor Backend (Socket.io en puerto 3001)...
start "GH Server" cmd /k "cd server && npm start"

timeout /t 2 >nul

echo 2. Iniciando Cliente Web (Vite en puerto 3000)...
start "GH Client" cmd /k "cd client && npm run dev"

timeout /t 3 >nul

echo 3. Abriendo la casa en el navegador...
start http://localhost:3000

echo.
echo Todo listo. ¡Que empiece el juego!
echo ========================================================
pause
