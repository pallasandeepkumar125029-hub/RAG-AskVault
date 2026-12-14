import { GoogleGenAI } from "@google/genai";
import { KNOWLEDGE_BASE_DOCUMENTS } from "./knowledgeBase";

const EMBEDDING_MODEL = "gemini-embedding-001";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "he", "how", "in", "is", "it", "its", "of", "on", "or", "that", "the", "this",
  "to", "was", "were", "what", "when", "where", "which", "who", "will", "with",
  "you", "your", "can", "do", "does", "did", "about", "into", "if", "any", "all",
]);

/**
 * Splits a document's text into overlapping semantic chunks while preserving metadata.
 * @param {string} text
 * @param {number} chunkSize
 * @param {number} overlap
 * @param {object} metadata
 */
export function chunkText(text, chunkSize = 450, overlap = 80, metadata = {}) {
  const cleaned = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!cleaned) return [];

  const safeOverlap = Math.min(Math.max(0, overlap), Math.floor(chunkSize / 2));
  const chunks = [];
  let start = 0;
  let chunkIndex = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);

    // Snap the end index to a clean paragraph, sentence, or whitespace boundary when not at EOF.
    if (end < cleaned.length) {
      const windowStart = Math.max(start + Math.floor(chunkSize * 0.55), start + 1);
      const slice = cleaned.slice(windowStart, end);

      const paragraphBreak = slice.lastIndexOf("\n\n");
      const lineBreak = slice.lastIndexOf("\n");
      const sentenceBreak = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("? "), slice.lastIndexOf("! "));
      const spaceBreak = slice.lastIndexOf(" ");

      if (paragraphBreak !== -1) {
        end = windowStart + paragraphBreak + 2;
      } else if (lineBreak !== -1) {
        end = windowStart + lineBreak + 1;
      } else if (sentenceBreak !== -1) {
        end = windowStart + sentenceBreak + 2;
      } else if (spaceBreak !== -1) {
        end = windowStart + spaceBreak + 1;
      }
    }

    const content = cleaned.slice(start, end).trim();
    if (content) {
      chunks.push({
        id: `${metadata.docId || "doc"}-chunk-${chunkIndex}`,
        docId: metadata.docId || "doc",
        title: metadata.title || "Untitled Document",
        sidebarLabel: metadata.sidebarLabel || metadata.title || "Untitled Document",
        category: metadata.category || "General",
        isCustom: Boolean(metadata.isCustom),
        chunkIndex,
        content,
      });
      chunkIndex += 1;
    }

    if (end >= cleaned.length) break;

    let nextStart = Math.max(0, end - safeOverlap);
    // Align nextStart to a word boundary so chunks don't start mid-word.
    if (nextStart > start && nextStart < cleaned.length) {
      const prevChar = cleaned[nextStart - 1];
      if (prevChar && !/\s/.test(prevChar)) {
        const nextSpace = cleaned.indexOf(" ", nextStart);
        if (nextSpace !== -1 && nextSpace < end) {
          nextStart = nextSpace + 1;
        }
      }
    }

    // Guarantee strict forward progress.
    if (nextStart <= start) {
      nextStart = end;
    }
    start = nextStart;
  }

  return chunks;
}

/**
 * Computes cosine similarity between two numeric vectors.
 * @param {number[]} vecA
 * @param {number[]} vecB
 * @returns {number}
 */
export function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;
  return dot / denominator;
}

function getCacheStore() {
  if (!globalThis.__novatechRagCache) {
    globalThis.__novatechRagCache = {
      baseChunksWithEmbeddings: null,
      customDocEmbeddings: new Map(),
    };
  }
  return globalThis.__novatechRagCache;
}

