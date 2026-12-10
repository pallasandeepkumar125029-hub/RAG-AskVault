"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Check, AlertCircle } from "lucide-react";
import SparkleIcon from "./SparkleIcon";
import SourcesAccordion from "./SourcesAccordion";

export default function ChatMessage({ message }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API might be unavailable in restricted contexts
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-fade-in-up">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-3xl bg-[#F0F4F9] px-5 py-3 text-[15px] leading-relaxed text-[#1F1F1F] whitespace-pre-wrap break-words">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.isError) {
    return (
      <div className="flex items-start gap-3.5 animate-fade-in-up">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 border border-red-200 text-red-600">
          <AlertCircle className="h-4 w-4" />
        </div>
        <div className="flex-1 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-800">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3.5 animate-fade-in-up">
      {/* Assistant Sparkle Avatar */}
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E3E8EE] bg-[#F8FAFD]">
        <SparkleIcon size={18} />
      </div>

      {/* Assistant Body */}
      <div className="min-w-0 flex-1">
        <div className="text-[15px] leading-relaxed text-[#1F1F1F]">
          <ReactMarkdown
            components={{
              p: ({ children }) => (
                <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="mb-3 ml-5 list-disc space-y-1.5 last:mb-0">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-3 ml-5 list-decimal space-y-1.5 last:mb-0">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-[#1F1F1F]">
                  {children}
                </strong>
              ),
              code: ({ children }) => (
                <code className="rounded-md bg-[#F0F4F9] px-1.5 py-0.5 font-mono text-[13px] text-[#1F1F1F] border border-[#E3E8EE]">
                  {children}
                </code>
              ),
              pre: ({ children }) => (
                <pre className="my-3 overflow-x-auto rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] p-3.5 font-mono text-[13px] text-[#1F1F1F]">
                  {children}
                </pre>
              ),
              h3: ({ children }) => (
                <h3 className="mt-4 mb-1.5 text-base font-semibold text-[#1F1F1F]">
                  {children}
                </h3>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-3 border-l-2 border-[#6366F1] pl-3.5 text-[#444746]">
                  {children}
                </blockquote>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Actions row: Copy Answer */}
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[#444746] hover:bg-[#F0F4F9] hover:text-[#1F1F1F] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Answer</span>
              </>
            )}
          </button>
        </div>

        {/* Verifiable RAG Source Citations Accordion */}
        <SourcesAccordion sources={message.sources} />
      </div>
    </div>
  );
}
