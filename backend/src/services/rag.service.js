import { embedQuery } from "./gemini.service.js";
import { searchSimilar } from "./vectorStore.service.js";
import { rerankChunks } from "../utils/reranker.js";

/**
 * Retrieval half of RAG: embed the query, pull candidates from the vector
 * index, then rerank with Cohere. Used by the agent's `search_portfolio` tool.
 */
export async function retrieveContext(query) {
  const queryVector = await embedQuery(query);
  const candidates = await searchSimilar(queryVector);
  return rerankChunks(query, candidates, 6);
}
