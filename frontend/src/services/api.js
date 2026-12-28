const STORAGE_KEY = 'erai_api_base_url';
const ENV_BASE = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL || '');

export function normalizeBaseUrl(raw) {
  if (typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  return trimmed.replace(/\/+$/, '').replace(/\/api$/i, '');
}

export function getStoredApiBaseUrl() {
  try {
    return normalizeBaseUrl(window.localStorage.getItem(STORAGE_KEY) || '');
  } catch {
    return '';
  }
}

export function getApiBaseUrl() {
  return getStoredApiBaseUrl() || ENV_BASE;
}

export function setApiBaseUrl(raw) {
  const normalized = normalizeBaseUrl(raw);
  try {
    if (normalized) {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return normalized;
}

export async function testServerConnection(rawUrl) {
  const base = normalizeBaseUrl(rawUrl);
  if (!base) {
    throw new Error('URL server tidak boleh kosong.');
  }

  let parsed;
  try {
    parsed = new URL(base);
  } catch {
    throw new Error('Format URL tidak valid.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Gunakan URL diawali https:// atau http://.');
  }

  try {
    const res = await fetch(`${base}/api/health`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Server merespons status ${res.status}.`);
    }
    const data = await res.json().catch(() => ({}));
    if (!data?.ok) {
      throw new Error('Respons server bukan ErAi API.');
    }
    return base;
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new Error('Waktu koneksi habis. Pastikan cloudflared & server aktif.');
    }
    if (err instanceof Error && !err.message.includes('Failed to fetch')) {
      throw err;
    }
    throw new Error('Tidak dapat terhubung. Periksa URL tunnel dan internet.');
  }
}

export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export async function api(path, { token, ...opts } = {}) {
  const base = getApiBaseUrl();
  let res;
  try {
    res = await fetch(`${base}/api${path}`, {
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
  NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa URL cloudflared atau koneksi internet.',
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
  return (
    ERROR_MESSAGES[err.code] ||
    ERROR_MESSAGES[err.message] ||
    `Gagal memproses permintaan (${err.code || err.message}).`
  );
}
