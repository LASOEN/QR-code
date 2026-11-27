@echo off
setlocal
cd /d "%~dp0"
if not exist "docs\index.html" (
 echo Kan het appbestand docs\index.html niet vinden.
 pause
 exit /b 1
)
echo Open lokale voorvertoning. Dit is GEEN installatie op een smartphone.
start "" "%~dp0docs\index.html"
