"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, Search, RefreshCw, Filter, Eye, Trash2, Calendar, User, FileText } from "lucide-react";
import { ConversationDrawer } from "./ConversationDrawer";

export function ConversationsContent() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [modelFilter, setModelFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function fetchConversations(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("limit", "20");
      if (modelFilter !== "ALL") params.set("model", modelFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const res = await fetch(`/api/v1/admin/conversations?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setConversations(data.conversations || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
        setPage(data.page || 1);
      }
    } catch (err) {
      console.error("Failed to load conversations", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchConversations(1);
  }, [modelFilter]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchConversations(1);
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold text-fg-0 tracking-tight flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-accent" />
            AI Chat Conversations &amp; Moderation
          </h1>
          <p className="text-[12px] sm:text-[13px] text-fg-3 mt-0.5">
            Audit user prompts, AI responses, attachments, and RAG citations ({totalCount} total conversations).
          </p>
        </div>

        <button
          onClick={() => fetchConversations(page)}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg border border-line bg-bg-1 hover:bg-bg-2 text-[13px] text-fg-1 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-bg-1 border border-line rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-fg-3 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations by title or user email..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-line bg-bg-2 text-fg-0 text-[13px] focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-accent text-bg-0 text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <select
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-line bg-bg-2 text-fg-1 text-[13px]"
          >
            <option value="ALL">All Models</option>
            <option value="gpt-4o-mini">GPT-4o Mini</option>
            <option value="gpt-4o">GPT-4o</option>
            <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
          </select>
        </div>
      </div>

      {/* Conversations Table */}
      <div className="bg-bg-1 border border-line rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-16 text-center text-fg-3">
            <RefreshCw className="w-7 h-7 animate-spin mx-auto mb-3 opacity-50" />
            <p className="text-sm">Loading conversations...</p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-16 text-center text-fg-3">
            <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium text-fg-1">No conversations found</p>
            <p className="text-xs mt-1">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-bg-2 border-b border-line text-[11px] uppercase tracking-wider text-fg-3 font-semibold">
                <tr>
                  <th className="px-4 py-3">Conversation Title</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3 text-center">Messages</th>
                  <th className="px-4 py-3 text-center">Attachments</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {conversations.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-bg-2/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedId(c.id)}
                  >
                    <td className="px-4 py-3 font-medium text-fg-0 max-w-[280px] truncate">
                      {c.title}
                    </td>
                    <td className="px-4 py-3 text-fg-2">
                      <div className="truncate max-w-[180px]">
                        <span className="text-fg-1">{c.user?.name || "User"}</span>
                        <span className="block text-[11px] text-fg-3 mono">{c.user?.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-bg-3 border border-line text-[11px] font-mono text-accent">
                        {c.model}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-fg-2">
                      {c._count?.messages || 0}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-fg-2">
                      {c._count?.attachments || 0}
                    </td>
                    <td className="px-4 py-3 text-fg-3 text-[11px] mono">
                      {new Date(c.updatedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedId(c.id)}
                        className="px-2.5 py-1 rounded border border-line bg-bg-2 hover:bg-bg-3 text-xs text-fg-1 inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => fetchConversations(page - 1)}
            disabled={page <= 1 || loading}
            className="px-3 py-1 rounded-md border border-line bg-bg-1 text-xs text-fg-2 hover:text-fg-0 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-fg-3 px-2">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => fetchConversations(page + 1)}
            disabled={page >= totalPages || loading}
            className="px-3 py-1 rounded-md border border-line bg-bg-1 text-xs text-fg-2 hover:text-fg-0 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Message Thread Drawer */}
      {selectedId && (
        <ConversationDrawer
          conversationId={selectedId}
          onClose={() => setSelectedId(null)}
          onDeleted={() => fetchConversations(page)}
        />
      )}
    </div>
  );
}
