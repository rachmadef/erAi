import { useEffect, useRef } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';

const MAX_LENGTH = 4000;

export default function Composer({ value, onChange, onSend, disabled, loading }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && !loading && value.trim()) {
        onSend();
      }
    }
  };

  const remaining = MAX_LENGTH - value.length;
  const canSend = !disabled && !loading && value.trim().length > 0 && value.length <= MAX_LENGTH;

  return (
    <div className="safe-bottom border-t border-slate-800/80 bg-slate-950/90 px-3 py-3 backdrop-blur sm:px-4">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-2xl border border-slate-700/80 bg-slate-900 p-2 shadow-inner focus-within:border-emerald-500/60 focus-within:ring-1 focus-within:ring-emerald-500/30">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            maxLength={MAX_LENGTH}
            disabled={disabled || loading}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pesan untuk ErAi..."
            className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[15px] text-slate-100 placeholder-slate-500 outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label="Kirim pesan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-5 w-5" />}
          </button>
        </div>

        <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>Enter untuk kirim, Shift+Enter baris baru</span>
          <span className={remaining < 200 ? 'text-amber-400' : ''}>
            {value.length}/{MAX_LENGTH}
          </span>
        </div>
      </div>
    </div>
  );
}