function hashDocument(doc) {
  const str = `${doc.id}::${doc.title}::${doc.content}`;
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Generates dense vector embeddings using @google/genai gemini-embedding-001.
 * Processes texts in small batches for reliability.
 */
async function embedTextsWithGemini(ai, texts) {
  if (!texts.length) return [];

  const vectors = [];
  const batchSize = 16;

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: batch,
    });

    if (Array.isArray(response?.embeddings) && response.embeddings.length === batch.length) {
      for (const item of response.embeddings) {
        if (!Array.isArray(item?.values)) {
          throw new Error("Invalid embedding payload returned by Gemini API.");
        }
        vectors.push(item.values);
      }
    } else if (Array.isArray(response?.embedding?.values) && batch.length === 1) {
      vectors.push(response.embedding.values);
    } else {
      throw new Error("Unexpected embedding response shape from Gemini API.");
    }
  }

  return vectors;
}

/**
 * Tokenizes text into normalized unigrams and code identifiers for TF-IDF fallback.
 */
function tokenize(text) {
  const matches = String(text || "")
    .toLowerCase()
    .match(/[a-z0-9_#-]{2,}/g);

  if (!matches) return [];
  return matches.filter((token) => !STOP_WORDS.has(token));
}

/**
 * Lightweight TF-IDF cosine scorer used only if the embedding endpoint is temporarily throttled.
 */
function scoreChunksWithTfIdf(query, chunks) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return chunks.map((chunk) => ({ ...chunk, score: 0 }));
  }

  const docCount = chunks.length;
  const docTokensList = chunks.map((c) => tokenize(`${c.title} ${c.content}`));
  const df = new Map();

  for (const tokens of docTokensList) {
    const unique = new Set(tokens);
    for (const token of unique) {
      df.set(token, (df.get(token) || 0) + 1);
    }
  }

  const buildTfIdfVector = (tokens) => {
    const tf = new Map();
    for (const token of tokens) {
      tf.set(token, (tf.get(token) || 0) + 1);
    }
    const vec = new Map();
    let normSq = 0;
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((docCount + 1) / ((df.get(term) || 0) + 1)) + 1;
      const weight = (1 + Math.log(count)) * idf;
      vec.set(term, weight);
      normSq += weight * weight;
    }
    return { vec, norm: Math.sqrt(normSq) };
  };

  const queryVec = buildTfIdfVector(queryTokens);

  return chunks.map((chunk, idx) => {
    const docVec = buildTfIdfVector(docTokensList[idx]);
    if (queryVec.norm === 0 || docVec.norm === 0) {
      return { ...chunk, score: 0 };
    }

    let dot = 0;
    for (const [term, weight] of queryVec.vec.entries()) {
      if (docVec.vec.has(term)) {
        dot += weight * docVec.vec.get(term);
      }
    }

    const score = dot / (queryVec.norm * docVec.norm);
    return { ...chunk, score: Math.max(0, Math.min(1, score)) };
  });
}

function buildBaseChunks() {
  return KNOWLEDGE_BASE_DOCUMENTS.flatMap((doc) =>
    chunkText(doc.content, 450, 80, {
      docId: doc.id,
      title: doc.title,
      sidebarLabel: doc.sidebarLabel,
      category: doc.category,
      isCustom: false,
    })
  );
}

function buildCustomChunks(customDocuments = []) {
  return (Array.isArray(customDocuments) ? customDocuments : [])
    .filter((doc) => doc && typeof doc.content === "string" && doc.content.trim().length > 0)
    .map((doc) => {
      const safeDoc = {
        id: String(doc.id || `custom-${hashDocument(doc)}`),
        title: String(doc.title || "Custom Session Note").trim().slice(0, 120),
        content: doc.content.trim().slice(0, 12000),
      };
      return {
        doc: safeDoc,
        hash: hashDocument(safeDoc),
        chunks: chunkText(safeDoc.content, 450, 80, {
          docId: safeDoc.id,
          title: safeDoc.title,
          sidebarLabel: safeDoc.title,
          category: "Custom Note",
          isCustom: true,
        }),
      };
    });
}

