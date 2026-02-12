@echo off
echo ========================================
echo   HomeLab OS - Build and Run (Windows)
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker no esta ejecutandose
    echo Por favor, inicia Docker Desktop y vuelve a intentarlo
    pause
    exit /b 1
)

echo [1/4] Verificando Docker... OK
echo.

REM Create .env file if it doesn't exist
if not exist .env (
    echo [2/4] Creando archivo .env...
    copy .env.example .env
    echo OK
) else (
    echo [2/4] Archivo .env ya existe... OK
)
echo.

REM Build Docker image
echo [3/4] Construyendo imagen Docker...
echo Esto puede tardar varios minutos la primera vez...
docker compose build
if errorlevel 1 (
    echo ERROR: Fallo al construir la imagen
    pause
    exit /b 1
)
echo OK
echo.

REM Start container
echo [4/4] Iniciando HomeLab OS...
docker compose up -d
if errorlevel 1 (
    echo ERROR: Fallo al iniciar el contenedor
    pause
    exit /b 1
)
echo.

echo ========================================
echo   HomeLab OS esta ejecutandose!
echo ========================================
echo.
echo Accede al dashboard en:
echo   http://localhost:3000
echo.
echo Credenciales por defecto:
echo   Usuario: admin
echo   Password: admin123
echo.
echo Para ver logs:
echo   docker compose logs -f
echo.
echo Para detener:
echo   docker compose down
echo.
echo ========================================
pause
