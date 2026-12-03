@echo off
title Gran Hermano Virtual - Servidor Unificado 24/7
echo ========================================================
echo     INICIANDO MODO PRODUCCION UNIFICADO (PUERTO 3001)
echo ========================================================
echo.
echo 1. Compilando cliente web React + Phaser...
call npm run build

echo.
echo 2. Abriendo juego en el navegador...
start http://localhost:3001

echo.
echo 3. Servidor corriendo en puerto 3001 (WebSockets + API + Frontend)...
node server/index.js
pause
