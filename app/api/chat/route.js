import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { retrieveRelevantChunks } from "@/lib/rag";

const MAX_QUERY_LENGTH = 2000;
const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const REFUSAL_MESSAGE =
  "I don't have information about that in the NovaTech knowledge base. Please check the indexed documents in the sidebar or ask a question related to our policies and engineering guides.";

const SYSTEM_INSTRUCTION = `You are the NovaTech Systems Internal Knowledge Assistant. Your sole responsibility is to answer employee questions accurately using ONLY the retrieved internal documentation provided inside <retrieved_context>.

STRICT GROUNDING RULES:
1. Answer strictly and exclusively using the facts stated in <retrieved_context>. NEVER rely on outside world knowledge, general training data, or unstated assumptions.
2. Always cite the relevant document title inline in your answer (for example: "According to the **NovaTech Leave & Hybrid Work Policy (2026)**, ...").
3. Preserve exact numbers, timelines, error codes, email addresses, Slack channels, and portal names from the context.
4. Format answers clearly using clean Markdown (short paragraphs, bullet points, or bold highlights for key values) while remaining concise and helpful.
5. If <retrieved_context> does NOT contain the answer to the user's question—even if you know the answer from general world knowledge—you MUST refuse and reply verbatim with:
${REFUSAL_MESSAGE}

FEW-SHOT EXAMPLES:

<example_1>
<retrieved_context>
[Source 1 | Document: NovaTech Leave & Hybrid Work Policy (2026) | Similarity: 88%]
To protect deep-focus engineering and technical writing time, NovaTech enforces "Quiet Fridays": no internal recurring or ad-hoc meetings may be scheduled after 1:00 PM IST on Fridays. External customer escalations and Sev-1 incident war rooms are the only permitted exceptions.
</retrieved_context>
User Question: Can I schedule a sprint retrospective at 3:00 PM on Friday?
Assistant Answer:
No. According to the **NovaTech Leave & Hybrid Work Policy (2026)**, NovaTech enforces **Quiet Fridays**, which prohibits scheduling any internal recurring or ad-hoc meetings after **1:00 PM IST** on Fridays. The only permitted exceptions are external customer escalations and Sev-1 incident war rooms.
</example_1>

<example_2>
<retrieved_context>
[Source 1 | Document: Project Phoenix Deployment & Engineering Guide | Similarity: 91%]
- ERR_PHX_409: Database schema lock conflict encountered during a zero-downtime PostgreSQL migration. Cause: long-running analytical query blocking an ALTER TABLE lock. Resolution: inspect pg_stat_activity and terminate stale blockers or run "phx-ctl db unlock --tx <pid>" before retrying migration.
</retrieved_context>
User Question: What does ERR_PHX_409 mean and how do we fix it?
Assistant Answer:
According to the **Project Phoenix Deployment & Engineering Guide**, **\`ERR_PHX_409\`** indicates a **database schema lock conflict** during a zero-downtime PostgreSQL migration, typically caused by a long-running analytical query blocking an \`ALTER TABLE\` lock.

To resolve it:
- Inspect \`pg_stat_activity\` and terminate stale blocking queries, or
- Run \`phx-ctl db unlock --tx <pid>\` before retrying the migration.
</example_2>

<example_3>
<retrieved_context>
[Source 1 | Document: Equipment, Learning & Travel Stipends | Similarity: 41%]
Every employee is granted an ₹18,000 annual Learning & Certification Wallet per fiscal year (April 1 to March 31).
</retrieved_context>
User Question: Who won the 2023 Cricket World Cup?
Assistant Answer:
${REFUSAL_MESSAGE}
</example_3>`;

function formatRetrievedContext(sources) {
  return sources
    .map((src, index) => {
      const pct = Math.round((src.score || 0) * 100);
      return `[Source ${index + 1} | Document: ${src.title} | Similarity: ${pct}%]\n${src.content}`;
    })
    .join("\n\n---\n\n");
}

function extractResponseText(response) {
  if (typeof response?.text === "string" && response.text.trim()) {
    return response.text.trim();
  }
  const parts = response?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    const joined = parts
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("")
      .trim();
    if (joined) return joined;
  }
  return "";
}

async function generateGroundedAnswer({ apiKey, query, sources }) {
  const ai = new GoogleGenAI({ apiKey });
  const contextBlock = formatRetrievedContext(sources);

  const userPrompt = `<retrieved_context>
${contextBlock}
</retrieved_context>

User Question: ${query}`;

  const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.1,
        },
      });

      const text = extractResponseText(response);
      if (text) {
        return { text, model };
      }
      lastError = new Error(`Model ${model} returned an empty response.`);
    } catch (err) {
      lastError = err;
      console.warn(`[Chat API] Model ${model} failed:`, err?.message || err);
    }
  }

  throw lastError || new Error("Failed to generate a response from Gemini.");
}

const PLACEHOLDER_KEYS = new Set([
  "your_google_ai_studio_key_here",
  "PASTE_YOUR_NEW_API_KEY_HERE",
]);

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    return NextResponse.json(
      {
        error:
          "Server configuration error: GEMINI_API_KEY is missing or unconfigured. Please set a valid Google AI Studio key in .env.local.",
      },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request payload." },
      { status: 400 }
    );
  }

  const rawQuery = body?.query;
  if (typeof rawQuery !== "string" || rawQuery.trim().length === 0) {
    return NextResponse.json(
      { error: "Query cannot be empty. Please ask a question." },
      { status: 400 }
    );
  }

  if (rawQuery.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      {
        error: `Query exceeds the ${MAX_QUERY_LENGTH.toLocaleString()}-character limit.`,
      },
      { status: 400 }
    );
  }

  const query = rawQuery.trim();
  const customDocuments = Array.isArray(body?.customNotes)
    ? body.customNotes
    : Array.isArray(body?.customDocuments)
    ? body.customDocuments
    : [];

  try {
    const { sources, retrievalMode } = await retrieveRelevantChunks({
      query,
      apiKey,
      customDocuments,
      topK: 3,
    });

    const topScore = sources[0]?.score ?? 0;
    const minThreshold = retrievalMode === "tfidf-fallback" ? 0.08 : 0.38;

    const formattedSources = sources.map((src) => ({
      id: src.id,
      docId: src.docId,
      title: src.title,
      sidebarLabel: src.sidebarLabel,
      content: src.content,
      score: Number((src.score || 0).toFixed(4)),
      isCustom: Boolean(src.isCustom),
    }));

    if (sources.length === 0 || topScore < minThreshold) {
      return NextResponse.json({
        answer: REFUSAL_MESSAGE,
        sources: formattedSources,
      });
    }

    const { text } = await generateGroundedAnswer({
      apiKey,
      query,
      sources,
    });

    return NextResponse.json({
      answer: text,
      sources: formattedSources,
    });
  } catch (err) {
    console.error("[Chat API] Error:", err);
    const status = err?.status === 429 ? 429 : 500;
    const message =
      status === 429
        ? "The AI service is temporarily busy due to rate limits. Please wait a moment and try again."
        : "Unable to process your question right now. Please try again shortly.";

    return NextResponse.json({ error: message }, { status });
  }
}
