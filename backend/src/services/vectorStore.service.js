/**
 * Tiny file-backed vector store.
 *
 * The knowledge base is small (tens of chunks), so vectors live in a JSON file
 * committed with the backend and are searched in memory with cosine similarity.
 * No external service, no API key, nothing that can expire.
 */
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "../config.js";

let cache = null; // { mtimeMs, points: [{ text, source, vector, norm }] }

function norm(v) {
  let s = 0;
  for (let i = 0; i < v.length; i++) s += v[i] * v[i];
  return Math.sqrt(s);
}

/** Overwrite the index file with a fresh set of points: [{ vector, text, source }]. */
export function saveIndex(points) {
  const { path } = config.vectorStore;
  mkdirSync(dirname(path), { recursive: true });
  const data = {
    model: config.gemini.embeddingModel,
    dim: config.gemini.embeddingDim,
    createdAt: new Date().toISOString(),
    points: points.map(({ text, source, vector }) => ({ text, source, vector })),
  };
  writeFileSync(path, JSON.stringify(data));
  cache = null;
}

/** Load the index, reloading automatically if the file changed (e.g. after `npm run ingest`). */
function loadIndex() {
  const { path } = config.vectorStore;
  if (!existsSync(path)) {
    throw new Error(`Vector index not found at ${path}. Run "npm run ingest" first.`);
  }
  const { mtimeMs } = statSync(path);
  if (cache && cache.mtimeMs === mtimeMs) return cache.points;

  const data = JSON.parse(readFileSync(path, "utf8"));
  if (data.dim !== config.gemini.embeddingDim || data.model !== config.gemini.embeddingModel) {
    console.warn(
      `⚠ Vector index was built with ${data.model} (${data.dim}d) but config uses ` +
        `${config.gemini.embeddingModel} (${config.gemini.embeddingDim}d). Re-run "npm run ingest".`
    );
  }
  const points = data.points.map((p) => ({ ...p, norm: norm(p.vector) }));
  cache = { mtimeMs, points };
  return points;
}

/** Number of chunks in the index (0 if not built yet). */
export function indexSize() {
  try {
    return loadIndex().length;
  } catch {
    return 0;
  }
}

/** Search for the most relevant chunks for a query vector. */
export async function searchSimilar(vector, topK = config.rag.topK) {
  const points = loadIndex();
  const qNorm = norm(vector) || 1;

  const scored = points.map((p) => {
    let dot = 0;
    for (let i = 0; i < vector.length; i++) dot += vector[i] * p.vector[i];
    return { text: p.text, source: p.source, score: dot / (qNorm * (p.norm || 1)) };
  });

  return scored
    .filter((r) => r.score >= config.rag.minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
