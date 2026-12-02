"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_OPEN_EVENT } from "@/lib/chatBus";
import site from "@/data/site.json";

type Step = { tool: string; label: string };
type ActionStatus = "pending" | "working" | "done" | "cancelled" | "failed" | "expired" | "replaced";
type PendingAction = {
  id: string;
  type: "email" | "call";
  /** "draft": the visitor sends it from their own email app; otherwise the server sends it on Confirm. */
  delivery?: "draft";
  details: Record<string, string>;
  status?: ActionStatus;
};
type Message = {
  role: "user" | "assistant";
  content: string;
  steps?: Step[];
  action?: PendingAction;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const CHAT_API_URL = new URL("/api/chat", API_BASE).href;
const ACTION_API_URL = new URL("/api/chat/actions", API_BASE).href;

const FIELD_LABELS: Record<string, string> = {
  senderName: "From",
  senderEmail: "Reply to",
  callerName: "Name",
  callbackNumber: "Call back on",
  company: "Company",
  subject: "Subject",
  message: "Message",
  reason: "Reason",
  preferredTime: "Preferred time",
};

const FIRST_NAME = site.shortName.split(" ")[0];

/** Friendly replies for when something goes wrong. Visitors never see raw errors. */
const FALLBACK = {
  busy: `I'm getting a lot of questions right now, so I need a short breather. Please ask again in a minute. If it's urgent, you can email ${FIRST_NAME} directly at ${site.email}.`,
  slow_down: "You're a little quicker than me! Please give me a few seconds, then send your message again.",
  error: `Sorry, I couldn't finish that one. Could you try asking again, perhaps in different words? You can also reach ${FIRST_NAME} directly at ${site.email}.`,
  offline: `I can't connect right now. Please try again shortly, or email ${FIRST_NAME} directly at ${site.email} and he'll get back to you.`,
};

/** Turn a failed response into a polite reply. A 4xx with a specific message (e.g. "too long") is shown as is. */
async function friendlyError(res: Response): Promise<string> {
  const data = await res.json().catch(() => ({}));
  if (data.code && data.code in FALLBACK) return FALLBACK[data.code as keyof typeof FALLBACK];
  if (res.status === 429) return FALLBACK.slow_down;
  if (res.status === 400 && typeof data.error === "string") return data.error;
  return res.status >= 500 ? FALLBACK.busy : FALLBACK.error;
}

const SUGGESTIONS = [
  "What AI projects has Arslan built?",
  "I'd like to email Arslan about a role",
  "Ask Arslan to call me back",
];

const WELCOME: Message = {
  role: "assistant",
  content: `Hi! I'm ${FIRST_NAME}'s AI agent. Ask me about his projects, skills or experience, or I can help you get in touch with him.`,
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => Math.random().toString(36).slice(2) + Date.now().toString(36));
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || loading) return;
      setInput("");
      setMessages((m) => [...m, { role: "user", content: question }]);
      setLoading(true);
      try {
        const res = await fetch(CHAT_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: question, sessionId }),
        });
        if (!res.ok) {
          const reply = await friendlyError(res);
          setMessages((m) => [...m, { role: "assistant", content: reply }]);
          return;
        }
        const data = await res.json();
        const incoming: PendingAction | undefined = data.pendingAction;
        setMessages((m) => [
          // A new proposal replaces any older unconfirmed one of the same type.
          ...m.map((msg) =>
            incoming && !msg.action?.delivery && msg.action?.type === incoming.type && msg.action.status === "pending"
              ? { ...msg, action: { ...msg.action, status: "replaced" as ActionStatus } }
              : msg
          ),
          {
            role: "assistant",
            content: data.answer,
            steps: data.steps,
            action: data.pendingAction ? { ...data.pendingAction, status: "pending" } : undefined,
          },
        ]);
      } catch {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            content: FALLBACK.offline,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, sessionId]
  );

  const setActionStatus = (id: string, status: ActionStatus) =>
    setMessages((m) =>
      m.map((msg) => (msg.action?.id === id ? { ...msg, action: { ...msg.action, status } } : msg))
    );

  const decide = useCallback(
    async (action: PendingAction, decision: "confirm" | "cancel") => {
      setActionStatus(action.id, "working");
      try {
        const res = await fetch(ACTION_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, actionId: action.id, decision }),
        });
        if (!res.ok && res.status !== 429) {
          // Server error: the action did not run, so keep the card open to retry.
          setActionStatus(action.id, "pending");
          const reply = await friendlyError(res);
          setMessages((m) => [...m, { role: "assistant", content: reply }]);
          return;
        }
        const data = await res.json();
        setActionStatus(action.id, (data.status as ActionStatus) || "failed");
        setMessages((m) => [...m, { role: "assistant", content: data.message || FALLBACK.error }]);
      } catch {
        setActionStatus(action.id, "failed");
        setMessages((m) => [
          ...m,
          { role: "assistant", content: FALLBACK.offline },
        ]);
      }
    },
    [sessionId]
  );

  // Listen for open-chat events fired anywhere on the page
  useEffect(() => {
    const handler = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent).detail?.question as string | undefined;
      if (q) send(q);
    };
    window.addEventListener(CHAT_OPEN_EVENT, handler);
    return () => window.removeEventListener(CHAT_OPEN_EVENT, handler);
  }, [send]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close AI agent" : "Open AI agent"}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-105 hover:bg-brand-dark"
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" />
            <path d="M9 11h.01M13 11h.01M17 11h.01" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="AI agent chat"
          className="fixed bottom-24 right-5 z-50 flex h-[min(34rem,75vh)] w-[min(24rem,calc(100vw-2.5rem))] animate-rise flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-ink px-5 py-4">
            <div>
              <p className="font-display text-sm font-semibold text-white">Arslan&apos;s AI Agent</p>
              <p className="font-mono text-[11px] text-white/60">Ask about my work, or reach me</p>
            </div>
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden /> online
            </span>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                {m.steps && m.steps.length > 0 && (
                  <ul className="mb-1.5 max-w-[85%] space-y-0.5" aria-label="Agent steps">
                    {m.steps.map((s, j) => (
                      <li key={j} className="font-mono text-[11px] text-steel">
                        <span aria-hidden>{s.tool === "search_portfolio" ? "⌕" : "✎"}</span> {s.label}
                      </li>
                    ))}
                  </ul>
                )}
                <div
                  className={`chat-bubble max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-sm bg-brand text-white"
                      : "rounded-bl-sm bg-mist text-ink"
                  }`}
                >
                  {m.content}
                </div>
                {m.action &&
                  (m.action.delivery === "draft" ? (
                    <DraftCard action={m.action} />
                  ) : (
                    <ActionCard action={m.action} onDecide={decide} />
                  ))}
              </div>
            ))}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rounded-full border border-line px-3 py-1.5 text-xs text-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {loading && (
              <div className="flex justify-start" aria-live="polite" aria-label="Agent is working">
                <div className="flex gap-1.5 rounded-2xl rounded-bl-sm bg-mist px-4 py-3">
                  <span className="typing-dot h-2 w-2 rounded-full bg-steel" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-steel" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-steel" />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-line px-3 py-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask, or say “email Arslan”…"
              aria-label="Your question"
              className="flex-1 rounded-lg border border-line px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-steel/50 focus:border-brand"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="rounded-lg bg-brand p-2.5 text-white transition-colors hover:bg-brand-dark disabled:opacity-40"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function ActionCard({
  action,
  onDecide,
}: {
  action: PendingAction;
  onDecide: (a: PendingAction, d: "confirm" | "cancel") => void;
}) {
  const isEmail = action.type === "email";
  const status = action.status ?? "pending";
  const fields = Object.entries(action.details).filter(([, v]) => v);
  const badge: Record<ActionStatus, string> = {
    pending: "Needs your confirmation",
    working: isEmail ? "Sending…" : "Calling…",
    done: isEmail ? "Sent" : "Call placed",
    cancelled: "Cancelled",
    failed: "Failed",
    expired: "Expired",
    replaced: "Replaced",
  };

  return (
    <div className="mt-2 w-[85%] rounded-xl border border-line bg-white p-3.5 text-sm shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-display font-semibold text-ink">{isEmail ? "Email to Arslan" : "Call Arslan"}</p>
        <span
          className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
            status === "done"
              ? "bg-emerald-50 text-emerald-700"
              : status === "pending" || status === "working"
              ? "bg-amber-50 text-amber-700"
              : "bg-mist text-steel"
          }`}
        >
          {badge[status]}
        </span>
      </div>
      <dl className="space-y-1.5">
        {fields.map(([k, v]) => (
          <div key={k}>
            <dt className="font-mono text-[10px] uppercase tracking-wide text-steel">{FIELD_LABELS[k] ?? k}</dt>
            <dd className="whitespace-pre-wrap break-words text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {(status === "pending" || status === "working") && (
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => onDecide(action, "confirm")}
            disabled={status === "working"}
            className="flex-1 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
          >
            {status === "working" ? badge.working : isEmail ? "Confirm & send" : "Confirm & call"}
          </button>
          <button
            onClick={() => onDecide(action, "cancel")}
            disabled={status === "working"}
            className="rounded-lg border border-line px-3 py-2 text-xs text-steel transition-colors hover:text-ink disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

/** Draft emails: the visitor sends them from their own email app, so nothing is claimed as sent. */
function DraftCard({ action }: { action: PendingAction }) {
  const [state, setState] = useState<"ready" | "opened" | "copied">("ready");
  const d = action.details;
  const signature = [d.senderName, d.company, d.senderEmail].filter(Boolean).join("\n");
  const body = `${d.message}\n\n${signature}`;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(d.subject ?? "")}&body=${encodeURIComponent(body)}`;
  const fields = Object.entries({ To: site.email, ...d }).filter(([k, v]) => v && k !== "senderEmail");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${site.email}\nSubject: ${d.subject}\n\n${body}`);
      setState("copied");
    } catch {
      /* clipboard blocked: the visitor can still select the text */
    }
  };

  return (
    <div className="mt-2 w-[85%] rounded-xl border border-line bg-white p-3.5 text-sm shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-display font-semibold text-ink">Email to {FIRST_NAME}</p>
        <span
          className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
            state === "ready" ? "bg-brand-soft text-brand" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {state === "ready" ? "Ready to send" : state === "opened" ? "Opened in your email app" : "Copied"}
        </span>
      </div>
      <dl className="space-y-1.5">
        {fields.map(([k, v]) => (
          <div key={k}>
            <dt className="font-mono text-[10px] uppercase tracking-wide text-steel">{FIELD_LABELS[k] ?? k}</dt>
            <dd className="whitespace-pre-wrap break-words text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex gap-2">
        <a
          href={mailto}
          onClick={() => setState("opened")}
          className="flex-1 rounded-lg bg-brand px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Open in email app
        </a>
        <button
          onClick={copy}
          className="rounded-lg border border-line px-3 py-2 text-xs text-steel transition-colors hover:text-ink"
        >
          {state === "copied" ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
