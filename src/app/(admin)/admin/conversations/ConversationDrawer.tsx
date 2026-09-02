"use client";

import React, { useEffect, useState } from "react";
import { X, Bot, User, Trash2, RefreshCw, FileText, Search, ExternalLink, Paperclip } from "lucide-react";

interface ConversationDrawerProps {
  conversationId: string;
  onClose: () => void;
  onDeleted: () => void;
}

export function ConversationDrawer({ conversationId, onClose, onDeleted }: ConversationDrawerProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  async function loadConversation() {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/conversations/${conversationId}`);
      const json = await res.json();
      if (json.success) {
        setData(json.conversation);
      }
    } catch (err) {
      console.error("Failed to load conversation", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConversation();
  }, [conversationId]);

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this entire conversation history?")) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/admin/conversations/${conversationId}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        onDeleted();
        onClose();
      }
    } catch (err) {
      alert("Failed to delete conversation");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="bg-bg-1 border-l border-line w-full max-w-xl h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-4 border-b border-line flex items-center justify-between bg-bg-2">
          <div className="flex-1 min-w-0 mr-3">
            <h2 className="text-sm font-semibold text-fg-0 truncate">
              {data?.title || "Conversation Thread"}
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-fg-3 mt-0.5">
              <span>{data?.user?.email || "User"}</span>
              <span>·</span>
              <span className="font-mono text-accent">{data?.model || "model"}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-fg-3 hover:text-red-400 p-1.5 rounded-md transition-colors"
              title="Delete conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="text-fg-3 hover:text-fg-0 p-1.5 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Thread List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="p-12 text-center text-fg-3">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 opacity-50" />
              <p className="text-xs">Loading message logs...</p>
            </div>
          ) : !data || data.messages?.length === 0 ? (
            <div className="p-12 text-center text-fg-3 text-xs">
              No messages found in this conversation.
            </div>
          ) : (
            data.messages.map((m: any) => {
              const isAssistant = m.role === "assistant";
              return (
                <div
                  key={m.id}
                  className={`flex gap-3 text-xs ${isAssistant ? "bg-bg-2/50 -mx-4 px-4 py-3 border-y border-line/40" : ""}`}
                >
                  <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                    isAssistant ? "bg-accent/15 text-accent" : "bg-bg-3 text-fg-2 border border-line"
                  }`}>
                    {isAssistant ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-fg-0 uppercase tracking-wider text-[10px]">
                        {m.role}
                      </span>
                      <span className="text-[10px] text-fg-3 font-mono">
                        {new Date(m.createdAt).toLocaleTimeString()}
                      </span>
                    </div>

                    <div className="text-fg-1 leading-relaxed whitespace-pre-wrap font-sans">
                      {m.content}
                    </div>

                    {/* Citations / Sources */}
                    {m.sources && Array.isArray(m.sources) && m.sources.length > 0 && (
                      <div className="pt-2 border-t border-line/40">
                        <span className="text-[10px] font-semibold text-fg-3 block mb-1">Citations &amp; Sources:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {m.sources.map((s: any, i: number) => (
                            <a
                              key={i}
                              href={s.url || "#"}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-0.5 rounded bg-bg-3 border border-line text-[10px] text-accent flex items-center gap-1 hover:underline"
                            >
                              <ExternalLink className="w-2.5 h-2.5" />
                              <span className="max-w-[140px] truncate">{s.title || s.url}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Attachments */}
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-2">
                        {m.attachments.map((att: any) => (
                          <div
                            key={att.id}
                            className="px-2.5 py-1 rounded bg-bg-3 border border-line text-[11px] text-fg-1 flex items-center gap-1.5"
                          >
                            <Paperclip className="w-3 h-3 text-fg-3" />
                            <span className="truncate max-w-[150px]">{att.fileName}</span>
                            <span className="text-fg-3 text-[9px] font-mono">({Math.round(att.fileSize / 1024)} KB)</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
