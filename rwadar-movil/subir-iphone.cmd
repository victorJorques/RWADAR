@echo off
REM ====================================================================
REM  RWAdar - compila la app de iPhone en EAS y la sube a App Store Connect
REM
REM  Uso: doble clic (o "subir-iphone.cmd" en esta carpeta).
REM
REM  Necesita: Node.js 22, la cuenta de Expo de RWAdar y la membresia de
REM  Apple Developer ya activa. La primera vez EAS pide entrar con la cuenta
REM  de Apple (correo, contrasena y el codigo que llega al iPhone) para crear
REM  el certificado, el perfil y la clave de notificaciones. Las guarda EAS:
REM  ninguna clave se escribe en este ordenador ni en Git.
REM  Al acabar, la app aparece en TestFlight en unos 15-30 minutos.
REM  Pasos para Victor: docs/tienda-apple/PASO-A-PASO.md
REM ====================================================================
setlocal
cd /d "%~dp0"

where node >nul 2>nul || goto :sin_node

echo.
echo   1/3 Instalando lo que necesita la app...
call npm ci --no-audit --no-fund
if errorlevel 1 goto :fallo

echo.
echo   2/3 Comprobando la cuenta de Expo...
call npx --yes eas-cli@21.8.0 whoami >nul 2>nul
if errorlevel 1 call npx --yes eas-cli@21.8.0 login
if errorlevel 1 goto :fallo

echo.
echo   3/3 Compilando para iPhone y subiendo a App Store Connect.
echo   Si pregunta algo, pulsa Intro para aceptar lo que propone (Y).
echo   Cuando pida la cuenta de Apple, escribe tu correo de Apple y tu contrasena.
echo.
call npx --yes eas-cli@21.8.0 build --platform ios --profile production --auto-submit
if errorlevel 1 goto :fallo

echo.
echo   LISTO. En 15-30 minutos la veras en https://appstoreconnect.apple.com/apps (TestFlight).
pause
exit /b 0

:sin_node
echo   Falta Node.js. Instalalo desde https://nodejs.org (version 22) y vuelve a abrir este archivo.
pause
exit /b 1

:fallo
echo.
echo   Algo ha fallado. Haz una captura de esta ventana y mandasela a Claude.
pause
exit /b 1
