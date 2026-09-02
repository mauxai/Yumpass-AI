"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  Download,
  Languages,
  Cpu,
  Share2,
  Plus,
  FileDown,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { Sidebar, type ConversationItem } from "@/components/Sidebar";
import { ChatWelcome } from "./ChatWelcome";
import { ChatMessageList } from "./ChatMessageList";
import { ChatInput, PendingAttachment } from "./ChatInput";
import { ChatMessage } from "./ChatMessageItem";

interface ChatInterfaceProps {
  initialConversations: ConversationItem[];
  initialConversationId?: string | null;
  initialMessages?: ChatMessage[];
  initialConversationTitle?: string;
  userName?: string;
  userEmail?: string;
  userAvatar?: string | null;
  credits?: { used: number; total: number };
  role?: string;
  activeLanguages?: Array<{ code: string; name: string }>;
  brand?: { name: string; logo: string; slogan?: string };
}

export function ChatInterface({
  initialConversations,
  initialConversationId = null,
  initialMessages = [],
  initialConversationTitle = "New Chat",
  userName = "User",
  userEmail = "",
  userAvatar = null,
  credits = { used: 0, total: 10 },
  role = "user",
  activeLanguages = [],
  brand = { name: "Assam AI", logo: "", slogan: "" },
}: ChatInterfaceProps) {
  const router = useRouter();

  // State
  const [conversations, setConversations] = useState<ConversationItem[]>(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initialConversationId,
  );
  const [conversationTitle, setConversationTitle] = useState(initialConversationTitle);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("auto");
  const [selectedModel, setSelectedModel] = useState<string>("gpt-4o-mini");
  const [userCredits, setUserCredits] = useState(credits);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Abort controller reference for active stream
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load conversation details when switching chats
  const loadConversation = useCallback(async (id: string) => {
    try {
      setActiveConversationId(id);
      const res = await fetch(`/api/v1/conversations/${id}`);
      const data = await res.json();
      if (data.success && data.conversation) {
        setConversationTitle(data.conversation.title);
        setSelectedModel(data.conversation.model || "gpt-4o-mini");
        setMessages(
          data.conversation.messages.map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            sources: m.sources,
            attachments: m.attachments,
            createdAt: m.createdAt,
          })),
        );
        window.history.pushState(null, "", `/c/${id}`);
      }
    } catch (err) {
      console.error("Failed to load conversation:", err);
    }
  }, []);

  const handleNewChat = () => {
    setActiveConversationId(null);
    setConversationTitle("New Chat");
    setMessages([]);
    window.history.pushState(null, "", "/");
  };

  // Rename conversation
  const handleRenameConversation = async (id: string, newTitle: string) => {
    try {
      const res = await fetch(`/api/v1/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c)),
        );
        if (activeConversationId === id) {
          setConversationTitle(newTitle);
        }
      }
    } catch (e) {
      console.error("Failed to rename conversation:", e);
    }
  };

  // Toggle Pin
  const handleTogglePin = async (id: string, currentPin: boolean) => {
    try {
      const res = await fetch(`/api/v1/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !currentPin }),
      });
      if (res.ok) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, pinned: !currentPin } : c)),
        );
      }
    } catch (e) {
      console.error("Failed to toggle pin:", e);
    }
  };

  // Delete conversation
  const handleDeleteConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/conversations/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConversations((prev) => prev.filter((c) => c.id !== id));
        if (activeConversationId === id) {
          handleNewChat();
        }
      }
    } catch (e) {
      console.error("Failed to delete conversation:", e);
    }
  };

  // Send message & stream response
  const handleSendMessage = async (text: string, attachments: PendingAttachment[]) => {
    if ((!text.trim() && attachments.length === 0) || isStreaming) return;

    const attachmentIds = attachments.map((a) => a.id);
    const userMsgId = `user-${Date.now()}`;
    const assistantMsgId = `asst-${Date.now()}`;

    const userMessageObj: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: text,
      attachments: attachments.map((a) => ({
        id: a.id,
        fileName: a.fileName,
        fileType: a.fileType,
        fileSize: a.fileSize,
        storagePath: a.storagePath || "",
      })),
      createdAt: new Date().toISOString(),
    };

    const initialAssistantObj: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      isStreaming: true,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessageObj, initialAssistantObj]);
    setIsStreaming(true);

    // Abort controller
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          conversationId: activeConversationId || undefined,
          message: text,
          model: selectedModel,
          language: selectedLanguage,
          attachmentIds,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${res.status}`);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let streamText = "";
      let resolvedConvId = activeConversationId;
      let isFirstMessageInNewChat = false;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === "meta") {
                resolvedConvId = data.conversationId;
                if (!activeConversationId) {
                  setActiveConversationId(data.conversationId);
                  window.history.pushState(null, "", `/c/${data.conversationId}`);
                  isFirstMessageInNewChat = true;
                }
              } else if (data.type === "token") {
                streamText += data.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: streamText, isSearching: false }
                      : m,
                  ),
                );
              } else if (data.type === "tool_start") {
                if (data.toolName === "web_search") {
                  const queryArg = (data.input as any)?.query || "";
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMsgId
                        ? { ...m, isSearching: true, searchQuery: queryArg }
                        : m,
                    ),
                  );
                }
              } else if (data.type === "tool_end") {
                if (data.toolName === "web_search") {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMsgId ? { ...m, isSearching: false } : m,
                    ),
                  );
                }
              } else if (data.type === "sources") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, sources: data.citations } : m,
                  ),
                );
              } else if (data.type === "done") {
                if (data.creditsRemaining !== undefined) {
                  setUserCredits((prev) => ({
                    ...prev,
                    used: prev.total - data.creditsRemaining,
                  }));
                }
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, id: data.messageId || m.id, isStreaming: false, isSearching: false }
                      : m,
                  ),
                );
              } else if (data.type === "error") {
                throw new Error(data.error);
              }
            } catch (jsonErr) {
              // Ignore partial JSON parse errors
            }
          }
        }
      }

      // If new conversation, trigger title generation and refresh list
      if (resolvedConvId) {
        if (isFirstMessageInNewChat) {
          try {
            const titleRes = await fetch(`/api/v1/conversations/${resolvedConvId}/title`, {
              method: "POST",
            });
            const titleData = await titleRes.json();
            if (titleData.success && titleData.title) {
              setConversationTitle(titleData.title);
            }
          } catch (e) {
            console.warn("Title generator error:", e);
          }
        }

        // Refresh conversation history in sidebar
        const convListRes = await fetch("/api/v1/conversations");
        const convListData = await convListRes.json();
        if (convListData.success) {
          setConversations(convListData.conversations);
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        const errorMsg = (err as Error).message || "An error occurred while generating response.";
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: `⚠️ **Error:** ${errorMsg}`,
                  isStreaming: false,
                }
              : m,
          ),
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  // Stop Generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
      setMessages((prev) =>
        prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
      );
    }
  };

  // Export conversation
  const handleExport = (format: "md" | "txt") => {
    if (messages.length === 0) return;

    let content = `# ${conversationTitle}\nExported from Assam AI (Powered by Yumpass)\nDate: ${new Date().toLocaleString()}\n\n---\n\n`;

    for (const msg of messages) {
      const sender = msg.role === "user" ? "User" : "Assam AI";
      content += `### ${sender}:\n${msg.content}\n\n`;
    }

    const blob = new Blob([content], { type: format === "md" ? "text/markdown" : "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${conversationTitle.replace(/[^a-zA-Z0-9]/g, "_")}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen w-full bg-bg-0 text-fg-0 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        user={{
          name: userName,
          email: userEmail,
          avatar: userAvatar,
        }}
        credits={userCredits}
        role={role as "user" | "admin"}
        brand={brand}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={loadConversation}
        onNewChat={handleNewChat}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        onTogglePin={handleTogglePin}
        mobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Chat Workspace */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Top Bar */}
        <header className="h-14 border-b border-line-1 flex items-center justify-between px-3 sm:px-6 bg-bg-0/90 backdrop-blur-md z-10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {/* Hamburger Button on Mobile */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-fg-2 hover:text-fg-0 hover:bg-bg-2"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Conversation Title */}
            <div className="min-w-0 flex items-center gap-2">
              <h2 className="text-sm font-semibold text-fg-0 truncate max-w-[200px] sm:max-w-[320px]">
                {conversationTitle}
              </h2>
            </div>
          </div>

          {/* Right Controls: Language + Model + Export */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language Switcher */}
            <div className="relative">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="appearance-none bg-bg-2 border border-line-2 text-xs font-medium text-fg-1 rounded-lg pl-7 pr-6 py-1.5 focus:outline-none focus:border-accent cursor-pointer"
              >
                <option value="auto">Auto Detect (স্বয়ংক্রিয়)</option>
                <option value="as">অসমীয়া (Assamese)</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="en">English</option>
              </select>
              <Languages className="w-3.5 h-3.5 text-fg-3 absolute left-2 top-2 pointer-events-none" />
              <ChevronDown className="w-3 h-3 text-fg-3 absolute right-1.5 top-2.5 pointer-events-none" />
            </div>

            {/* AI Model Selector */}
            <div className="relative hidden sm:block">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="appearance-none bg-bg-2 border border-line-2 text-xs font-medium text-fg-1 rounded-lg pl-7 pr-6 py-1.5 focus:outline-none focus:border-accent cursor-pointer"
              >
                <option value="gpt-4o-mini">GPT-4o Mini (Fast)</option>
                <option value="gpt-4o">GPT-4o (Smart)</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
              </select>
              <Cpu className="w-3.5 h-3.5 text-fg-3 absolute left-2 top-2 pointer-events-none" />
              <ChevronDown className="w-3 h-3 text-fg-3 absolute right-1.5 top-2.5 pointer-events-none" />
            </div>

            {/* Export Chat */}
            {messages.length > 0 && (
              <button
                onClick={() => handleExport("md")}
                title="Export conversation as Markdown"
                className="p-2 rounded-lg text-fg-3 hover:text-fg-0 hover:bg-bg-2 border border-line-2 transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            {/* Mobile New Chat Icon */}
            <button
              onClick={handleNewChat}
              title="New Chat"
              className="md:hidden p-2 rounded-lg bg-accent text-[var(--accent-fg)]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Center Content: Welcome Cards OR Message List */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {messages.length === 0 ? (
            <div className="flex-1 overflow-y-auto flex items-center justify-center">
              <ChatWelcome
                userName={userName}
                onSelectPrompt={(prompt) => handleSendMessage(prompt, [])}
              />
            </div>
          ) : (
            <ChatMessageList
              messages={messages}
              isStreaming={isStreaming}
              onRetry={(msgId) => {
                const idx = messages.findIndex((m) => m.id === msgId);
                if (idx > 0) {
                  const lastUser = messages[idx - 1];
                  if (lastUser && lastUser.role === "user") {
                    handleSendMessage(lastUser.content, []);
                  }
                }
              }}
            />
          )}
        </div>

        {/* Bottom Fixed Chat Input Bar */}
        <div className="shrink-0 bg-gradient-to-t from-bg-0 via-bg-0 to-transparent pt-4">
          <ChatInput
            onSendMessage={handleSendMessage}
            onStopGeneration={handleStopGeneration}
            isStreaming={isStreaming}
            activeConversationId={activeConversationId}
          />
        </div>
      </main>
    </div>
  );
}
