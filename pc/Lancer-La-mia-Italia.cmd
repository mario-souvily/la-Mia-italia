@echo off
rem Lance La mia Italia sur le PC : petit serveur local (port 3334) puis ouvre le navigateur.
rem Il faut Node.js (deja installe pour Clara). Garde le meme port : les progres sont lies a cette adresse.
rem Pour arreter : ferme la fenetre "La mia Italia - serveur".
cd /d "%~dp0"
start "La mia Italia - serveur" /min cmd /c npx -y serve@14 site -l 3334 --no-clipboard
timeout /t 5 /nobreak >nul
start "" http://localhost:3334/
