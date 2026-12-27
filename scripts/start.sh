#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "========================================"
echo "  ErAi - Self-Hosted AI Chat (v2.0)"
echo "========================================"
echo

echo "[1/2] Memeriksa Ollama di http://127.0.0.1:11434 ..."
if curl -fsS http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
  echo "[OK] Ollama aktif."
else
  echo "[PERINGATAN] Ollama belum aktif. Jalankan 'ollama serve' terlebih dahulu."
fi

echo
echo "[2/2] Menjalankan Express backend di http://127.0.0.1:3000 ..."
echo "Untuk akses publik HTTPS sementara, jalankan di terminal lain:"
echo "  cloudflared tunnel --url http://127.0.0.1:3000"
echo

cd "$SCRIPT_DIR/../backend"
npm start
