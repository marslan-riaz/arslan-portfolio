# Muhammad Arslan Riaz — Portfolio with an AI Agent

A corporate-professional portfolio built with **Next.js 14**, featuring a live **AI agent** (RAG search + email/phone actions) powered by an **Express.js** backend, **Google Gemini** and a file-based vector index.

```
arslan-portfolio/
├── frontend/                  Next.js 14 (App Router, TypeScript, Tailwind)
│   ├── src/data/              ★ ALL website content lives here — edit these JSON files only
│   │   ├── site.json          name, tagline, nav, contact, SEO
│   │   ├── profile.json       about text, stats, AI focus section
│   │   ├── skills.json        skill groups
│   │   ├── experience.json    jobs + education
│   │   └── projects.json      featured + more projects
│   ├── src/components/        one component per section
│   │   └── chat/ChatWidget.tsx  floating agent chat UI + confirmation cards
│   ├── src/lib/chatBus.ts     lets any button open the chat
│   └── public/                CV pdf, images
│
└── backend/                   Express agent API
    ├── src/
    │   ├── index.js           server entry
    │   ├── config.js          ★ all settings (models, topK, rate limits)
    │   ├── routes/            /api/chat, /api/chat/actions (rate-limited)
    │   ├── controllers/       request validation
    │   ├── services/
    │   │   ├── agent.service.js    function-calling loop, tools, confirmations
    │   │   ├── notify.service.js   email (SMTP) + phone calls (Twilio)
    │   │   ├── gemini.service.js   Gemini client + embeddings
    │   │   ├── vectorStore.service.js   file-backed vector store (data/vectors.json)
    │   │   └── rag.service.js      retrieval: embed → search → rerank
    │   ├── middleware/        error handler
    │   └── utils/chunker.js   text chunking
    ├── scripts/ingest.js      ★ builds the knowledge base
    └── knowledge/*.md         ★ extra free-text knowledge for the agent
```

## How the agent works

1. **Ingest** (`npm run ingest`): reads the *same JSON files that render the website* plus any markdown in `backend/knowledge/`, converts them to natural-language documents, chunks them, embeds each chunk with Gemini `text-embedding-004`, and writes the vectors to `backend/data/vectors.json` (commit this file — it ships with the backend).
2. **Ask**: the chat widget POSTs to `/api/chat`, which runs an **agent**: a Gemini function-calling loop (`backend/src/services/agent.service.js`) with three tools:
   - `search_portfolio`: RAG retrieval (Gemini embedding → cosine search → Cohere rerank). The agent answers only from what it returns.
   - `send_email_to_arslan`: emails the owner on a visitor's behalf (SMTP via nodemailer, Reply-To set to the visitor).
   - `request_phone_call`: phones the owner via Twilio and reads out the visitor's callback request, plus an email record.
3. **Confirm**: action tools never run on the model's say-so. The server stores a *proposed* action and the widget shows a confirmation card; only the visitor's Confirm click (`POST /api/chat/actions`) executes it. Actions can only ever reach the owner, are validated server-side, expire after 15 minutes, and are capped per conversation, per day and per IP. Without SMTP credentials the agent drafts the email instead and the visitor sends it from their own email app ("Open in email app" / Copy); without Twilio the call tool is hidden and the agent offers an email asking for a call back. Nothing is ever faked as sent.

Because the knowledge base is generated from the website's own data files, **updating your portfolio updates your agent** — just re-run the ingest script.

## Setup

### 1. Backend

No vector database to run: embeddings are stored in `backend/data/vectors.json` and searched in memory.

```bash
cd backend
npm install
cp .env.example .env       # add GEMINI_API_KEY; optionally OWNER_*/SMTP_*/TWILIO_* for live actions
npm run ingest             # build the knowledge base (run again after content changes)
npm run dev                # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # points to http://localhost:4000 by default
npm run dev                  # http://localhost:3000
```

## How to change things

| I want to change…            | Edit…                                            |
|------------------------------|--------------------------------------------------|
| Name, tagline, links, nav    | `frontend/src/data/site.json`                    |
| About text, stats, AI section| `frontend/src/data/profile.json`                 |
| Skills                       | `frontend/src/data/skills.json`                  |
| Jobs / education             | `frontend/src/data/experience.json`              |
| Projects                     | `frontend/src/data/projects.json`                |
| What the agent knows extra   | add `.md` files in `backend/knowledge/`          |
| Colors / fonts               | `frontend/tailwind.config.ts` + `src/app/layout.tsx` |
| LLM model, topK, rate limit  | `backend/src/config.js`                          |

**After any content change**, run `cd backend && npm run ingest` so the agent learns it.

## Deployment

- **Frontend** → Vercel (set `NEXT_PUBLIC_API_URL` to your backend URL).
- **Backend** → Railway / Render / a VPS / AWS. Set `GEMINI_API_KEY` and `CORS_ORIGINS=https://your-domain.com`.
- **Vector index** → commit `backend/data/vectors.json`; it deploys with the backend. Re-run `npm run ingest` and commit after content changes.

## API

`POST /api/chat`
```json
{ "message": "What AI projects has Arslan built?", "sessionId": "abc123" }
```
Response:
```json
{ "answer": "…", "sources": ["project: Portfolio AI Agent"], "steps": [{ "tool": "search_portfolio", "label": "…" }], "pendingAction": null }
```

`POST /api/chat/actions`
```json
{ "sessionId": "abc123", "actionId": "…", "decision": "confirm" }
```
Response: `{ "status": "done" | "cancelled" | "failed" | "expired", "message": "…" }`

`GET /health` → `{ "status": "ok" }`
