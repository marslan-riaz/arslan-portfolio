import "dotenv/config";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const config = {
  port: Number(process.env.PORT) || 4000,
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((o) => o.trim()),

    gemini: {
      apiKey: process.env.GEMINI_API_KEY,
      // chatModel: process.env.GEMINI_CHAT_MODEL || "gemini-2.0-flash",
      chatModel: process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite", // higher free-tier quota than 2.5-flash (20/day)
      embeddingModel: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001",
      embeddingDim: 768, // gemini-embedding-001, truncated via outputDimensionality
      temperature: 0.4,
      maxOutputTokens: 800,
      maxHistoryTurns: 6, // chat turns kept per session
    },

  vectorStore: {
    // JSON file holding the embedded knowledge base (built by `npm run ingest`)
    path: process.env.VECTOR_INDEX_PATH
      ? resolve(process.env.VECTOR_INDEX_PATH)
      : resolve(__dirname, "../data/vectors.json"),
  },

  agent: {
    maxSteps: 5,               // model ↔ tool round-trips per message
    maxOutputTokens: 2048,
    actionTtlMinutes: 15,      // how long a proposed action waits for confirmation
    perSession: { email: 1 },
    perDay: {
      email: Number(process.env.AGENT_MAX_EMAILS_PER_DAY) || 20,
    },
  },

  // Who the agent contacts. Actions only ever reach the owner, never third parties.
  owner: {
    name: process.env.OWNER_NAME || "Arslan",
    email: process.env.OWNER_EMAIL || "",
    // First month in production (YYYY-MM). Keep in sync with careerStart in frontend/src/data/site.json.
    careerStart: process.env.CAREER_START || "2017-09",
  },

  // Email via Resend (preferred when RESEND_API_KEY is set), otherwise SMTP.
  resend: {
    apiKey: process.env.RESEND_API_KEY || "",
    // onboarding@resend.dev works without a domain, but only delivers to your Resend account's own email.
    from: process.env.RESEND_FROM || "Portfolio Agent <onboarding@resend.dev>",
  },

  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 465,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.MAIL_FROM || process.env.SMTP_USER || "",
  },


  rag: {
    topK: 20,//5,            // chunks retrieved per question
    minScore: 0.35,     // similarity threshold
    maxHistoryTurns: 6, // chat turns kept per session
  },
};

export function assertConfig() {
  if (!config.gemini.apiKey) {
    throw new Error("GEMINI_API_KEY is missing. Copy .env.example to .env and fill it in.");
  }
}
