const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function api(path, { token, ...opts } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opts.headers,
      },
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', 0);
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || `HTTP_${res.status}`, res.status);
  }
  return data;
}

const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
  INVALID_EMAIL: 'Format email tidak valid.',
  INVALID_PASSWORD: 'Kata sandi minimal 8 karakter (maksimal 72 byte).',
  INVALID_INPUT: 'Email dan kata sandi wajib diisi.',
  INVALID_CREDENTIALS: 'Email atau kata sandi salah.',
  EMAIL_EXISTS: 'Email sudah terdaftar. Silakan login.',
  UNAUTHORIZED: 'Sesi Anda telah berakhir. Silakan login kembali.',
  SESSION_NOT_FOUND: 'Percakapan tidak ditemukan.',
  INVALID_TITLE: 'Judul percakapan tidak boleh kosong (maks. 120 karakter).',
  INVALID_MESSAGE: 'Pesan tidak boleh kosong dan maksimal 4.000 karakter.',
  AI_BUSY: 'ErAi sedang memproses pesan lain. Tunggu sebentar lalu coba lagi.',
  AI_UNAVAILABLE: 'Layanan AI (Ollama) sedang tidak tersedia.',
  AI_TIMEOUT: 'Waktu tunggu AI habis. Silakan coba lagi.',
  RATE_LIMIT: 'Terlalu banyak permintaan. Tunggu beberapa saat.',
  SERVER_ERROR: 'Terjadi kesalahan pada server.',
};

export function formatApiError(err) {
  if (!err) return 'Terjadi kesalahan.';
  return ERROR_MESSAGES[err.code] || ERROR_MESSAGES[err.message] || `Gagal memproses permintaan (${err.code || err.message}).`;
}
