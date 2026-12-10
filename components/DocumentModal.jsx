"use client";

import { useEffect } from "react";
import { X, FileText, Calendar, User, Tag } from "lucide-react";

export default function DocumentModal({ document, onClose }) {
  useEffect(() => {
    if (!document) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [document, onClose]);

  if (!document) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-modal-title"
    >
      <div
        className="animate-fade-in-up flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#E3E8EE] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E3E8EE] bg-[#F8FAFD] px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#6366F1]">
              <FileText className="h-3.5 w-3.5" />
              <span>{document.category || "Indexed Source Document"}</span>
            </div>
            <h2
              id="doc-modal-title"
              className="mt-1 text-lg font-semibold text-[#1F1F1F] leading-snug"
            >
              {document.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#444746]">
              {document.lastUpdated && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Updated {document.lastUpdated}
                </span>
              )}
              {document.owner && (
                <span className="inline-flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {document.owner}
                </span>
              )}
              {document.isCustom && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#6366F1]/10 px-2 py-0.5 font-medium text-[#6366F1]">
                  <Tag className="h-3 w-3" />
                  Session Note
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document preview"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#444746] hover:bg-[#E3E8EE] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Raw Source Text */}
        <div className="flex-1 overflow-y-auto px-6 py-5 bg-white">
          <div className="rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] p-5">
            <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed text-[#1F1F1F]">
              {document.content}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-[#E3E8EE] bg-[#F8FAFD] px-6 py-3">
          <span className="text-xs text-[#444746]">
            Verbatim ground-truth source indexed in the knowledge base
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#1F1F1F] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#333333] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
