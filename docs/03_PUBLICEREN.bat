@echo off
setlocal EnableExtensions
cd /d "%~dp0"
echo ========================================================
echo  FANFARE QR-KASSA - WIJZIGINGEN PUBLICEREN
 echo ========================================================
if not exist ".git\config" (
 echo FOUT: Eerst 01_SETUP_GITHUB.bat uitvoeren.
 pause
 exit /b 1
)
where git >nul 2>&1
if errorlevel 1 (
 echo FOUT: Git ontbreekt.
 pause
 exit /b 1
)
for /f "usebackq delims=" %%v in ("VERSIE.txt") do set "VERSION=%%v"
if not exist "docs\index.html" goto failed
if not exist "docs\sw.js" goto failed
findstr /C:"fanfare-qr-kassa-%VERSION%" docs\sw.js >nul
if errorlevel 1 (
 echo FOUT: Offline cacheversie verschilt van VERSIE.txt.
 goto failed
)
findstr /C:"appVersion: '%VERSION%'" docs\assets\config.js >nul
if errorlevel 1 (
 echo FOUT: appVersion verschilt van VERSIE.txt.
 goto failed
)
git add docs VERSIE.txt CHANGELOG.md THIRD_PARTY_LICENSES.txt scripts
if errorlevel 1 goto failed
git diff --cached --quiet
if not errorlevel 1 (
 echo Niets nieuw om te publiceren.
 pause
 exit /b 0
)
git commit -m "Fanfare QR-Kassa v%VERSION% update"
if errorlevel 1 goto failed
git push origin main
if errorlevel 1 goto failed
echo.
echo GEPUBLICEERD. Verbinding nodig voor uitrollen, niet voor de kassa zelf.
echo Open de app op een smartphone met internet om de nieuwe versie te laden.
pause
exit /b 0
:failed
echo PUBLICATIE NIET GELUKT. Controleer bestanden en verbinding.
pause
exit /b 1
