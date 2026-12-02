@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo 未找到 Node.js。请先安装 Node.js，或把整个文件夹部署到静态网站平台。
  pause
  exit /b 1
)

start "" "http://127.0.0.1:4181/"
node serve.js
pause
