import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import MessageContent from './MessageContent.jsx';

export default function ChatBubble({ message }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Abaikan jika browser memblokir clipboard
    }
  };

  if (isUser) {
    return (
      <div className="flex w-full min-w-0 justify-end">
        <div className="max-w-[85%] min-w-0 rounded-2xl rounded-br-sm bg-[#eef2f6] px-4 py-2.5 text-[15px] leading-[1.6] text-[#18181b] sm:max-w-[72%]">
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex w-full min-w-0 max-w-full flex-col items-start gap-1">
      <div className="w-full min-w-0 max-w-full overflow-hidden">
        <MessageContent content={message.content} />
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[12px] text-[#6b7280] opacity-100 transition hover:bg-[#f6f6f4] hover:text-[#18181b] md:opacity-0 md:group-hover:opacity-100"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#1f3a5f]" />
            <span>Tersalin</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Salin</span>
          </>
        )}
      </button>
    </div>
  );
}
