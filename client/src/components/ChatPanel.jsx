import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function ChatPanel({ userId, messages, onSendMessage, onClose }) {
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const renderedMessages = useMemo(() => messages.slice(-100), [messages]);

  function handleSend(event) {
    event.preventDefault();
    const text = draft.trim();

    if (!text) {
      return;
    }

    onSendMessage(text);
    setDraft("");
  }

  return (
    <aside className="panel-in absolute bottom-20 right-4 top-32 z-20 flex max-h-[460px] w-[min(320px,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink/95 shadow-2xl shadow-black/50 backdrop-blur md:top-20">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 className="font-display text-base font-bold text-white">Room chat</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close chat"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div ref={messagesRef} className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
        {renderedMessages.length === 0 ? (
          <p className="rounded-lg border border-dashed border-white/15 px-3 py-2 text-xs text-slate-400">
            No messages yet. Say hello to your collaborators.
          </p>
        ) : (
          renderedMessages.map((message) => {
            const isSelf = message.userId === userId;

            return (
              <div
                key={message.id}
                className={`max-w-[88%] rounded-xl px-3 py-2 ${
                  isSelf ? "ml-auto bg-brand-violet/25" : "bg-ink-600"
                }`}
              >
                <div className="mb-0.5 flex items-center justify-between gap-3 text-[11px]">
                  <span className={`font-semibold ${isSelf ? "text-brand-lavender" : "text-brand-cyan"}`}>
                    {isSelf ? "You" : message.userId}
                  </span>
                  <span className="text-slate-500">{formatTime(message.createdAt)}</span>
                </div>
                <p className="break-words text-sm text-slate-100">{message.text}</p>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type a message"
            maxLength={400}
            className="w-full rounded-lg border border-white/10 bg-ink-800 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-brand-violet"
          />
          <button
            type="submit"
            className="rounded-lg bg-brand-violet p-2.5 text-white transition hover:bg-brand-lavender hover:text-ink"
            aria-label="Send message"
          >
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </form>
    </aside>
  );
}
