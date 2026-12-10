"use client";

import {
  FileText,
  Plus,
  SquarePen,
  PanelLeftClose,
  Trash2,
} from "lucide-react";
import SparkleIcon from "./SparkleIcon";

export default function Sidebar({
  isOpen,
  onCloseMobile,
  onToggleDesktop,
  documents,
  customDocuments,
  onNewChat,
  onSelectDocument,
  onOpenAddNote,
  onRemoveCustomDocument,
}) {
  const sidebarContent = (
    <div className="flex h-full w-[260px] flex-col bg-[#F0F4F9] text-[#1F1F1F] border-r border-[#E3E8EE] pb-16">
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-3 pt-3.5 pb-2">
        <span className="inline-flex items-center gap-2 px-2 text-[15px] font-semibold tracking-tight text-[#1F1F1F]">
          <SparkleIcon size={18} />
          AskVault
        </span>
        <button
          type="button"
          onClick={onToggleDesktop}
          title="Collapse sidebar"
          className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-full text-[#444746] hover:bg-[#DDE3EA] transition-colors cursor-pointer"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          title="Close sidebar"
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full text-[#444746] hover:bg-[#DDE3EA] transition-colors cursor-pointer"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* New Chat Pill Button */}
      <div className="px-3 py-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2.5 rounded-full bg-[#E6ECF3] px-4 py-2.5 text-sm font-medium text-[#1F1F1F] hover:bg-[#DDE3EA] transition-colors cursor-pointer"
        >
          <SquarePen className="h-4 w-4 text-[#444746]" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Knowledge Base Documents Explorer */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        <div>
          <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#444746]/80">
            Knowledge Base ({documents.length})
          </div>
          <ul className="space-y-1">
            {documents.map((doc) => (
              <li key={doc.id}>
                <button
                  type="button"
                  onClick={() => onSelectDocument(doc)}
                  className="group flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] leading-snug text-[#1F1F1F] hover:bg-[#DDE3EA]/70 transition-colors cursor-pointer"
                >
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#444746] group-hover:text-[#4285F4] transition-colors" />
                  <span className="line-clamp-2 font-medium">
                    {doc.sidebarLabel}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Custom Session Notes */}
        <div>
          <div className="flex items-center justify-between px-2 pb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#444746]/80">
              Custom Notes ({customDocuments.length})
            </span>
          </div>

          {customDocuments.length > 0 ? (
            <ul className="space-y-1 mb-2">
              {customDocuments.map((doc) => (
                <li
                  key={doc.id}
                  className="group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 hover:bg-[#DDE3EA]/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDocument(doc)}
                    className="flex min-w-0 flex-1 items-start gap-2.5 text-left text-[13px] leading-snug text-[#1F1F1F] cursor-pointer"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                    <span className="truncate font-medium">{doc.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomDocument(doc.id)}
                    title="Remove custom note"
                    className="opacity-70 md:opacity-0 group-hover:opacity-100 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#444746] hover:bg-white hover:text-red-600 transition-all cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2.5 pb-2 text-xs text-[#444746]/75">
              Paste your own policy or note to query it alongside your indexed
              documents.
            </p>
          )}

          <button
            type="button"
            onClick={onOpenAddNote}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C7D0DC] bg-[#F8FAFD] px-3 py-2 text-xs font-medium text-[#1F1F1F] hover:border-[#6366F1] hover:bg-white transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#6366F1]" />
            <span>Add Custom Note</span>
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mx-3 mt-2 rounded-2xl border border-[#E3E8EE] bg-[#F8FAFD] px-3.5 py-3 text-[11px] text-[#444746]">
        <p className="font-semibold text-[#1F1F1F]">About Knowledge Vault</p>
        <p className="mt-0.5 text-[#444746]/85">
          Click any document to inspect source text.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible drawer */}
      <aside
        className={`hidden md:block shrink-0 overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "w-[260px]" : "w-0"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-200 ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-[260px] transform transition-transform duration-300 ease-out shadow-xl ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
