import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Menu,
  RefreshCw,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import ChatBubble from '../components/ChatBubble.jsx';
import Composer from '../components/Composer.jsx';
import { api, formatApiError } from '../services/api.js';

export default function Chat({ token, user, onLogout, onUnauthorized }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [pendingRetry, setPendingRetry] = useState(null);
  const [serverOnline, setServerOnline] = useState(true);
  const bottomRef = useRef(null);

  const handleApiError = useCallback(
    (err) => {
      if (err?.status === 401) {
        onUnauthorized();
        return true;
      }
      if (err?.code === 'NETWORK_ERROR') {
        setServerOnline(false);
      }
      return false;
    },
    [onUnauthorized]
  );

  const checkHealth = useCallback(async () => {
    try {
      await api('/health');
      setServerOnline(true);
      return true;
    } catch {
      setServerOnline(false);
      return false;
    }
  }, []);

  const loadSessions = useCallback(async () => {
    try {
      const data = await api('/sessions', { token });
      setServerOnline(true);
      setSessions(data.sessions || []);
      return data.sessions || [];
    } catch (err) {
      if (!handleApiError(err)) {
        setError(formatApiError(err));
      }
      return [];
    } finally {
      setLoadingSessions(false);
    }
  }, [token, handleApiError]);

  const loadMessages = useCallback(
    async (sessionId) => {
      setLoadingMessages(true);
      setError('');
      setPendingRetry(null);
      try {
        const data = await api(`/sessions/${sessionId}`, { token });
        setServerOnline(true);
        setActiveId(data.session.id);
        setMessages(data.messages || []);
      } catch (err) {
        if (!handleApiError(err)) {
          setError(formatApiError(err));
        }
      } finally {
        setLoadingMessages(false);
      }
    },
    [token, handleApiError]
  );

  useEffect(() => {
    loadSessions().then((list) => {
      if (list.length > 0) {
        loadMessages(list[0].id);
      }
    });
  }, [loadSessions, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleNewChat = async () => {
    setError('');
    setPendingRetry(null);
    try {
      const data = await api('/sessions', {
        token,
        method: 'POST',
        body: JSON.stringify({ title: 'Chat baru' }),
      });
      setSessions((prev) => [data.session, ...prev]);
      setActiveId(data.session.id);
      setMessages([]);
      setServerOnline(true);
    } catch (err) {
      if (!handleApiError(err)) {
        setError(formatApiError(err));
      }
    }
  };

  const handleRename = async (sessionId, title) => {
    setError('');
    try {
      const data = await api(`/sessions/${sessionId}`, {
        token,
        method: 'PATCH',
        body: JSON.stringify({ title }),
      });
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? data.session : s))
      );
    } catch (err) {
      if (!handleApiError(err)) {
        setError(formatApiError(err));
      }
    }
  };

  const handleDelete = async (sessionId) => {
    setError('');
    try {
      await api(`/sessions/${sessionId}`, { token, method: 'DELETE' });
      const remaining = sessions.filter((s) => s.id !== sessionId);
      setSessions(remaining);
      if (activeId === sessionId) {
        if (remaining.length > 0) {
          loadMessages(remaining[0].id);
        } else {
          setActiveId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      if (!handleApiError(err)) {
        setError(formatApiError(err));
      }
    }
  };

  const sendMessageText = async (rawText) => {
    const text = rawText.trim();
    if (!text || sending) return;

    setError('');
    setPendingRetry(null);
    setSending(true);

    let targetSessionId = activeId;
    try {
      if (!targetSessionId) {
        const created = await api('/sessions', {
          token,
          method: 'POST',
          body: JSON.stringify({ title: 'Chat baru' }),
        });
        targetSessionId = created.session.id;
        setActiveId(targetSessionId);
        setSessions((prev) => [created.session, ...prev]);
      }

      const data = await api('/chat', {
        token,
        method: 'POST',
        body: JSON.stringify({ sessionId: targetSessionId, message: text }),
      });

      setServerOnline(true);
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      setInput('');
      await loadSessions();
    } catch (err) {
      if (!handleApiError(err)) {
        setError(formatApiError(err));
        setPendingRetry(text);
      }
    } finally {
      setSending(false);
    }
  };

  const activeSession = sessions.find((s) => s.id === activeId);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-950 text-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        sessions={sessions}
        activeId={activeId}
        user={user}
        onSelect={loadMessages}
        onNewChat={handleNewChat}
        onRename={handleRename}
        onDelete={handleDelete}
        onLogout={onLogout}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Header atas */}
        <header className="safe-top flex shrink-0 items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-3 py-3 backdrop-blur sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="truncate text-sm font-semibold text-white sm:text-base">
              {activeSession ? activeSession.title : 'ErAi Chat'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {!serverOnline && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await checkHealth();
                  if (ok) loadSessions();
                }}
                className="flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-950/50 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-900/50"
              >
                <WifiOff className="h-3.5 w-3.5" />
                <span>Offline — Coba lagi</span>
              </button>
            )}
            {serverOnline && (
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Online
              </span>
            )}
          </div>
        </header>

        {/* Area pesan */}
        <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {loadingSessions || loadingMessages ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <Loader2 className="mb-2 h-6 w-6 animate-spin text-emerald-500" />
                <p className="text-xs">Memuat percakapan...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 ring-1 ring-emerald-500/30">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-white">Ada yang bisa dibantu?</h3>
                <p className="mt-1.5 max-w-sm text-sm text-slate-400">
                  Kirim pertanyaan pertama Anda. Semua riwayat tersimpan otomatis dan sinkron antara website dan Android.
                </p>
              </div>
            ) : (
              messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)
            )}

            {sending && (
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                  <span>ErAi sedang berpikir...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs text-rose-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
                {pendingRetry && (
                  <button
                    type="button"
                    onClick={() => sendMessageText(pendingRetry)}
                    className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Coba lagi
                  </button>
                )}
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input */}
        <Composer
          value={input}
          onChange={setInput}
          onSend={() => sendMessageText(input)}
          disabled={loadingSessions || loadingMessages}
          loading={sending}
        />
      </main>
    </div>
  );
}
