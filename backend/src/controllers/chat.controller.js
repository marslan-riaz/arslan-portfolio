import { runAgent, confirmAction } from "../services/agent.service.js";

const sessionOf = (sessionId) =>
  typeof sessionId === "string" && sessionId.length > 0 && sessionId.length <= 64 ? sessionId : null;

export async function handleChat(req, res, next) {
  try {
    const { message, sessionId } = req.body || {};
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "A non-empty 'message' string is required." });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: "Message too long (max 1000 characters)." });
    }
    const result = await runAgent(sessionOf(sessionId) || "anonymous", message.trim());
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleAction(req, res, next) {
  try {
    const { sessionId, actionId, decision } = req.body || {};
    const session = sessionOf(sessionId);
    if (!session || typeof actionId !== "string" || !["confirm", "cancel"].includes(decision)) {
      return res.status(400).json({ error: "sessionId, actionId and decision ('confirm' | 'cancel') are required." });
    }
    res.json(await confirmAction(session, actionId, decision));
  } catch (err) {
    next(err);
  }
}
