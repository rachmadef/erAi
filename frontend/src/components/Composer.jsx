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

  const canSend = !disabled && !loading && value.trim().length > 0 && value.length <= MAX_LENGTH;
  const showCounter = value.length >= 3500;

  return (
    <div className="safe-bottom w-full max-w-full shrink-0 overflow-hidden bg-white px-3 pb-3 pt-2 sm:px-6 sm:pb-4">
      <div className="mx-auto w-full min-w-0 max-w-[720px]">
        <div className="flex w-full min-w-0 items-end gap-2 rounded-2xl border border-[#e5e5e0] bg-[#f6f6f4] px-2.5 py-2 transition focus-within:border-[#1f3a5f]/50 focus-within:bg-white focus-within:shadow-sm sm:px-3">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            maxLength={MAX_LENGTH}
            disabled={disabled || loading}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pesan..."
            className="max-h-40 min-h-[38px] min-w-0 flex-1 resize-none bg-transparent px-1 py-1.5 text-[15px] leading-relaxed text-[#18181b] placeholder-[#8b8e94] outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label="Kirim pesan"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1f3a5f] text-white transition hover:bg-[#172d4b] disabled:cursor-not-allowed disabled:bg-[#dcdcd6] disabled:text-[#8b8e94]"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" strokeWidth={2.25} />}
          </button>
        </div>

        {showCounter && (
          <p className="mt-1.5 text-right text-[11px] text-[#6b7280]">
            {value.length}/{MAX_LENGTH} karakter
          </p>
        )}
      </div>
    </div>
  );
}
