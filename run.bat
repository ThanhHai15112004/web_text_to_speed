@echo off
:: Dam bao chay tai dung thu muc chua file bat nay
cd /d "%~dp0"

title PTH AI - Text to Speech Tool
echo ==========================================
echo          KHOI CHAY PTH AI TTS
echo ==========================================
echo.

:: 1. Kiem tra Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [LOI] Khong tim thay Python tren he thong cua ban.
    echo Vui long cai dat Python va tich chon "Add Python to PATH".
    echo Tai tai day: https://www.python.org/
    echo.
    pause
    exit /b
)

:: 2. Kiem tra va tao venv
if not exist "venv" (
    echo [INFO] Dang tao virtual environment venv...
    python -m venv venv
    if errorlevel 1 (
        echo [LOI] Khong the tao venv.
        pause
        exit /b
    )
    echo [OK] Da tao venv thanh cong.
)

:: 3. Cai dat thu vien qua venv pip
echo [INFO] Dang kiem tra va cai dat cac thu vien...
venv\Scripts\pip.exe install -r backend/requirements.txt
if errorlevel 1 (
    echo [LOI] Khong the cai dat cac thu vien trong requirements.txt
    pause
    exit /b
)

:: 4. Mo trinh duyet va chay server
echo [INFO] Dang khoi chay he thong...
echo [INFO] Tu dong mo trinh duyet den: http://localhost:8000
start http://localhost:8000

echo [INFO] Dang bat FastAPI server...
echo.
cd backend
..\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
if errorlevel 1 (
    echo.
    echo [LOI] Server uvicorn gap loi khi khoi chay.
    pause
)
