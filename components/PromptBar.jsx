"use client";

import { useRef, useEffect } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";

const MAX_CHARS = 2000;

export default function PromptBar({
  value,
  onChange,
  onSend,
  onClear,
  isLoading,
  hasMessages,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value]);

  const charCount = value.length;
  const isOverLimit = charCount > MAX_CHARS;
  const isEmpty = value.trim().length === 0;
  const canSend = !isLoading && !isEmpty && !isOverLimit;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSend();
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 pt-2 bg-gradient-to-t from-white via-white to-white/0">
      <div className="rounded-3xl border border-[#E3E8EE] bg-[#F0F4F9] px-4 py-3 transition-all duration-200 focus-within:border-[#6366F1]/50 focus-within:bg-white focus-within:shadow-[0_4px_24px_rgba(99,102,241,0.10)] focus-within:ring-2 focus-within:ring-[#6366F1]/15">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about NovaTech docs..."
          aria-label="Ask anything about NovaTech docs"
          className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-[#1F1F1F] placeholder-[#444746]/70 focus:outline-none max-h-[168px]"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {hasMessages && (
              <button
                type="button"
                onClick={onClear}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[#444746] hover:bg-[#DDE3EA]/70 hover:text-[#1F1F1F] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Chat</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs tabular-nums ${
                isOverLimit
                  ? "font-semibold text-red-600"
                  : charCount > 1750
                  ? "font-medium text-amber-600"
                  : "text-[#444746]/75"
              }`}
            >
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>

            <button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              aria-label="Send message"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#4285F4] via-[#6366F1] to-[#9B72CB] text-white shadow-sm transition-all hover:scale-[1.03] hover:shadow-md disabled:opacity-35 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowUp className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-[#444746]/70">
        AskVault answers are grounded in your indexed knowledge vault. Verify source chunks below each response.
      </p>
    </div>
  );
}
