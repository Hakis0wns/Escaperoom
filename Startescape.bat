@echo off

cd /d "%~dp0"

start "" node server.js

timeout /t 2 /nobreak >nul

start "" http://localhost:3000/master.html
start "" http://localhost:3000/display.html

node server.js

pause