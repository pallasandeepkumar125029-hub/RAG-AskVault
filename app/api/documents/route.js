import { NextResponse } from "next/server";
import { KNOWLEDGE_BASE_DOCUMENTS } from "@/lib/knowledgeBase";
import { indexCustomDocument } from "@/lib/rag";

export async function GET() {
  return NextResponse.json({ documents: KNOWLEDGE_BASE_DOCUMENTS });
}

const PLACEHOLDER_KEYS = new Set([
  "your_google_ai_studio_key_here",
  "PASTE_YOUR_NEW_API_KEY_HERE",
]);

export async function POST(request) {
  const rawKey = process.env.GEMINI_API_KEY?.trim();
  const apiKey = rawKey && !PLACEHOLDER_KEYS.has(rawKey) ? rawKey : null;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request payload." },
      { status: 400 }
    );
  }

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const content = typeof body?.content === "string" ? body.content.trim() : "";

  if (!title || !content) {
    return NextResponse.json(
      { error: "Both a document title and note content are required." },
      { status: 400 }
    );
  }

  if (content.length > 12000) {
    return NextResponse.json(
      { error: "Custom note content cannot exceed 12,000 characters." },
      { status: 400 }
    );
  }

  const doc = {
    id: `custom-${Date.now()}`,
    sidebarLabel: title.slice(0, 60),
    title: title.slice(0, 120),
    category: "Custom Note",
    lastUpdated: "Added this session",
    owner: "Session User",
    isCustom: true,
    content,
  };

  try {
    const stats = await indexCustomDocument({ doc, apiKey });
    return NextResponse.json({
      document: doc,
      chunkCount: stats.chunkCount,
    });
  } catch (err) {
    console.error("[Documents API] Error:", err);
    return NextResponse.json(
      { error: "Could not index the custom note. Please try again." },
      { status: 500 }
    );
  }
}
