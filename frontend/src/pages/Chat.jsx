import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Menu, RefreshCw, WifiOff } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import ChatBubble from '../components/ChatBubble.jsx';
import Composer from '../components/Composer.jsx';
import { api, formatApiError } from '../services/api.js';

const STARTER_PROMPTS = [
  'Buatkan ringkasan cara kerja REST API',
  'Ide konten video pendek edukasi',
  'Jelaskan perbedaan SQL dan NoSQL secara singkat',
];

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
    <div className="flex h-dvh w-full max-w-full overflow-hidden bg-white text-[#18181b]">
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

      <main className="flex w-full min-w-0 max-w-full flex-1 flex-col overflow-hidden bg-white">
        {/* Header tenang & bersih */}
        <header className="safe-top flex h-13 w-full max-w-full shrink-0 items-center justify-between gap-2 overflow-hidden border-b border-[#f0f0ec] px-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
              className="shrink-0 rounded-lg p-1.5 text-[#52525b] hover:bg-[#f6f6f4] hover:text-[#18181b] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="min-w-0 flex-1 truncate text-[14px] font-medium text-[#18181b]">
              {activeSession ? activeSession.title : 'ErAi'}
            </h2>
          </div>

          {!serverOnline && (
            <button
              type="button"
              onClick={async () => {
                const ok = await checkHealth();
                if (ok) loadSessions();
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-medium text-[#92400e] hover:bg-[#fde68a]"
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span>Terputus</span>
            </button>
          )}
        </header>

        {/* Area pesan */}
        <div className="w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto flex w-full min-w-0 max-w-[720px] flex-col gap-6">
            {loadingSessions || loadingMessages ? (
              <div className="flex flex-col items-center justify-center py-24 text-[#6b7280]">
                <Loader2 className="mb-2 h-5 w-5 animate-spin text-[#1f3a5f]" />
                <p className="text-[13px]">Memuat percakapan...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex w-full min-w-0 flex-col items-start justify-center py-12 sm:py-24">
                <h3 className="text-2xl font-semibold tracking-tight text-[#18181b]">
                  Mau bahas apa hari ini?
                </h3>
                <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#6b7280]">
                  Tulis pertanyaan Anda di bawah atau mulai dari salah satu contoh ini.
                </p>
                <div className="mt-6 flex w-full flex-wrap gap-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessageText(prompt)}
                      className="max-w-full rounded-xl border border-[#e5e5e0] bg-[#f6f6f4] px-3.5 py-2 text-left text-[13px] break-words text-[#3f3f46] transition hover:border-[#d4d4ce] hover:bg-[#ecece7] hover:text-[#18181b]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)
            )}

            {sending && (
              <div className="flex items-center gap-2 py-1 text-[14px] text-[#6b7280]">
                <Loader2 className="h-4 w-4 animate-spin text-[#1f3a5f]" />
                <span>Menyusun jawaban...</span>
              </div>
            )}

            {error && (
              <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#991b1b]">
                <div className="flex min-w-0 items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#b91c1c]" />
                  <span className="break-words">{error}</span>
                </div>
                {pendingRetry && (
                  <button
                    type="button"
                    onClick={() => sendMessageText(pendingRetry)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#b91c1c] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#991b1b]"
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
