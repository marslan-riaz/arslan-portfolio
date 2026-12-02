"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import site from "@/data/site.json";
import {
  AGENT_OPEN_EVENT,
  AgentError,
  FALLBACK,
  askAgent,
  decideAction,
  mailtoFor,
  type ProposedEmail,
} from "@/lib/agent";

const FIRST_NAME = site.shortName.split(" ")[0];

type DraftState = "ready" | "sending" | "settled";
type Entry =
  | { kind: "bot" | "user" | "tool"; text: string }
  | { kind: "draft"; action: ProposedEmail; state: DraftState };

const WELCOME = `Hi! I'm ${FIRST_NAME}'s AI agent. Ask me about his projects, skills or experience, or I can help you get in touch with him.`;
const CHIPS = ["What has he built with AI?", "Is he open to roles?", `Email ${FIRST_NAME} for me`];

const newSessionId = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function draftText({ details: d }: ProposedEmail) {
  const from = [d.senderName, d.company].filter(Boolean).join(", ") + (d.senderEmail ? ` · ${d.senderEmail}` : "");
  return `${d.subject}\n\n${d.message}\n\n— ${from}`;
}

export default function AgentPanel() {
  const [entries, setEntries] = useState<Entry[]>([{ kind: "bot", text: WELCOME }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [sessionId] = useState(newSessionId);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const add = (...more: Entry[]) => setEntries((e) => [...e, ...more]);
  const setDraft = (id: string, state: DraftState) =>
    setEntries((e) => e.map((x) => (x.kind === "draft" && x.action.id === id ? { ...x, state } : x)));

  // ── open / close ──────────────────────────────────────────────
  const close = useCallback(() => {
    setOpen(false);
    // Wait for the dock to be shown again before moving focus back.
    requestAnimationFrame(() => (openerRef.current ?? document.querySelector<HTMLElement>(".dock"))?.focus());
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const opener = (e as CustomEvent<{ opener?: Element | null }>).detail?.opener;
      openerRef.current = opener instanceof HTMLElement ? opener : null;
      setOpen(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    };
    window.addEventListener(AGENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(AGENT_OPEN_EVENT, onOpen);
  }, []);

  // body.agent-open shows the panel and hides the dock (see globals.css).
  // Escape closes it from anywhere, even after the focused button disappears.
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("agent-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("agent-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [entries, busy]);

  // ── talking to the agent ──────────────────────────────────────
  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      add({ kind: "user", text });
      setInput("");
      setBusy(true);
      try {
        const { answer, steps, pendingAction } = await askAgent(sessionId, text);
        const tools: Entry[] = steps
          .filter((s) => s.tool === "search_portfolio")
          .map((s) => ({ kind: "tool", text: `↳ Searched ${FIRST_NAME}'s career data for “${s.query ?? s.label}”` }));
        setEntries((e) => [
          // A new draft replaces any earlier one that wasn't sent.
          ...(pendingAction
            ? e.map((x) => (x.kind === "draft" && x.state === "ready" ? { ...x, state: "settled" as const } : x))
            : e),
          ...tools,
          { kind: "bot", text: answer },
          ...(pendingAction ? [{ kind: "draft" as const, action: pendingAction, state: "ready" as const }] : []),
        ]);
      } catch (err) {
        add({ kind: "bot", text: err instanceof AgentError ? err.message : FALLBACK.error });
      } finally {
        setBusy(false);
      }
    },
    [busy, sessionId]
  );

  const approve = async (action: ProposedEmail) => {
    setDraft(action.id, "sending");
    try {
      const result = await decideAction(sessionId, action.id, "confirm");
      setDraft(action.id, "settled");
      if (result.status === "done") add({ kind: "tool", text: `↳ Message sent to ${FIRST_NAME}, approved by you` });
      add({ kind: "bot", text: result.message });
    } catch (err) {
      // Nothing was sent, so keep the draft open to try again.
      setDraft(action.id, "ready");
      add({ kind: "bot", text: err instanceof AgentError ? err.message : FALLBACK.error });
    }
  };

  const edit = (action: ProposedEmail) => {
    // Local only: the agent's next draft replaces this one on the server too.
    setDraft(action.id, "settled");
    add({ kind: "bot", text: "No problem. Tell me what to change and I will redraft it." });
    inputRef.current?.focus();
  };

  return (
    <div
      className="panel"
      role="dialog"
      aria-label={`${FIRST_NAME}'s AI Agent`}
    >
      <div className="panel-head">
        <div>
          <div className="hd text-[17px] font-semibold tracking-[-.01em]">{FIRST_NAME}&apos;s AI Agent</div>
          <div className="mono muted text-[12px]">Ask about my work, or reach me</div>
        </div>
        <div className="flex items-center gap-3">
          <span className="mono inline-flex items-center gap-1.5 text-[12px] text-accent">
            <span className="h-[7px] w-[7px] rounded-full bg-accent" />
            online
          </span>
          <button type="button" className="close" aria-label="Close the agent" onClick={close}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>

      <div className="log" ref={logRef} role="log" aria-live="polite">
        {entries.map((entry, i) =>
          entry.kind === "draft" ? (
            <DraftCard key={entry.action.id} entry={entry} onApprove={approve} onEdit={edit} />
          ) : (
            <div key={i} className={entry.kind === "tool" ? "msg-tool mono" : entry.kind === "user" ? "msg-user" : "msg-bot"}>
              {entry.text}
            </div>
          )
        )}
        {busy && (
          <div className="typing" aria-label="The agent is typing">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>

      <div className="chips">
        {CHIPS.map((c) => (
          <button key={c} type="button" className="chip" onClick={() => send(c)}>
            {c}
          </button>
        ))}
      </div>

      <form
        className="compose"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label htmlFor="ask" className="sr">
          Message the agent
        </label>
        <input
          id="ask"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask, or say “email ${FIRST_NAME}”…`}
          autoComplete="off"
          maxLength={1000}
        />
        <button type="submit" className="send" aria-label="Send">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 2L11 13" />
            <path d="M22 2l-7 20-4-9-9-4z" />
          </svg>
        </button>
      </form>
    </div>
  );
}

function DraftCard({
  entry,
  onApprove,
  onEdit,
}: {
  entry: { action: ProposedEmail; state: DraftState };
  onApprove: (a: ProposedEmail) => void;
  onEdit: (a: ProposedEmail) => void;
}) {
  const { action, state } = entry;
  const isDraftMode = action.delivery === "draft";
  return (
    <div className="draft">
      <div className="dh mono">DRAFT · send_message → {FIRST_NAME}</div>
      <div className="db">{draftText(action)}</div>
      {state !== "settled" && (
        <div className="da">
          {isDraftMode ? (
            // No email service configured: the visitor sends it from their own email app.
            <a href={mailtoFor(action.details)} className="chip inline-flex items-center !bg-bg !text-ink">
              Open in email app
            </a>
          ) : (
            <button
              type="button"
              className="chip !bg-bg !text-ink disabled:opacity-60"
              disabled={state === "sending"}
              onClick={() => onApprove(action)}
            >
              {state === "sending" ? "Sending…" : "Approve and send"}
            </button>
          )}
          <button
            type="button"
            className="chip border border-solid !border-[#cfcec7] !bg-white"
            disabled={state === "sending"}
            onClick={() => onEdit(action)}
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
