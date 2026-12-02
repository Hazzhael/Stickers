@echo off
title Construir Instalador .EXE de StickerCosto
cd /d "%~dp0"

echo ========================================================
echo   Generador de Instalador Windows (.exe) - StickerCosto
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Necesitas instalar Node.js primero para generar el .exe
  echo Descargalo gratis de: https://nodejs.org (version LTS)
  echo.
  pause
  exit /b 1
)

echo [1/2] Instalando dependencias de Electron y compilador...
call npm install
if %errorlevel% neq 0 (
  echo [ERROR] Fallo la instalacion de dependencias.
  pause
  exit /b 1
)

echo.
echo [2/2] Creando instalador .exe (NSIS y Portable)...
call npm run electron:build
if %errorlevel% neq 0 (
  echo [ERROR] Fallo la generacion del archivo .exe.
  pause
  exit /b 1
)

echo.
echo ========================================================
echo   Listo! Tu instalador .exe esta en la carpeta "release"
echo ========================================================
start "" "%~dp0release"
pause
