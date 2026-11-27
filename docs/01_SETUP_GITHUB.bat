@echo off
setlocal EnableExtensions
cd /d "%~dp0"
echo ========================================================
echo  FANFARE QR-KASSA - EERSTE PUBLICATIE - v1.1.0
echo ========================================================
echo.
where git >nul 2>&1
if errorlevel 1 (
  echo FOUT: Git voor Windows is niet geinstalleerd.
  echo Installeer Git via https://git-scm.com/download/win
  pause
  exit /b 1
)
if not exist "docs\index.html" (
  echo FOUT: Map docs met appbestanden ontbreekt.
  pause
  exit /b 1
)
if exist ".git\config" (
  echo De Git-repository bestaat al. Gebruik 03_PUBLICEREN.bat voor updates.
  pause
  exit /b 1
)
echo Maak EERST op github.com een lege, PUBLIEKE repository aan.
echo Vink GEEN README, license of gitignore aan op GitHub.
echo.
set /p "GITHUBURL=Plak hier de HTTPS GitHub repository URL: "
if "%GITHUBURL%"=="" goto bad
if /i not "%GITHUBURL:~0,19%"=="https://github.com/" goto bad
if /i not "%GITHUBURL:~-4%"==".git" set "GITHUBURL=%GITHUBURL%.git"
git init -b main
if errorlevel 1 goto failed
git add docs VERSIE.txt CHANGELOG.md README_EERST_LEZEN.txt THIRD_PARTY_LICENSES.txt .gitignore 01_SETUP_GITHUB.bat 02_PATCH_EN_PUBLICATIE.bat 03_PUBLICEREN.bat scripts
if errorlevel 1 goto failed
git commit -m "Fanfare QR-Kassa v1.1.0"
if errorlevel 1 (
 echo Geen Git-gebruikersidentiteit geconfigureerd.
 echo Stel git config --global user.name en user.email in.
 goto failed
)
git remote add origin "%GITHUBURL%"
if errorlevel 1 goto failed
git push -u origin main
if errorlevel 1 (
 echo Push mislukt. Controleer GitHub-aanmelding of repository rechten.
 goto failed
)
echo.
echo PUBLICATIEBESTANDEN NAAR GITHUB GESTUURD.
echo GitHub repository ^> Settings ^> Pages: main - /docs.
pause
exit /b 0
:bad
echo Geen geldige GitHub HTTPS repository URL.
pause
exit /b 1
:failed
echo De publicatie is NIET bevestigd. Bekijk de foutmelding hierboven.
pause
exit /b 1
