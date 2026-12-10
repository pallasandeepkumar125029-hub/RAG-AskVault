# AskVault — Grounded AI Knowledge Assistant

AskVault is a full-stack Retrieval-Augmented Generation (RAG) knowledge assistant built with **Next.js (App Router)**, **Tailwind CSS**, and the official **Google Gemini SDK (`@google/genai`)**.

## Features

- **Gemini-Inspired UI:** Crisp canvas with soft slate-blue surfaces, collapsible sidebar, prompt suggestion cards, Markdown answers, copy action, and an interactive **Sources Retrieved (Top 3 Chunks)** inspection accordion.
- **Grounded Knowledge Vault:** Indexed NovaTech Systems internal policies and engineering guides (`lib/knowledgeBase.js`) with a source-text modal preview.
- **Real RAG Pipeline (`lib/rag.js`):** Overlapping semantic chunking (`chunkText`), vector embeddings via `gemini-embedding-001` with in-memory caching and TF-IDF fallback, and cosine similarity Top-3 retrieval.
- **Custom Session Notes:** Add custom text or Markdown notes at runtime via `"Add Custom Note"` to chunk and index them into your active session immediately.
- **Strict Grounding & Refusal (`app/api/chat/route.js`):** Server-side `GEMINI_API_KEY` enforcement, input validation (`1–2,000` chars), and few-shot system instructions for `gemini-2.5-flash` (with fallback to `gemini-3.5-flash-lite`).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Add your Google AI Studio API key in `.env.local`:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_key_here
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
