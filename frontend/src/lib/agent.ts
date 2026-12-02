// Client-side link to the agent backend (backend/src/services/agent.service.js),
// plus a tiny event bus so any button on the page can open the agent panel.
import site from "@/data/site.json";

export const AGENT_OPEN_EVENT = "portfolio:open-agent";

export function openAgent() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(AGENT_OPEN_EVENT, { detail: { opener: document.activeElement } }));
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const CHAT_API_URL = new URL("/api/chat", API_BASE).href;
const ACTION_API_URL = new URL("/api/chat/actions", API_BASE).href;

export type AgentStep = { tool: string; label: string; query?: string };

export type EmailDetails = {
  senderName: string;
  senderEmail?: string;
  company?: string;
  subject: string;
  message: string;
};

/** A message the agent proposes. "draft": the visitor sends it from their own email app. */
export type ProposedEmail = {
  id: string;
  type: "email";
  delivery?: "draft";
  details: EmailDetails;
};

export type ChatResult = { answer: string; steps: AgentStep[]; pendingAction: ProposedEmail | null };
export type ActionResult = { status: "done" | "cancelled" | "failed" | "expired"; message: string };

const FIRST_NAME = site.shortName.split(" ")[0];

/** Friendly replies for when something goes wrong. Visitors never see raw errors. */
export const FALLBACK = {
  busy: `I'm getting a lot of questions right now, so I need a short breather. Please ask again in a minute. If it's urgent, you can email ${FIRST_NAME} directly at ${site.email}.`,
  slow_down: "You're a little quicker than me! Please give me a few seconds, then send your message again.",
  error: `Sorry, I couldn't finish that one. Could you try asking again, perhaps in different words? You can also reach ${FIRST_NAME} directly at ${site.email}.`,
  offline: `I can't connect right now. Please try again shortly, or email ${FIRST_NAME} directly at ${site.email} and he'll get back to you.`,
};

/** Thrown with a visitor-friendly message. */
export class AgentError extends Error {}

/** Turn a failed response into a polite reply. A 400 with a specific reason (e.g. "too long") is shown as is. */
async function friendlyError(res: Response): Promise<string> {
  const data = await res.json().catch(() => ({}));
  if (data.code && data.code in FALLBACK) return FALLBACK[data.code as keyof typeof FALLBACK];
  if (res.status === 429) return FALLBACK.slow_down;
  if (res.status === 400 && typeof data.error === "string") return data.error;
  return res.status >= 500 ? FALLBACK.busy : FALLBACK.error;
}

async function post<T>(url: string, body: unknown, okStatuses: number[] = []): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new AgentError(FALLBACK.offline);
  }
  if (!res.ok && !okStatuses.includes(res.status)) throw new AgentError(await friendlyError(res));
  return res.json();
}

export function askAgent(sessionId: string, message: string) {
  return post<ChatResult>(CHAT_API_URL, { sessionId, message });
}

/** Confirm or cancel a proposed email. A 429 here still carries a normal {status, message} body. */
export function decideAction(sessionId: string, actionId: string, decision: "confirm" | "cancel") {
  return post<ActionResult>(ACTION_API_URL, { sessionId, actionId, decision }, [429]);
}

/** mailto: link for draft mode, addressed to Arslan with subject and body filled in. */
export function mailtoFor(d: EmailDetails) {
  const signature = [d.senderName, d.company, d.senderEmail].filter(Boolean).join("\n");
  const body = `${d.message}\n\n${signature}`;
  return `mailto:${site.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(body)}`;
}
