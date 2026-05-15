@echo off
setlocal EnableDelayedExpansion
title Organizador de Vida — Instalador Windows
color 0B

echo.
echo  ============================================
echo   🌟  ORGANIZADOR DE VIDA — Windows Installer
echo  ============================================
echo.

:: ─── Comprobar Node.js ───────────────────────────────────────────────────
echo  [1/5] Comprobando Node.js...
node --version >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo.
    echo  [ERROR] Node.js no esta instalado.
    echo  Descargalo desde: https://nodejs.org
    echo  Instala la version LTS (18 o superior) y vuelve a ejecutar este script.
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node --version') do set NODE_VER=%%v
echo  [OK] Node.js %NODE_VER% detectado.

:: ─── Comprobar Git ───────────────────────────────────────────────────────
echo  [2/5] Comprobando Git...
git --version >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo.
    echo  [ERROR] Git no esta instalado.
    echo  Descargalo desde: https://git-scm.com
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('git --version') do set GIT_VER=%%v
echo  [OK] %GIT_VER% detectado.

:: ─── Clonar o actualizar repositorio ─────────────────────────────────────
echo  [3/5] Preparando el proyecto...
set REPO_DIR=%USERPROFILE%\organizador-vida

if exist "%REPO_DIR%\.git" (
    echo  Actualizando repositorio existente...
    cd /d "%REPO_DIR%"
    git pull origin main
) else (
    echo  Clonando repositorio...
    git clone https://github.com/tu-usuario/organizador-vida.git "%REPO_DIR%"
    cd /d "%REPO_DIR%"
)

if %ERRORLEVEL% neq 0 (
    echo.
    echo  [ERROR] No se pudo clonar el repositorio.
    echo  Comprueba tu conexion a internet y que la URL del repo sea correcta.
    echo.
    pause
    exit /b 1
)
echo  [OK] Repositorio listo en %REPO_DIR%

:: ─── Instalar dependencias npm ────────────────────────────────────────────
echo  [4/5] Instalando dependencias (puede tardar 1-2 minutos)...
npm install --silent
if %ERRORLEVEL% neq 0 (
    echo.
    echo  [ERROR] Fallo al instalar dependencias.
    echo  Intenta ejecutar manualmente: npm install
    echo.
    pause
    exit /b 1
)
echo  [OK] Dependencias instaladas.

:: ─── Compilar app web ─────────────────────────────────────────────────────
echo  [5/5] Compilando la aplicacion...
npm run build --silent
if %ERRORLEVEL% neq 0 (
    echo.
    echo  [ERROR] Fallo al compilar.
    echo.
    pause
    exit /b 1
)
echo  [OK] Compilacion completada.

:: ─── Generar instalador .exe ──────────────────────────────────────────────
echo.
echo  Generando instalador .exe para Windows...
echo  (Esto puede tardar varios minutos la primera vez)
echo.
npm run electron:build:win
if %ERRORLEVEL% neq 0 (
    echo.
    echo  [AVISO] No se pudo generar el instalador .exe
    echo  Prueba a ejecutar manualmente: npm run electron:build:win
    echo.
) else (
    echo.
    echo  ============================================
    echo   INSTALADOR GENERADO CORRECTAMENTE
    echo  ============================================
    echo.
    echo  Encuentra tu instalador en:
    echo  %REPO_DIR%\release\
    echo.
    echo  Archivos generados:
    echo    - Organizador de Vida Setup 1.0.0.exe  (instalador con asistente)
    echo    - Organizador de Vida 1.0.0.exe        (version portable)
    echo.

    :: Abrir la carpeta release en el Explorador
    explorer "%REPO_DIR%\release"
)

:: ─── Crear acceso directo para modo dev ──────────────────────────────────
echo  Creando acceso directo de desarrollo en el Escritorio...
set SHORTCUT=%USERPROFILE%\Desktop\Organizador de Vida (Dev).lnk
powershell -Command "$s=(New-Object -COM WScript.Shell).CreateShortcut('%SHORTCUT%'); $s.TargetPath='cmd.exe'; $s.Arguments='/k cd /d ""%REPO_DIR%"" && npm run electron:dev'; $s.WorkingDirectory='%REPO_DIR%'; $s.Description='Organizador de Vida - Modo Desarrollo'; $s.Save()"
echo  [OK] Acceso directo creado en el Escritorio.

echo.
echo  ============================================
echo   INSTALACION COMPLETADA
echo  ============================================
echo.
echo  Opciones disponibles:
echo.
echo   A) Abrir con Electron (escritorio nativo):
echo      cd %REPO_DIR%
echo      npm run electron:dev
echo.
echo   B) Abrir en el navegador:
echo      cd %REPO_DIR%
echo      npm run dev
echo      Luego abre: http://localhost:5173
echo.
pause
