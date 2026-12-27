"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { askAi } from "@/lib/api-loaders";

const ASSISTANT_OPEN_EVENT = "bechedaw:assistant-open";
const suggestions = [
  "Find a laptop under ৳50,000",
  "What should I check before buying?",
  "Show similar listings",
];

type ChatMessage = { role: "user" | "assistant"; text: string };

export function openBechedawAssistant(listingId?: string) {
  window.dispatchEvent(
    new CustomEvent(ASSISTANT_OPEN_EVENT, { detail: { listingId } })
  );
}

const listingIdFromPath = (pathname: string) => {
  const match = /^\/listings\/([a-f\d]{24})(?:\/|$)/i.exec(pathname);
  return match?.[1] ?? null;
};

export function BechedawAssistant() {
  const pathname = usePathname();
  const listingId = listingIdFromPath(pathname);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [retryQuestion, setRetryQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I’m the Bechedaw Assistant. Ask me to find real listings or compare a product.",
    },
  ]);
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener(ASSISTANT_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(ASSISTANT_OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, pending, error]);

  const requestAnswer = async (question: string, addUserMessage: boolean) => {
    if (pending) return;
    if (addUserMessage) {
      setMessages((current) => [...current, { role: "user", text: question }]);
    }
    setInput("");
    setError("");
    setPending(true);
    try {
      const answer = await askAi(question, listingId ?? undefined);
      setMessages((current) => [...current, { role: "assistant", text: answer }]);
      setRetryQuestion("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The assistant could not respond. Please try again."
      );
      setRetryQuestion(question);
    } finally {
      setPending(false);
    }
  };

  const send = (question: string) => {
    const trimmed = question.trim();
    if (trimmed.length < 3 || trimmed.length > 1000 || pending) return;
    void requestAnswer(trimmed, true);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send(input);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => openBechedawAssistant(listingId ?? undefined)}
          aria-label="Open Bechedaw Assistant"
          className="fixed bottom-5 right-5 z-50 inline-flex min-h-14 items-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white shadow-xl shadow-emerald-950/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">Bechedaw Assistant</span>
          <span className="sm:hidden">Ask Bechedaw</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Bechedaw Assistant chat"
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(680px,calc(100dvh-7rem))] sm:w-[min(420px,calc(100vw-3rem))] sm:rounded-3xl sm:border sm:border-slate-200 sm:pb-0 sm:shadow-2xl"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-slate-950 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold">Bechedaw Assistant</h2>
                <p className="text-xs text-slate-400">Recommendations from live listings</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Bechedaw Assistant"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div
            ref={messageListRef}
            aria-live="polite"
            className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5"
          >
            {listingId && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Asking about this listing
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        h1: ({ children }) => <h3 className="mb-2 text-base font-semibold">{children}</h3>,
                        h2: ({ children }) => <h3 className="mb-2 text-base font-semibold">{children}</h3>,
                        h3: ({ children }) => <h3 className="mb-1 font-semibold">{children}</h3>,
                        ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
                        ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
                        li: ({ children }) => <li>{children}</li>,
                        strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
                        a: ({ children, href }) => (
                          <a href={href} className="font-medium text-emerald-700 underline underline-offset-2">
                            {children}
                          </a>
                        ),
                        code: ({ children }) => (
                          <code className="rounded bg-slate-200 px-1 py-0.5 font-mono text-xs">
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {message.text}
                    </ReactMarkdown>
                  ) : (
                    message.text
                  )}
                </div>
              </div>
            ))}
            {pending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Finding an answer…
              </div>
            )}
            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                <p>{error}</p>
                {retryQuestion && (
                  <button
                    type="button"
                    onClick={() => void requestAnswer(retryQuestion, false)}
                    disabled={pending}
                    className="mt-2 font-semibold underline underline-offset-2 disabled:opacity-50"
                  >
                    Try again
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-slate-200 px-4 py-3 sm:px-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={pending}
                  onClick={() => send(suggestion)}
                  className="min-h-9 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="flex items-end gap-2">
              <textarea
                aria-label="Message Bechedaw Assistant"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1000}
                rows={1}
                placeholder="Ask about listings, price, or location…"
                className="max-h-28 min-h-11 flex-1 resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
              <button
                type="submit"
                disabled={pending || input.trim().length < 3}
                aria-label="Send message"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
