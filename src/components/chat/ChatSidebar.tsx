"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Plus,
  Search,
  MessageSquare,
  Pin,
  Trash2,
  Edit2,
  Settings,
  CreditCard,
  Shield,
  LogOut,
  X,
  Sparkles,
  ChevronRight,
  Check,
} from "lucide-react";
import { CreditsRing } from "@/components/ui";

export interface ConversationItem {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  model: string;
  messageCount?: number;
  createdAt: string;
  updatedAt: string;
}

interface ChatSidebarProps {
  conversations: ConversationItem[];
  activeConversationId?: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, newTitle: string) => Promise<void>;
  onDeleteConversation: (id: string) => Promise<void>;
  onTogglePin: (id: string, currentPin: boolean) => Promise<void>;
  userName?: string;
  userEmail?: string;
  userAvatarUrl?: string;
  credits?: { used: number; total: number };
  role?: string;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onTogglePin,
  userName = "User",
  userEmail = "",
  credits = { used: 0, total: 10 },
  role = "user",
  isOpenMobile = false,
  onCloseMobile,
}: ChatSidebarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter conversations
  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, searchQuery]);

  // Group conversations by date
  const { pinned, today, yesterday, last7Days, older } = useMemo(() => {
    const pinned: ConversationItem[] = [];
    const today: ConversationItem[] = [];
    const yesterday: ConversationItem[] = [];
    const last7Days: ConversationItem[] = [];
    const older: ConversationItem[] = [];

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 86400000;
    const startOf7Days = startOfToday - 6 * 86400000;

    for (const item of filtered) {
      if (item.pinned) {
        pinned.push(item);
        continue;
      }
      const time = new Date(item.updatedAt).getTime();
      if (time >= startOfToday) {
        today.push(item);
      } else if (time >= startOfYesterday) {
        yesterday.push(item);
      } else if (time >= startOf7Days) {
        last7Days.push(item);
      } else {
        older.push(item);
      }
    }

    return { pinned, today, yesterday, last7Days, older };
  }, [filtered]);

  const handleStartEdit = (e: React.MouseEvent, c: ConversationItem) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditTitle(c.title);
  };

  const handleSaveEdit = async (id: string) => {
    if (editTitle.trim()) {
      await onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await onDeleteConversation(id);
    setDeletingId(null);
  };

  const renderGroup = (title: string, items: ConversationItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="px-3 py-1 text-[11px] font-semibold tracking-wider text-fg-3 uppercase">
          {title}
        </div>
        <div className="space-y-0.5 mt-1">
          {items.map((c) => {
            const isActive = activeConversationId === c.id;
            const isEditing = editingId === c.id;

            return (
              <div
                key={c.id}
                onClick={() => {
                  if (!isEditing) {
                    onSelectConversation(c.id);
                    onCloseMobile?.();
                  }
                }}
                className={`group relative flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer select-none ${
                  isActive
                    ? "bg-bg-2 text-fg-0 font-medium shadow-sm border border-line-2/50"
                    : "text-fg-1 hover:bg-bg-2/60 hover:text-fg-0"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {c.pinned ? (
                    <Pin className="w-3.5 h-3.5 text-accent shrink-0" />
                  ) : (
                    <MessageSquare className="w-3.5 h-3.5 text-fg-3 group-hover:text-fg-2 shrink-0" />
                  )}

                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveEdit(c.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      onBlur={() => handleSaveEdit(c.id)}
                      autoFocus
                      className="w-full bg-bg-1 text-fg-0 text-sm px-1.5 py-0.5 rounded border border-accent outline-none"
                    />
                  ) : (
                    <span className="truncate text-[13px]">{c.title}</span>
                  )}
                </div>

                {/* Hover Actions */}
                {!isEditing && (
                  <div
                    className={`items-center gap-1 shrink-0 ${
                      isActive ? "flex" : "hidden group-hover:flex"
                    }`}
                  >
                    <button
                      title={c.pinned ? "Unpin" : "Pin"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePin(c.id, c.pinned);
                      }}
                      className="p-1 rounded text-fg-3 hover:text-fg-1 hover:bg-bg-3 transition-colors"
                    >
                      <Pin className={`w-3.5 h-3.5 ${c.pinned ? "text-accent fill-accent" : ""}`} />
                    </button>
                    <button
                      title="Rename"
                      onClick={(e) => handleStartEdit(e, c)}
                      className="p-1 rounded text-fg-3 hover:text-fg-1 hover:bg-bg-3 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      title="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingId(c.id);
                      }}
                      className="p-1 rounded text-fg-3 hover:text-red-400 hover:bg-bg-3 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static top-0 left-0 bottom-0 z-50 flex flex-col w-[280px] bg-bg-1 border-r border-line-1 transition-transform duration-200 ease-in-out ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand & Close */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-line-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-[14px] leading-tight text-fg-0 flex items-center gap-1.5">
                ASSAM AI
                <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-accent/15 text-accent">
                  PRO
                </span>
              </div>
              <div className="text-[11px] text-fg-3">Powered by Yumpass</div>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-md text-fg-3 hover:text-fg-1 hover:bg-bg-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3 pb-2">
          <button
            onClick={() => {
              onNewChat();
              onCloseMobile?.();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-accent text-[var(--accent-fg)] hover:brightness-110 shadow-sm font-medium transition-all text-sm group"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
              <span>New Chat</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-black/20 rounded font-mono">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-3 pb-2">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 absolute left-3 text-fg-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-bg-2 border border-line-2 rounded-lg text-fg-0 placeholder:text-fg-3 focus:outline-none focus:border-accent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 text-fg-3 hover:text-fg-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {filtered.length === 0 ? (
            <div className="text-center py-10 px-4">
              <MessageSquare className="w-8 h-8 mx-auto text-fg-3 opacity-50 mb-2" />
              <p className="text-xs text-fg-3">
                {searchQuery ? "No conversations matching search" : "No chats yet. Start a new one!"}
              </p>
            </div>
          ) : (
            <>
              {renderGroup("Pinned", pinned)}
              {renderGroup("Today", today)}
              {renderGroup("Yesterday", yesterday)}
              {renderGroup("Previous 7 Days", last7Days)}
              {renderGroup("Older", older)}
            </>
          )}
        </div>

        {/* Footer: User & Quota */}
        <div className="p-3 border-t border-line-1 bg-bg-1/90 backdrop-blur-sm space-y-2">
          {/* Credits Ring Summary */}
          <Link
            href="/billing"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-bg-2/70 border border-line-2 hover:border-accent/40 transition-colors group"
          >
            <div className="flex items-center gap-2.5">
              <CreditsRing used={credits.used} total={credits.total} size={28} />
              <div>
                <div className="text-[12px] font-medium text-fg-0">
                  {Math.max(0, credits.total - credits.used)} Credits left
                </div>
                <div className="text-[10px] text-fg-3">
                  {credits.used} / {credits.total} used
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-fg-3 group-hover:text-fg-1 transition-transform group-hover:translate-x-0.5" />
          </Link>

          {/* User Profile & Navigation */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center font-bold text-accent text-xs shrink-0">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-fg-0 truncate">{userName}</div>
                <div className="text-[11px] text-fg-3 truncate">{userEmail}</div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {role === "admin" && (
                <Link
                  href="/admin"
                  title="Admin Panel"
                  className="p-1.5 rounded-md text-fg-3 hover:text-fg-0 hover:bg-bg-2 transition-colors"
                >
                  <Shield className="w-4 h-4" />
                </Link>
              )}
              <Link
                href="/settings"
                title="Settings"
                className="p-1.5 rounded-md text-fg-3 hover:text-fg-0 hover:bg-bg-2 transition-colors"
              >
                <Settings className="w-4 h-4" />
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                title="Log out"
                className="p-1.5 rounded-md text-fg-3 hover:text-red-400 hover:bg-bg-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-bg-1 border border-line-2 rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-fg-0 text-base">Delete conversation?</h3>
            </div>
            <p className="text-sm text-fg-2">
              This will permanently delete this conversation and its associated message history and uploaded attachments.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-3.5 py-1.5 rounded-lg text-sm text-fg-1 hover:bg-bg-2 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={(e) => handleDelete(e, deletingId)}
                className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
