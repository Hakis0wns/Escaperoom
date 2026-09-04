@echo off
cd /d "%~dp0"
echo Käynnistetään GameMaster-palvelin...
start cmd /k "node server.js"
timeout /t 5 >nul
echo Palvelin käynnistetty. Voit nyt avata GameMasterin.
pause