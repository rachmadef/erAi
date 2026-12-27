import { useState } from 'react';
import {
  Check,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

export default function Sidebar({
  open,
  onClose,
  sessions,
  activeId,
  user,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  onLogout,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const startEdit = (session, e) => {
    e.stopPropagation();
    setConfirmDeleteId(null);
    setEditingId(session.id);
    setEditTitle(session.title);
  };

  const submitEdit = async (sessionId, e) => {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    await onRename(sessionId, trimmed);
    setEditingId(null);
  };

  const handleConfirmDelete = async (sessionId, e) => {
    e.stopPropagation();
    await onDelete(sessionId);
    setConfirmDeleteId(null);
  };

  const content = (
    <div className="safe-top safe-bottom flex h-full w-72 flex-col border-r border-slate-800/80 bg-slate-900">
      {/* Header brand */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white">ErAi</h1>
            <p className="text-[11px] text-slate-400">Self-hosted AI Chat</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tombol Chat Baru */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600/15 px-3 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-600/25 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          <span>Chat baru</span>
        </button>
      </div>

      {/* Riwayat */}
      <div className="flex-1 overflow-y-auto px-3">
        <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Riwayat
        </p>

        {sessions.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-slate-500">
            Belum ada percakapan.
          </p>
        ) : (
          <ul className="space-y-1 pb-4">
            {sessions.map((s) => {
              const isActive = s.id === activeId;
              const isEditing = editingId === s.id;
              const isConfirming = confirmDeleteId === s.id;

              return (
                <li key={s.id}>
                  {isEditing ? (
                    <form
                      onSubmit={(e) => submitEdit(s.id, e)}
                      className="flex items-center gap-1 rounded-xl bg-slate-800 p-1.5"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        maxLength={120}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Escape' && setEditingId(null)}
                        className="min-w-0 flex-1 rounded-lg bg-slate-900 px-2 py-1 text-sm text-white outline-none ring-1 ring-emerald-500/50"
                      />
                      <button
                        type="submit"
                        aria-label="Simpan judul"
                        className="rounded-lg p-1.5 text-emerald-400 hover:bg-slate-700"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Batal"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </form>
                  ) : isConfirming ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2">
                      <span className="truncate text-xs text-rose-200">Hapus sesi ini?</span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handleConfirmDelete(s.id, e)}
                          className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-rose-500"
                        >
                          Ya
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-md bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-700"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => {
                        onSelect(s.id);
                        onClose();
                      }}
                      className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition ${
                        isActive
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <MessageSquare className="h-4 w-4 shrink-0 text-slate-500" />
                      <span className="min-w-0 flex-1 truncate">{s.title}</span>
                      <div className="flex shrink-0 items-center gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => startEdit(s, e)}
                          aria-label="Ganti judul"
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingId(null);
                            setConfirmDeleteId(s.id);
                          }}
                          aria-label="Hapus sesi"
                          className="rounded-md p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer akun */}
      <div className="border-t border-slate-800/80 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-950/60 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold uppercase text-emerald-400">
            {user?.email?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-slate-200">{user?.email}</p>
            <p className="text-[10px] text-slate-500">Akun aktif</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            aria-label="Keluar"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar tetap */}
      <aside className="hidden h-full md:block">{content}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
}
