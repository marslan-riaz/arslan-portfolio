import express from "express";
import cors from "cors";
import { config, assertConfig } from "./config.js";
import { indexSize } from "./services/vectorStore.service.js";
import { emailConfigured, callConfigured } from "./services/notify.service.js";
import chatRoutes from "./routes/chat.routes.js";
import triageRoutes from "./routes/triage.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

assertConfig();

const app = express();

// Normalize accidental double slashes (e.g. //api/chat from a trailing-slash API URL)
app.use((req, _res, next) => {
  if (req.url.includes("//")) {
    req.url = req.url.replace(/\/{2,}/g, "/");
  }
  next();
});

app.use(
  cors({
    origin: config.corsOrigins,
    methods: ["GET", "POST"],
  })
);
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", chatRoutes);
app.use("/api", triageRoutes);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`✓ RAG backend running on http://localhost:${config.port}`);
  console.log(`  Vector index: ${config.vectorStore.path} (${indexSize()} chunks)`);
  console.log(`  Agent actions: email ${emailConfigured() ? "sent by server" : "drafted for the visitor to send"}, calls ${callConfigured() ? "enabled" : "off (offers an email instead)"}`);
  console.log(`  Models: ${config.gemini.chatModel} + ${config.gemini.embeddingModel}`);
});
