@echo off
setlocal EnableExtensions

title Ten Rupees a Ride - Local Server

echo =====================================================
echo   TEN RUPEES A RIDE - Offline Portal Server
echo =====================================================
echo.

REM Always serve from this script's folder
cd /d "%~dp0"

REM Detect Python command
set "PYCMD="
where py >nul 2>nul
if %errorlevel%==0 set "PYCMD=py"
if not defined PYCMD (
    where python >nul 2>nul
    if %errorlevel%==0 set "PYCMD=python"
)

if not defined PYCMD (
    echo ERROR: Python was not found on this computer.
    echo.
    echo Please install Python 3 from https://www.python.org/downloads/
    echo During installation, make sure "Add Python to PATH" is checked.
    echo After installing, run this file again.
    echo.
    pause
    goto :eof
)

echo Detecting current network IP address...
for /f "usebackq delims=" %%I in (`%PYCMD% -c "import socket; s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.connect(('8.8.8.8',80)); print(s.getsockname()[0]); s.close()" 2^>nul`) do set "LOCALIP=%%I"

if defined LOCALIP (
    echo.
    echo   Laptop/local:  http://localhost:8000
    echo   On your phone: http://%LOCALIP%:8000
    echo.
    echo   ^(If your Wi-Fi/IP changes, restart this file to see the new address.^)
) else (
    echo.
    echo   Could not auto-detect IP. Run "ipconfig" to find your IPv4 address.
    echo   Then open: http://YOUR-LAPTOP-IP:8000
)

echo.
echo -----------------------------------------------------
echo Auto-scan: files added to audio/ or videos/ will
echo appear after you refresh the browser page.
echo Press Ctrl+C to stop the server.
echo -----------------------------------------------------
echo.

if exist server.py (
    echo Using: %PYCMD% server.py
    echo.
    %PYCMD% server.py
) else (
    echo Using: %PYCMD% -m http.server 8000 --bind 0.0.0.0
    echo.
    %PYCMD% -m http.server 8000 --bind 0.0.0.0
)

if %errorlevel% neq 0 (
    echo.
    echo Server stopped or could not start.
    echo If port 8000 is already in use, close the other server window
    echo or change the port number in server.py.
    echo.
    pause
)

endlocal
