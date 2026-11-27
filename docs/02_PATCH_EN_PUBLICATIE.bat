@echo off
setlocal EnableExtensions
cd /d "%~dp0"
echo ========================================================
echo  FANFARE QR-KASSA - PATCH INSTALLER
echo ========================================================
echo.
echo Voor v1.1.0 naar v1.1.1 gebruik:
echo PATCH_1.1.0_NAAR_1.1.1.zip
echo.
if not "%~1"=="" (set "PATCHZIP=%~1") else (set /p "PATCHZIP=Pad naar patch ZIP: ")
if "%PATCHZIP%"=="" (
 echo Geen patch opgegeven.
 pause
 exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\Apply-Patch.ps1" -PatchZip "%PATCHZIP%"
if errorlevel 1 (
 echo Patch afgebroken: bestaande versie is NIET bijgewerkt.
 pause
 exit /b 1
)
echo Patch lokaal aangebracht. Publicatie is de volgende stap.
choice /C JN /N /M "Nu via GitHub publiceren? (J/N): "
if errorlevel 2 exit /b 0
call "%~dp003_PUBLICEREN.bat"
