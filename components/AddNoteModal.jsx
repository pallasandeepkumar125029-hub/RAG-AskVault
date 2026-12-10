"use client";

import { useState, useEffect } from "react";
import { X, Upload, Sparkles, Loader2 } from "lucide-react";

export default function AddNoteModal({ isOpen, onClose, onAddNote }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (file.size > 100 * 1024) {
      setError("Please choose a text or markdown file smaller than 100 KB.");
      return;
    }

    try {
      const text = await file.text();
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
      setContent(text.slice(0, 12000));
    } catch {
      setError("Could not read the selected file.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      setError("Please provide both a note title and content.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          content: trimmedContent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to index custom note.");
      }

      onAddNote(data.document, data.chunkCount);
      setTitle("");
      setContent("");
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong while indexing your note.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-note-title"
    >
      <div
        className="animate-fade-in-up w-full max-w-lg overflow-hidden rounded-3xl border border-[#E3E8EE] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E3E8EE] bg-[#F8FAFD] px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#6366F1]" />
            <h2
              id="add-note-title"
              className="text-base font-semibold text-[#1F1F1F]"
            >
              Add Custom Note
            </h2>
          </div>
          <button
            type="button"
            onClick={() => !isSubmitting && onClose()}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#444746] hover:bg-[#E3E8EE] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="note-title"
              className="block text-xs font-medium text-[#444746] mb-1.5"
            >
              Document Title
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="e.g., Q2 Product Launch Checklist"
              className="w-full rounded-xl border border-[#E3E8EE] bg-[#F8FAFD] px-3.5 py-2.5 text-sm text-[#1F1F1F] placeholder-[#444746]/50 focus:border-[#6366F1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="note-content"
                className="block text-xs font-medium text-[#444746]"
              >
                Note Content
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6366F1] hover:text-[#4285F4] cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload .txt / .md</span>
                <input
                  type="file"
                  accept=".txt,.md,.markdown"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              id="note-content"
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={12000}
              placeholder="Paste policies, project notes, or specs here. It will be chunked and indexed into your active session immediately."
              className="w-full resize-none rounded-xl border border-[#E3E8EE] bg-[#F8FAFD] px-3.5 py-2.5 text-sm text-[#1F1F1F] placeholder-[#444746]/50 focus:border-[#6366F1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all"
            />
            <div className="mt-1 flex justify-end text-[11px] text-[#444746]/70">
              {content.length.toLocaleString()} / 12,000 characters
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-red-700 border border-red-200">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-full px-4 py-2 text-xs font-medium text-[#444746] hover:bg-[#F0F4F9] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !content.trim()}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4285F4] via-[#6366F1] to-[#9B72CB] px-5 py-2 text-xs font-medium text-white shadow-sm hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Indexing...</span>
                </>
              ) : (
                <span>Index Note</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
