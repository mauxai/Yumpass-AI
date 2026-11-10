"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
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
  X,
} from "lucide-react";
import { Sidebar, type ConversationItem } from "@/components/Sidebar";
import { ChatWelcome } from "./ChatWelcome";
import { ChatMessageList } from "./ChatMessageList";
import { ChatInput, PendingAttachment } from "./ChatInput";
import { ChatMessage } from "./ChatMessageItem";

export interface AvailableModel {
  id: string;
  name: string;
  modelId: string;
  provider: string;
  isDefault?: boolean;
}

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
  availableModels?: AvailableModel[];
  customPrompts?: Array<{ title: string; prompt: string; category?: string; badge?: string }>;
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
  availableModels = [],
  customPrompts = [],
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
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    const def = availableModels.find((m) => m.isDefault);
    return def ? def.modelId : availableModels[0]?.modelId || "gpt-4o-mini";
  });
  const [userCredits, setUserCredits] = useState(credits);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [inputPrompt, setInputPrompt] = useState("");
  const [quotaWarning, setQuotaWarning] = useState<string | null>(null);

  // Abort controller reference for active stream
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load conversation details when switching chats
  const loadConversation = useCallback(async (id: string, updateUrl = true) => {
    try {
      setActiveConversationId(id);
      const res = await fetch(`/api/v1/conversations/${id}`);
      const data = await res.json();
      if (data.success && data.conversation) {
        setConversationTitle(data.conversation.title);
        if (data.conversation.model) {
          setSelectedModel(data.conversation.model);
        }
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
        if (updateUrl && window.location.pathname !== `/c/${id}`) {
          window.history.pushState(null, "", `/c/${id}`);
        }
      }
    } catch (err) {
      console.error("Failed to load conversation:", err);
    }
  }, []);

  const handleNewChat = (updateUrl = true) => {
    setActiveConversationId(null);
    setConversationTitle("New Chat");
    setMessages([]);
    setInputPrompt("");
    if (updateUrl && window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
    }
  };

  // Sync state on browser Back/Forward navigation (1.7)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const match = path.match(/^\/c\/([^/]+)$/);
      if (match && match[1]) {
        loadConversation(match[1], false);
      } else if (path === "/" || path === "") {
        handleNewChat(false);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [loadConversation]);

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

  // SSE Stream Consumer with buffer frame handling (1.5)
  const consumeSSEStream = async (
    reader: ReadableStreamDefaultReader<Uint8Array>,
    assistantMsgId: string,
    isFirstMessageInNewChat = false,
  ) => {
    const decoder = new TextDecoder();
    let streamText = "";
    let resolvedConvId = activeConversationId;
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || ""; // Keep incomplete trailing fragment in buffer

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));

            if (data.type === "meta") {
              resolvedConvId = data.conversationId;
              if (!activeConversationId) {
                setActiveConversationId(data.conversationId);
                window.history.pushState(null, "", `/c/${data.conversationId}`);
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
              if (data.quotaWarning) {
                setQuotaWarning(
                  data.quotaWarningMessage ||
                    "You've used over 90% of your daily chat allowance. Upgrade your plan for higher daily limits and studio credits."
                );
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
            // Ignore incomplete JSON chunks
          }
        }
      }

      // Check any leftover in buffer
      if (buffer.startsWith("data: ")) {
        try {
          const data = JSON.parse(buffer.slice(6).trim());
          if (data.type === "token") {
            streamText += data.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: streamText } : m,
              ),
            );
          }
        } catch {}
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

    const isFirstMessage = !activeConversationId;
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
        if (errorData.code === "CHAT_TOKEN_LIMIT_REACHED" || res.status === 402) {
          setQuotaWarning(
            errorData.error ||
              "You have reached your daily chat limit. Upgrade your plan to continue chatting with higher daily limits."
          );
        }
        throw new Error(errorData.error || `Server responded with ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (reader) {
        await consumeSSEStream(reader, assistantMsgId, isFirstMessage);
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
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  // Retry / Regenerate without duplicate user bubble or losing attachments (1.2)
  const handleRetry = async (assistantMsgId: string) => {
    if (isStreaming) return;
    const asstIdx = messages.findIndex((m) => m.id === assistantMsgId);
    if (asstIdx < 1) return;

    let userMsg: ChatMessage | null = null;
    for (let i = asstIdx - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        userMsg = messages[i];
        break;
      }
    }
    if (!userMsg) return;

    const retryAttachmentIds = (userMsg.attachments || []).map((a) => a.id);
    const promptText = userMsg.content;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === assistantMsgId
          ? { ...m, content: "", isStreaming: true, isSearching: false, sources: null }
          : m,
      ),
    );
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          conversationId: activeConversationId || undefined,
          message: promptText,
          model: selectedModel,
          language: selectedLanguage,
          attachmentIds: retryAttachmentIds,
          regenerateMessageId: assistantMsgId,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        if (errorData.code === "CHAT_TOKEN_LIMIT_REACHED" || res.status === 402) {
          setQuotaWarning(
            errorData.error ||
              "You have reached your daily chat limit. Upgrade your plan to continue chatting with higher daily limits."
          );
        }
        throw new Error(errorData.error || `Server responded with ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (reader) {
        await consumeSSEStream(reader, assistantMsgId, false);
      }
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        const errorMsg = (err as Error).message || "An error occurred while regenerating response.";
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

  // Export conversation with dynamic branding (2.5)
  const handleExport = (format: "md" | "txt") => {
    if (messages.length === 0) return;

    const brandName = brand.name || "Assam AI";
    let content = `# ${conversationTitle}\nExported from ${brandName}\nDate: ${new Date().toLocaleString()}\n\n---\n\n`;

    for (const msg of messages) {
      const sender = msg.role === "user" ? "User" : brandName;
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

  const brandName = brand.name || "Assam AI";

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
        onSelectConversation={(id) => loadConversation(id, true)}
        onNewChat={() => handleNewChat(true)}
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
              <h2 className="text-sm font-semibold text-fg-0 truncate max-w-[160px] sm:max-w-[320px]">
                {conversationTitle}
              </h2>
            </div>
          </div>

          {/* Right Controls: Language + Model + Export (Mobile Accessible 2.3, 2.4) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Language Switcher (Dynamic Languages 2.4) */}
            <div className="relative">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="appearance-none bg-bg-2 border border-line-2 text-xs font-medium text-fg-1 rounded-lg pl-7 pr-6 py-1.5 focus:outline-none focus:border-accent cursor-pointer max-w-[110px] sm:max-w-[150px] truncate"
              >
                <option value="auto">Auto Detect</option>
                {(() => {
                  const langs = [...(activeLanguages || [])];
                  if (!langs.some((l) => l.code === "as")) {
                    langs.push({ code: "as", name: "অসমীয়া (Assamese)" });
                  }
                  if (!langs.some((l) => l.code === "en")) {
                    langs.push({ code: "en", name: "English" });
                  }
                  return langs.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ));
                })()}
              </select>
              <Languages className="w-3.5 h-3.5 text-fg-3 absolute left-2 top-2 pointer-events-none" />
              <ChevronDown className="w-3 h-3 text-fg-3 absolute right-1.5 top-2.5 pointer-events-none" />
            </div>

            {/* AI Model Selector (Dynamic Models & Mobile Accessible 2.3) */}
            <div className="relative">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="appearance-none bg-bg-2 border border-line-2 text-xs font-medium text-fg-1 rounded-lg pl-7 pr-6 py-1.5 focus:outline-none focus:border-accent cursor-pointer max-w-[115px] sm:max-w-[180px] truncate"
              >
                {availableModels && availableModels.length > 0 ? (
                  availableModels.map((m) => (
                    <option key={m.id || m.modelId} value={m.modelId}>
                      {m.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="gpt-4o-mini">GPT-4o Mini (Fast)</option>
                    <option value="gpt-4o">GPT-4o (Smart)</option>
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                  </>
                )}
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
              onClick={() => handleNewChat(true)}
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
            <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
              <ChatWelcome
                userName={userName}
                brand={brand}
                customPrompts={customPrompts}
                onSelectPrompt={(prompt) => setInputPrompt(prompt)}
              />
            </div>
          ) : (
            <ChatMessageList
              messages={messages}
              isStreaming={isStreaming}
              onRetry={handleRetry}
              assistantName={brandName}
            />
          )}
        </div>

        {/* Bottom Fixed Chat Input Bar */}
        <div className="shrink-0 bg-gradient-to-t from-bg-0 via-bg-0 to-transparent pt-2">
          {quotaWarning && (
            <div className="max-w-3xl mx-auto px-4 mb-2">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-amber-400 font-semibold shrink-0">⚡ Daily Limit Notice:</span>
                  <span className="truncate">{quotaWarning}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/billing"
                    className="px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-semibold text-[11px] transition-colors"
                  >
                    Upgrade Plan
                  </Link>
                  <button
                    onClick={() => setQuotaWarning(null)}
                    className="p-1 text-amber-300 hover:text-white transition-colors"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
          <ChatInput
            onSendMessage={handleSendMessage}
            onStopGeneration={handleStopGeneration}
            isStreaming={isStreaming}
            activeConversationId={activeConversationId}
            brandName={brandName}
            inputPrompt={inputPrompt}
            onInputChange={setInputPrompt}
          />
        </div>
      </main>
    </div>
  );
}
