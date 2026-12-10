"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, FileText, Layers } from "lucide-react";

function getShortDocTitle(source) {
  const label = source.sidebarLabel || source.title || "Source";
  return label.replace(/^\d+\.\s*/, "");
}

export default function SourcesAccordion({ sources = [] }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!Array.isArray(sources) || sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-3">
      {/* Interactive Sources Pill Bar */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="group flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] px-3.5 py-2.5 text-left transition-all hover:border-[#C7D2FE] hover:bg-[#F0F4F9] cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F1F1F]">
            <Layers className="h-3.5 w-3.5 text-[#6366F1]" />
            Sources Retrieved (Top {sources.length} Chunks)
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {sources.map((src, idx) => {
              const pct = Math.round((src.score || 0) * 100);
              return (
                <span
                  key={src.id || idx}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E3E8EE] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#444746]"
                >
                  <span className="truncate max-w-[150px]">
                    {getShortDocTitle(src)}
                  </span>
                  <span className="text-[#444746]/50">•</span>
                  <span className="text-[#6366F1] font-semibold">
                    {pct}% match
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#444746] group-hover:text-[#1F1F1F] shrink-0">
          <span>{isExpanded ? "Hide chunks" : "Inspect"}</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {/* Expanded Retrieved Chunks */}
      {isExpanded && (
        <div className="mt-2 space-y-2 animate-fade-in-up">
          {sources.map((src, idx) => {
            const pct = Math.round((src.score || 0) * 100);
            return (
              <div
                key={src.id || idx}
                className="rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1F]">
                    <FileText className="h-3.5 w-3.5 text-[#4285F4]" />
                    <span>{src.title}</span>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-[#6366F1]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#6366F1]">
                    Chunk #{idx + 1} • {pct}% similarity
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#444746]">
                  {src.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
