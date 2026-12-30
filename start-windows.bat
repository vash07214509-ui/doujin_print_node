@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto nonode
if not exist node_modules\express goto install
if exist node_modules\@seald-io\nedb goto run
:install
echo Installing packages, please wait...
call npm install
if errorlevel 1 goto failed
:run
call npm start
pause
exit /b
:nonode
echo Node.js is not installed. Please install the LTS version, then open this file again.
start "" https://nodejs.org/
pause
exit /b
:failed
echo Install failed. Please check your internet connection and try again.
pause
