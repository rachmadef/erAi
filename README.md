# ErAi — Chatbot AI Self-Hosted (Website & Android)

Implementasi ulang **ErAi v2.0** sesuai [Panduan_Project_ErAi_v2.pdf](./Panduan_Project_ErAi_v2.pdf).
Arsitektur **modular monolith**: satu codebase React (Web + Capacitor Android), satu server Express 5 (REST API + hosting web), satu database SQLite (`node:sqlite`), dan satu AI engine lokal (Ollama).

## Struktur Repository

```text
.
├── frontend/
│   ├── src/
│   │   ├── components/    # ChatBubble.jsx, Composer.jsx, Sidebar.jsx
│   │   ├── pages/         # Login.jsx, Register.jsx, Chat.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── android/           # Proyek native Android (Capacitor)
│   ├── capacitor.config.json
│   ├── vite.config.js
│   ├── .env.android.example
│   └── package.json
├── backend/
│   ├── routes/            # auth.js, sessions.js, chat.js
│   ├── services/ollama.js
│   ├── middleware/auth.js
│   ├── database/
│   │   ├── db.js
│   │   └── schema.sql
│   ├── server.js
│   ├── .env               # Rahasia lokal (jangan commit)
│   ├── .env.example
│   └── package.json
├── data/
│   └── erai.db            # Database SQLite lokal (jangan commit)
├── scripts/
│   ├── start.bat          # Shortcut server untuk Windows
│   └── start.sh           # Shortcut server untuk macOS/Linux
├── .github/
│   └── workflows/
│       └── build-apk.yml  # Build APK Android otomatis di GitHub Actions
├── .gitignore
├── README.md
└── Panduan_Project_ErAi_v2.pdf
```

## Prasyarat

- **Node.js 24+ LTS** (dengan `node:sqlite`)
- **Ollama** aktif di `http://127.0.0.1:11434`
  - Model rekomendasi di panduan: `qwen3.5:2b` (`ollama pull qwen3.5:2b`)
  - Di mesin ini `qwen3.5:4b` sudah terpasang dan digunakan sebagai default di `backend/.env`
- **cloudflared** (untuk akses publik HTTPS)
- **Android Studio + SDK** (untuk build APK dari `frontend/android`)

## Menjalankan Secara Lokal

### 1. Build Frontend (Website)

```powershell
cd frontend
npm install
npm run build
```

### 2. Jalankan Backend (API + Hosting Website)

```powershell
cd backend
npm install
npm start
```

Buka `http://127.0.0.1:3000` di browser.
Atau jalankan langsung menggunakan:
- **Windows:** `scripts\start.bat`
- **macOS/Linux:** `chmod +x scripts/start.sh && ./scripts/start.sh`

### 3. Mode Pengembangan Frontend (Opsional)

Dengan backend tetap berjalan di port 3000:

```powershell
cd frontend
npm run dev
```

Vite dev server mem-proxy semua request `/api` ke `http://127.0.0.1:3000`.

## Deployment Publik (Cloudflare Tunnel)

### Pilihan A — Quick Tunnel (Demo Sementara)

```powershell
cloudflared tunnel --url http://127.0.0.1:3000
```

### Pilihan B — Named Tunnel (Disarankan untuk APK)

Buat tunnel di dashboard Cloudflare (`Networking > Tunnels`), arahkan hostname (mis. `erai.example.com`) ke `http://127.0.0.1:3000`, lalu jalankan connector di laptop server.

## Build Aplikasi Android (Capacitor)

### Opsi 1 — Otomatis di Cloud via GitHub Actions (Tanpa JDK/Gradle Lokal)

Cocok agar laptop (Windows maupun macOS) tidak perlu install JDK 21 atau Android Studio:

1. Push project ini ke repository GitHub.
2. Buka tab **Actions** → pilih **Build ErAi Android APK** → klik **Run workflow**.
3. Masukkan URL HTTPS Cloudflare Tunnel pada kolom `api_base_url` (atau simpan sebagai repository variable `VITE_API_BASE_URL` di **Settings → Secrets and variables → Actions → Variables**).
4. Setelah selesai, unduh artifact **`erai-debug-apk`** (`app-debug.apk`).

### Opsi 2 — Build Lokal

1. Buat `frontend/.env.android` dari `.env.android.example` dan isi URL HTTPS tunnel nyata:

   ```env
   VITE_API_BASE_URL=https://erai.example.com
   ```

2. Build & sinkronisasi aset ke Android:

   ```powershell
   cd frontend
   npm run build -- --mode android
   npx cap sync android
   ```

3. Build APK debug (memerlukan JDK 21 & Android SDK):
   - Via Android Studio: `npx cap open android` → menu **Build**
   - Via terminal: `cd android && .\gradlew.bat assembleDebug` (Windows) atau `./gradlew assembleDebug` (macOS/Linux)

> Untuk kembali ke build website same-origin, jalankan `npm run build` di folder `frontend/`.

## Kontrak REST API

| Method | Endpoint | Auth | Response Sukses |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Tidak | `200 { ok: true }` |
| `POST` | `/api/auth/register` | Tidak | `201 { user, token }` |
| `POST` | `/api/auth/login` | Tidak | `200 { user, token }` |
| `GET` | `/api/sessions` | Bearer | `200 { sessions }` |
| `POST` | `/api/sessions` | Bearer | `201 { session }` |
| `GET` | `/api/sessions/:id` | Bearer | `200 { session, messages }` |
| `PATCH` | `/api/sessions/:id` | Bearer | `200 { session }` |
| `DELETE` | `/api/sessions/:id` | Bearer | `204` |
| `POST` | `/api/chat` | Bearer | `200 { userMessage, assistantMessage }` |

Format error: `{ "error": "KODE" }`.
