"use client";

import { useState, useRef, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  PanelLeftOpen,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { KNOWLEDGE_BASE_DOCUMENTS } from "@/lib/knowledgeBase";
import Sidebar from "@/components/Sidebar";
import SparkleIcon from "@/components/SparkleIcon";
import ChatMessage from "@/components/ChatMessage";
import PromptBar from "@/components/PromptBar";
import DocumentModal from "@/components/DocumentModal";
import AddNoteModal from "@/components/AddNoteModal";

const CUSTOM_NOTES_STORAGE_KEY = "askvault_custom_notes_v1";
const CUSTOM_NOTES_EVENT = "askvault-custom-notes-changed";

function subscribeCustomNotes(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CUSTOM_NOTES_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CUSTOM_NOTES_EVENT, handler);
  };
}

function getCustomNotesSnapshot() {
  try {
    return window.localStorage.getItem(CUSTOM_NOTES_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getCustomNotesServerSnapshot() {
  return "[]";
}

function writeCustomNotesToStorage(notes) {
  try {
    window.localStorage.setItem(CUSTOM_NOTES_STORAGE_KEY, JSON.stringify(notes));
    window.dispatchEvent(new Event(CUSTOM_NOTES_EVENT));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

const SUGGESTION_CARDS = [
  {
    query:
      "How many days of Flexi-Leave do employees get, and how much notice is needed?",
    category: "Leave & Hybrid Policy",
    isOutOfScope: false,
  },
  {
    query:
      "What is the Project Phoenix deployment freeze window and approval rule?",
    category: "Engineering & SRE",
    isOutOfScope: false,
  },
  {
    query:
      "How much is the annual home-office stipend and what receipts are required?",
    category: "Stipends & Expenses",
    isOutOfScope: false,
  },
  {
    query: "Who won the 2023 Cricket World Cup?",
    category: "Test out-of-scope refusal",
    isOutOfScope: true,
  },
];

export default function HomePage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");

  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const customNotesRaw = useSyncExternalStore(
    subscribeCustomNotes,
    getCustomNotesSnapshot,
    getCustomNotesServerSnapshot
  );

  const customDocuments = useMemo(() => {
    try {
      const parsed = JSON.parse(customNotesRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [customNotesRaw]);

  const messagesEndRef = useRef(null);
  const messageSeqRef = useRef(0);

  const nextMessageId = (prefix) => {
    messageSeqRef.current += 1;
    return `${prefix}-${messageSeqRef.current}`;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 3500);
  };

  const handleSendQuery = async (overrideText) => {
    const rawText = typeof overrideText === "string" ? overrideText : input;
    const trimmed = rawText.trim();
    if (!trimmed || isLoading || rawText.length > 2000) return;

    setErrorBanner("");

    const userMsg = {
      id: nextMessageId("user"),
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (typeof overrideText !== "string") {
      setInput("");
    }
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          customNotes: customDocuments,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to get a response right now. Please try again."
        );
      }

      const assistantMsg = {
        id: nextMessageId("assistant"),
        role: "assistant",
        content: data.answer,
        sources: Array.isArray(data.sources) ? data.sources : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const message =
        err?.message ||
        "Something went wrong while searching the knowledge base.";
      setErrorBanner(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (isLoading) return;
    setMessages([]);
    setInput("");
    setErrorBanner("");
  };

  const handleAddCustomNote = (doc, chunkCount) => {
    const updated = [doc, ...customDocuments];
    writeCustomNotesToStorage(updated);
    showToast(
      `Indexed "${doc.title}" (${chunkCount} ${
        chunkCount === 1 ? "chunk" : "chunks"
      }) into this session`
    );
  };

  const handleRemoveCustomDocument = (docId) => {
    const updated = customDocuments.filter((d) => d.id !== docId);
    writeCustomNotesToStorage(updated);
    if (selectedDoc?.id === docId) {
      setSelectedDoc(null);
    }
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white text-[#1F1F1F]">
      {/* Left Collapsible Drawer */}
      <Sidebar
        isOpen={isDesktopSidebarOpen || isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onToggleDesktop={() => setIsDesktopSidebarOpen(false)}
        documents={KNOWLEDGE_BASE_DOCUMENTS}
        customDocuments={customDocuments}
        onNewChat={handleClearChat}
        onSelectDocument={(doc) => {
          setSelectedDoc(doc);
          setIsMobileSidebarOpen(false);
        }}
        onOpenAddNote={() => {
          setIsAddNoteOpen(true);
          setIsMobileSidebarOpen(false);
        }}
        onRemoveCustomDocument={handleRemoveCustomDocument}
      />

      {/* Main Conversational Workspace */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-white">
        {/* Top Minimal Gemini-Style Header */}
        <header className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            {!isDesktopSidebarOpen && (
              <button
                type="button"
                onClick={() => setIsDesktopSidebarOpen(true)}
                title="Open sidebar"
                className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full text-[#444746] hover:bg-[#F0F4F9] transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="h-4.5 w-4.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              title="Open sidebar"
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full text-[#444746] hover:bg-[#F0F4F9] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4.5 w-4.5" />
            </button>

            <div className="flex items-center gap-2">
              <SparkleIcon size={20} />
              <span className="text-[17px] font-semibold tracking-tight text-[#1F1F1F]">
                AskVault
              </span>
            </div>
          </div>

          {toastMessage && (
            <div className="animate-fade-in-up inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="truncate max-w-[260px] sm:max-w-none">
                {toastMessage}
              </span>
            </div>
          )}
        </header>

        {/* Scrollable Conversational Stage */}
        <main className="flex-1 overflow-y-auto px-4">
          {!hasMessages ? (
            /* Welcome Hero State */
            <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center py-10 pb-36">
              <div className="animate-fade-in-up space-y-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] shadow-xs">
                  <SparkleIcon size={28} />
                </div>

                <h1 className="text-3xl sm:text-[34px] font-semibold tracking-tight text-[#1F1F1F] leading-tight">
                  <span className="bg-gradient-to-r from-[#4285F4] via-[#6366F1] to-[#9B72CB] bg-clip-text text-transparent">
                    AskVault
                  </span>{" "}
                  — ask anything about NovaTech&apos;s handbook &amp; engineering
                  docs.
                </h1>

                <p className="text-[15px] text-[#444746] leading-relaxed">
                  Your grounded knowledge vault assistant — answers are strictly
                  sourced from indexed documents with live citations.
                </p>
              </div>

              {/* 4 Interactive Prompt Suggestion Cards */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {SUGGESTION_CARDS.map((card, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSendQuery(card.query)}
                    className="group flex flex-col justify-between h-full min-h-[116px] p-4 rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] text-left transition-all duration-200 hover:border-[#6366F1]/40 hover:bg-[#F0F4F9] hover:shadow-sm cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <span className="text-[14px] font-medium leading-snug text-[#1F1F1F]">
                        {card.query}
                      </span>
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#444746]/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#6366F1]" />
                    </div>
                    <div className="mt-3 pt-1 flex items-center">
                      <span
                        className={`text-xs font-medium leading-none ${
                          card.isOutOfScope
                            ? "text-[#6366F1]"
                            : "text-[#444746]/80"
                        }`}
                      >
                        {card.category}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Message Stream */
            <div className="mx-auto max-w-3xl space-y-7 py-6 pb-36">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}

              {isLoading && (
                <div className="flex items-start gap-3.5 animate-fade-in-up">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E3E8EE] bg-[#F8FAFD]">
                    <SparkleIcon size={18} animated />
                  </div>
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#444746]">
                      <span>Searching indexed documents...</span>
                    </div>
                    <div className="space-y-2 max-w-md">
                      <div className="h-3 w-full rounded-full bg-[#F0F4F9] animate-pulse" />
                      <div className="h-3 w-4/5 rounded-full bg-[#F0F4F9] animate-pulse" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </main>

        {/* Floating Gemini-Style Bottom Prompt Bar & Dismissible Error Banner */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          {errorBanner && (
            <div className="pointer-events-auto mx-auto w-full max-w-3xl px-4 pb-2">
              <div
                role="alert"
                className="animate-fade-in-up flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800 shadow-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span className="break-words">{errorBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorBanner("")}
                  aria-label="Dismiss error"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className="pointer-events-auto">
            <PromptBar
              value={input}
              onChange={setInput}
              onSend={() => handleSendQuery()}
              onClear={handleClearChat}
              isLoading={isLoading}
              hasMessages={hasMessages}
            />
          </div>
        </div>
      </div>

      {/* Document Ground-Truth Preview Modal */}
      <DocumentModal
        document={selectedDoc}
        onClose={() => setSelectedDoc(null)}
      />

      {/* Custom Note Indexing Modal */}
      <AddNoteModal
        isOpen={isAddNoteOpen}
        onClose={() => setIsAddNoteOpen(false)}
        onAddNote={handleAddCustomNote}
      />
    </div>
  );
}
