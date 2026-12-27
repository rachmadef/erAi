import { useState } from 'react';
import {
  Check,
  LogOut,
  Pencil,
  Plus,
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
    <div className="safe-top safe-bottom flex h-full w-[264px] flex-col border-r border-[#e5e5e0] bg-[#f6f6f4]">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1f3a5f] text-[13px] font-semibold text-white">
            E
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[#18181b]">
            ErAi
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="rounded-lg p-1.5 text-[#6b7280] hover:bg-[#ecece8] hover:text-[#18181b] md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Chat baru */}
      <div className="px-3 pb-4">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-xl border border-[#e5e5e0] bg-white px-3 py-2 text-[13px] font-medium text-[#18181b] transition hover:border-[#d4d4ce] hover:bg-[#fafaf8]"
        >
          <Plus className="h-4 w-4 text-[#1f3a5f]" />
          <span>Chat baru</span>
        </button>
      </div>

      {/* Daftar percakapan */}
      <div className="flex-1 overflow-y-auto px-2.5">
        <p className="mb-1.5 px-2 text-[12px] font-medium text-[#6b7280]">
          Percakapan
        </p>

        {sessions.length === 0 ? (
          <p className="px-2 py-6 text-[13px] text-[#8b8e94]">
            Belum ada percakapan.
          </p>
        ) : (
          <ul className="space-y-0.5 pb-4">
            {sessions.map((s) => {
              const isActive = s.id === activeId;
              const isEditing = editingId === s.id;
              const isConfirming = confirmDeleteId === s.id;

              return (
                <li key={s.id}>
                  {isEditing ? (
                    <form
                      onSubmit={(e) => submitEdit(s.id, e)}
                      className="flex items-center gap-1 rounded-lg bg-white p-1 ring-1 ring-[#1f3a5f]/40"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        maxLength={120}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Escape' && setEditingId(null)}
                        className="min-w-0 flex-1 bg-transparent px-2 py-1 text-[13px] text-[#18181b] outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Simpan judul"
                        className="rounded p-1 text-[#1f3a5f] hover:bg-[#eef2f6]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Batal"
                        className="rounded p-1 text-[#6b7280] hover:bg-[#f6f6f4]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  ) : isConfirming ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-[#fef2f2] px-2.5 py-2 ring-1 ring-[#fecaca]">
                      <span className="truncate text-[12px] font-medium text-[#991b1b]">
                        Hapus?
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handleConfirmDelete(s.id, e)}
                          className="rounded bg-[#b91c1c] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#991b1b]"
                        >
                          Ya
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-white px-2 py-0.5 text-[11px] text-[#52525b] ring-1 ring-[#e5e5e0] hover:bg-[#f6f6f4]"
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
                      className={`group flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] transition ${
                        isActive
                          ? 'bg-[#e9e9e3] font-medium text-[#18181b]'
                          : 'text-[#3f3f46] hover:bg-[#ecece7] hover:text-[#18181b]'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{s.title}</span>
                      <div className="flex shrink-0 items-center gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => startEdit(s, e)}
                          aria-label="Ganti judul"
                          className="rounded p-1 text-[#6b7280] hover:bg-white hover:text-[#18181b]"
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
                          aria-label="Hapus percakapan"
                          className="rounded p-1 text-[#6b7280] hover:bg-[#fee2e2] hover:text-[#b91c1c]"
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

      {/* Akun */}
      <div className="border-t border-[#e5e5e0] px-3 py-3">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1f3a5f] text-[11px] font-semibold uppercase text-white">
            {user?.email?.charAt(0) || 'U'}
          </div>
          <p className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#3f3f46]">
            {user?.email}
          </p>
          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            aria-label="Keluar"
            className="rounded-lg p-1.5 text-[#6b7280] transition hover:bg-[#ecece7] hover:text-[#b91c1c]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden h-full md:block">{content}</aside>

      {open && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
}