function resolveServerApiKey(passedKey) {
  return (
    passedKey ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();
}

/**
 * Indexes a custom note into the active server cache (when available) and returns chunk stats.
 */
export async function indexCustomDocument({ doc, apiKey: passedKey }) {
  const apiKey = resolveServerApiKey(passedKey);
  const parsed = buildCustomChunks([doc]);
  if (!parsed.length || !parsed[0].chunks.length) {
    throw new Error("Document content is empty after formatting.");
  }

  const entry = parsed[0];
  const cache = getCacheStore();

  if (apiKey && !cache.customDocEmbeddings.has(entry.hash)) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const embeddings = await embedTextsWithGemini(
        ai,
        entry.chunks.map((c) => `${c.title}\n\n${c.content}`)
      );
      const chunksWithVec = entry.chunks.map((chunk, idx) => ({
        ...chunk,
        embedding: embeddings[idx],
      }));
      cache.customDocEmbeddings.set(entry.hash, chunksWithVec);
      return {
        chunkCount: chunksWithVec.length,
        mode: EMBEDDING_MODEL,
      };
    } catch {
      return {
        chunkCount: entry.chunks.length,
        mode: "tfidf-fallback",
      };
    }
  }

  return {
    chunkCount: entry.chunks.length,
    mode: EMBEDDING_MODEL,
  };
}

/**
 * Retrieves the top-K most relevant chunks for a user query using Gemini embeddings
 * and cosine similarity, with automatic TF-IDF fallback if embedding quota throttles.
 */
export async function retrieveRelevantChunks({
  query,
  apiKey: passedKey,
  customDocuments = [],
  topK = 3,
}) {
  const apiKey = resolveServerApiKey(passedKey);
  const cache = getCacheStore();
  const parsedCustom = buildCustomChunks(customDocuments);

  try {
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY for embeddings.");
    }
    const ai = new GoogleGenAI({ apiKey });

    // 1. Ensure base knowledge base embeddings are cached in server memory.
    if (!cache.baseChunksWithEmbeddings) {
      const baseChunks = buildBaseChunks();
      const baseEmbeddings = await embedTextsWithGemini(
        ai,
        baseChunks.map((c) => `${c.title}\n\n${c.content}`)
      );
      cache.baseChunksWithEmbeddings = baseChunks.map((chunk, idx) => ({
        ...chunk,
        embedding: baseEmbeddings[idx],
      }));
    }

    // 2. Embed any uncached custom session documents.
    const customChunksWithEmbeddings = [];
    for (const entry of parsedCustom) {
      if (cache.customDocEmbeddings.has(entry.hash)) {
        customChunksWithEmbeddings.push(...cache.customDocEmbeddings.get(entry.hash));
      } else {
        const embeddings = await embedTextsWithGemini(
          ai,
          entry.chunks.map((c) => `${c.title}\n\n${c.content}`)
        );
        const embedded = entry.chunks.map((chunk, idx) => ({
          ...chunk,
          embedding: embeddings[idx],
        }));
        cache.customDocEmbeddings.set(entry.hash, embedded);
        customChunksWithEmbeddings.push(...embedded);
      }
    }

    // 3. Embed the incoming user query.
    const [queryEmbedding] = await embedTextsWithGemini(ai, [query]);

    // 4. Score all chunks with cosine similarity and return Top K.
    const allChunks = [...cache.baseChunksWithEmbeddings, ...customChunksWithEmbeddings];
    const scored = allChunks
      .map(({ embedding, ...chunk }) => ({
        ...chunk,
        score: Math.max(0, Math.min(1, cosineSimilarity(queryEmbedding, embedding))),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return {
      sources: scored,
      retrievalMode: EMBEDDING_MODEL,
    };
  } catch (err) {
    // Fallback to lightweight TF-IDF scoring if embedding API throttles or errors transiently.
    console.warn("[RAG] Falling back to TF-IDF retrieval:", err?.message || err);
    const allRawChunks = [
      ...buildBaseChunks(),
      ...parsedCustom.flatMap((entry) => entry.chunks),
    ];

    const scored = scoreChunksWithTfIdf(query, allRawChunks)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return {
      sources: scored,
      retrievalMode: "tfidf-fallback",
    };
  }
}
