@echo off
title ErAi Server
echo ========================================
echo   ErAi - Self-Hosted AI Chat (v2.0)
echo ========================================
echo.
echo [1/2] Memeriksa Ollama di http://127.0.0.1:11434 ...
curl -s http://127.0.0.1:11434/api/tags >nul 2>&1
if errorlevel 1 (
  echo [PERINGATAN] Ollama belum aktif. Jalankan "ollama serve" terlebih dahulu.
) else (
  echo [OK] Ollama aktif.
)
echo.
echo [2/2] Menjalankan Express backend di http://127.0.0.1:3000 ...
echo Untuk akses publik HTTPS sementara, jalankan di terminal lain:
echo   cloudflared tunnel --url http://127.0.0.1:3000
echo.
cd /d "%~dp0..\backend"
npm start
