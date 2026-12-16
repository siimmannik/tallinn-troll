@echo off
title Tallinna troll
cd /d "%~dp0dist\client"
echo Mang avaneb brauseris: http://localhost:8181
echo Hoia see aken mangimise ajal lahti. Sulgemiseks pane aken kinni.
start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8181"
python -m http.server 8181 --bind 127.0.0.1
pause
