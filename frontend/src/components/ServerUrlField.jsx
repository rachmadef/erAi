import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Check, ClipboardPaste, Loader2, Server, X } from 'lucide-react';
import {
  getApiBaseUrl,
  getStoredApiBaseUrl,
  setApiBaseUrl,
  testServerConnection,
} from '../services/api.js';

export default function ServerUrlField() {
  const isNative = Capacitor.isNativePlatform();
  const [open, setOpen] = useState(isNative);
  const [value, setValue] = useState(() => getApiBaseUrl());
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [checking, setChecking] = useState(false);

  const hasSavedCustom = Boolean(getStoredApiBaseUrl());

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setValue(text.trim());
        setStatus({ type: 'idle', message: '' });
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Tempel manual di kolom input (izin clipboard ditolak).',
      });
    }
  };

  const handleSave = async () => {
    setChecking(true);
    setStatus({ type: 'idle', message: '' });
    try {
      const validBase = await testServerConnection(value);
      setApiBaseUrl(validBase);
      setValue(validBase);
      setStatus({ type: 'ok', message: 'Terhubung dan tersimpan.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.message || 'Gagal menghubungkan ke server.',
      });
    } finally {
      setChecking(false);
    }
  };

  const handleReset = () => {
    setApiBaseUrl('');
    setValue(getApiBaseUrl());
    setStatus({ type: 'idle', message: 'Reset ke default.' });
  };

  if (!open) {
    return (
      <div className="mt-4 border-t border-[#f0f0ec] pt-4 text-center">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 text-[12px] text-[#6b7280] transition hover:text-[#1f3a5f]"
        >
          <Server className="h-3.5 w-3.5" />
          <span>Atur URL server (cloudflared)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mt-5 rounded-xl border border-[#e5e5e0] bg-[#f6f6f4] p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label
          htmlFor="server-url-input"
          className="flex items-center gap-1.5 text-[12px] font-medium text-[#3f3f46]"
        >
          <Server className="h-3.5 w-3.5 text-[#1f3a5f]" />
          <span>Link Server (cloudflared)</span>
        </label>
        {!isNative && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup pengaturan server"
            className="rounded p-0.5 text-[#6b7280] hover:bg-[#e9e9e3] hover:text-[#18181b]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <input
          id="server-url-input"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (status.type !== 'idle') setStatus({ type: 'idle', message: '' });
          }}
          placeholder="https://xxxx.trycloudflare.com"
          className="min-w-0 flex-1 rounded-lg border border-[#e5e5e0] bg-white px-2.5 py-2 text-[13px] text-[#18181b] placeholder-[#a1a1aa] outline-none focus:border-[#1f3a5f] focus:ring-2 focus:ring-[#1f3a5f]/15"
        />
        <button
          type="button"
          onClick={handlePaste}
          title="Tempel dari clipboard"
          aria-label="Tempel link"
          className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-lg border border-[#e5e5e0] bg-white text-[#52525b] transition hover:bg-[#ecece8] hover:text-[#18181b]"
        >
          <ClipboardPaste className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={checking || !value.trim()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1f3a5f] px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-[#172d4b] disabled:opacity-60"
        >
          {checking ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : status.type === 'ok' ? (
            <Check className="h-3.5 w-3.5" />
          ) : null}
          <span>{checking ? 'Memeriksa...' : 'Simpan & Tes'}</span>
        </button>

        {hasSavedCustom && (
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-[#e5e5e0] bg-white px-2.5 py-1.5 text-[12px] text-[#52525b] transition hover:bg-[#ecece8]"
          >
            Reset
          </button>
        )}
      </div>

      {status.message && (
        <p
          className={`mt-2 text-[12px] ${
            status.type === 'ok'
              ? 'text-[#15803d]'
              : status.type === 'error'
                ? 'text-[#b91c1c]'
                : 'text-[#6b7280]'
          }`}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}
