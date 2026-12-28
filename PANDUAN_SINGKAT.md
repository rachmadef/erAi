# Panduan Singkat Menjalankan ErAi

Panduan cepat menjalankan **ErAi** di laptop lokal, online via **Cloudflare Tunnel**, hingga bisa diakses di **Website** dan **Android APK**.

- **Repository GitHub:** https://github.com/rachmadef/erAi (branch `master`)

---

## 0. Clone Repository *(jika belum ada di laptop)*

```powershell
git clone https://github.com/rachmadef/erAi.git
cd erAi
```

---

## 1. Jalankan di Laptop Lokal

### Terminal 1 — Ollama (AI Lokal)
```powershell
ollama pull qwen3.5:2b   # cukup sekali saja
ollama serve
```
*(Lewati `ollama serve` jika Ollama sudah aktif di system tray Windows.)*

### Build Frontend *(wajib jika baru clone / ada perubahan UI)*
```powershell
cd frontend
npm ci
npm run build
```

### Terminal 2 — Backend (API + Hosting Website)
```powershell
cd backend
npm ci
# Jika belum ada .env:
# Copy-Item .env.example .env   (Windows)
# cp .env.example .env          (macOS/Linux)
npm start
```
Akses lokal: **http://127.0.0.1:3000**  
*(Shortcut: `scripts\start.bat` di Windows, atau `./scripts/start.sh` di macOS/Linux.)*

---

## 2. Online-kan dengan Cloudflare Tunnel

### Terminal 3 — `cloudflared`
```powershell
cloudflared tunnel --url http://127.0.0.1:3000
```
Salin URL HTTPS yang muncul, contoh:
```text
https://xxxx-xxxx.trycloudflare.com
```

---

## 3. Akses di Website

Buka URL `https://xxxx-xxxx.trycloudflare.com` di browser laptop atau HP (berfungsi dari Wi-Fi lain maupun data seluler).

---

## 4. Akses di Mobile (Android APK)

1. Buka tab **Actions** di https://github.com/rachmadef/erAi/actions → pilih **Build ErAi Android APK**.
2. Klik **Run workflow** (branch `master`).
3. Isi **`api_base_url`** dengan URL `https://xxxx-xxxx.trycloudflare.com`.
4. Setelah selesai (centang hijau ✅), scroll ke **Artifacts** → unduh **`erai-debug-apk`**.
5. Ekstrak file `.zip`, kirim **`app-debug.apk`** ke HP Android, lalu install.

*(Login dengan akun yang sama di Website & APK untuk melihat riwayat chat yang tersinkron.)*

---

## 5. Menghentikan Server

Tekan `Ctrl + C` berurutan di:
1. Terminal **cloudflared**
2. Terminal **backend (`npm start`)**
3. Terminal **Ollama**

---

## Catatan Penting

- **Biarkan ketiga terminal tetap terbuka** dan cegah laptop *sleep* selama Website/APK sedang diakses.
- Jika `cloudflared` di-restart, **URL akan berubah** — jalankan ulang workflow GitHub Actions dengan URL terbaru untuk memperbarui APK.
- Untuk panduan pengujian lengkap dan troubleshooting, lihat [CARA_MENJALANKAN.md](./CARA_MENJALANKAN.md).
