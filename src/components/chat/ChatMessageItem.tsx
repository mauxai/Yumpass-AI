"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sparkles,
  User,
  Copy,
  Check,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  FileText,
  ExternalLink,
  Code2,
  Globe,
  Search,
} from "lucide-react";

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  sources?: Array<{ title: string; url: string; domain?: string; snippet?: string }> | null;
  attachments?: MessageAttachment[];
  createdAt?: string;
  isStreaming?: boolean;
  isSearching?: boolean;
  searchQuery?: string;
}

interface ChatMessageItemProps {
  message: ChatMessage;
  onRetry?: () => void;
  assistantName?: string;
}

export function ChatMessageItem({ message, onRetry, assistantName = "Assam AI" }: ChatMessageItemProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = async (nextRating: "up" | "down") => {
    const updated = feedback === nextRating ? null : nextRating;
    setFeedback(updated);
    try {
      await fetch("/api/v1/chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId: message.id, rating: updated }),
      });
    } catch (e) {
      console.warn("[ChatMessageItem] Failed to persist feedback:", e);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      className={`group w-full py-4 px-4 sm:px-6 transition-colors ${
        isUser ? "bg-transparent" : "bg-bg-1/40 border-y border-line-1/50"
      }`}
    >
      <div className="max-w-3xl mx-auto flex gap-3 sm:gap-4">
        {/* Avatar */}
        <div className="shrink-0 pt-0.5">
          {isUser ? (
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fg-3/20 border border-line-2 flex items-center justify-center text-fg-1">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-accent text-[var(--accent-fg)] flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Header Label */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-fg-0">
              {isUser ? "You" : assistantName}
            </span>

            {/* Actions for Assistant */}
            {!isUser && !message.isStreaming && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={handleCopy}
                  title="Copy message"
                  className="p-1 rounded text-fg-3 hover:text-fg-1 hover:bg-bg-2 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    title="Regenerate"
                    className="p-1 rounded text-fg-3 hover:text-fg-1 hover:bg-bg-2 transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => handleFeedback("up")}
                  title="Helpful"
                  className={`p-1 rounded hover:bg-bg-2 transition-colors ${
                    feedback === "up" ? "text-emerald-400" : "text-fg-3 hover:text-fg-1"
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleFeedback("down")}
                  title="Not helpful"
                  className={`p-1 rounded hover:bg-bg-2 transition-colors ${
                    feedback === "down" ? "text-red-400" : "text-fg-3 hover:text-fg-1"
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Attached Files Badges */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {message.attachments.map((att) => (
                <div
                  key={att.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-2 border border-line-2 text-xs text-fg-1 shadow-sm"
                >
                  <FileText className="w-4 h-4 text-accent shrink-0" />
                  <span className="font-medium truncate max-w-[200px]">{att.fileName}</span>
                  <span className="text-[10px] text-fg-3">({formatFileSize(att.fileSize)})</span>
                </div>
              ))}
            </div>
          )}

          {/* Live Web Search In-Progress Indicator */}
          {message.isSearching && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/10 border border-accent/30 text-xs text-accent animate-pulse mb-2">
              <Search className="w-3.5 h-3.5 animate-spin" />
              <span>
                Searching live web{message.searchQuery ? `: "${message.searchQuery}"` : "..."}
              </span>
            </div>
          )}

          {/* Message Markdown Body */}
          <div className="prose prose-invert prose-sm max-w-none text-fg-0 leading-relaxed break-words">
            {message.content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeText = String(children).replace(/\n$/, "");

                    if (!inline && match) {
                      return (
                        <div className="relative my-3 rounded-xl overflow-hidden border border-line-2 bg-bg-0">
                          <div className="flex items-center justify-between px-3.5 py-1.5 bg-bg-2/80 border-b border-line-2 text-xs text-fg-2 font-mono">
                            <span className="flex items-center gap-1.5">
                              <Code2 className="w-3.5 h-3.5 text-accent" />
                              {match[1]}
                            </span>
                            <button
                              onClick={() => navigator.clipboard.writeText(codeText)}
                              className="flex items-center gap-1 hover:text-fg-0 text-[11px]"
                            >
                              <Copy className="w-3 h-3" />
                              Copy
                            </button>
                          </div>
                          <pre className="p-3.5 overflow-x-auto text-[13px] font-mono text-fg-1 leading-normal">
                            <code className={className} {...props}>
                              {children}
                            </code>
                          </pre>
                        </div>
                      );
                    }

                    return (
                      <code
                        className="px-1.5 py-0.5 rounded bg-bg-2 text-accent font-mono text-[12px] border border-line-2"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                  table({ children }) {
                    return (
                      <div className="overflow-x-auto my-3 border border-line-2 rounded-lg">
                        <table className="min-w-full divide-y divide-line-2 text-left text-xs">
                          {children}
                        </table>
                      </div>
                    );
                  },
                  th({ children }) {
                    return (
                      <th className="px-3 py-2 bg-bg-2 font-semibold text-fg-0">
                        {children}
                      </th>
                    );
                  },
                  td({ children }) {
                    return (
                      <td className="px-3 py-2 border-t border-line-2 text-fg-1">
                        {children}
                      </td>
                    );
                  },
                  a({ href, children }) {
                    return (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline inline-flex items-center gap-0.5 font-medium"
                      >
                        {children}
                        <ExternalLink className="w-3 h-3 inline ml-0.5" />
                      </a>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            ) : !message.isStreaming && message.sources && message.sources.length > 0 ? (
              <p className="text-sm text-fg-2">
                Verified sources and news portals retrieved for your query:
              </p>
            ) : null}

            {/* Streaming Animated Blinking Indicator */}
            {message.isStreaming && !message.isSearching && (
              <span className="inline-block w-2 h-4 ml-1 bg-accent animate-pulse align-middle" />
            )}
          </div>

          {/* Verified Source Citations Pill Section */}
          {message.sources && message.sources.length > 0 && (
            <div className="pt-3 mt-2 border-t border-line-2/40">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-fg-3 uppercase tracking-wider mb-2">
                <Globe className="w-3 h-3 text-accent" />
                <span>Verified Sources & Portals</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((src, i) => {
                  let displayDomain = src.domain;
                  if (!displayDomain && src.url) {
                    try {
                      displayDomain = new URL(src.url).hostname.replace(/^www\./, "");
                    } catch {
                      displayDomain = "web";
                    }
                  }

                  return (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={src.snippet || src.title}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-bg-2/80 hover:bg-bg-2 border border-line-2 hover:border-accent/50 text-xs text-fg-1 hover:text-accent transition-all shadow-sm group/source"
                    >
                      <Globe className="w-3 h-3 text-accent/80 group-hover/source:text-accent shrink-0" />
                      <span className="font-medium truncate max-w-[220px]">{src.title}</span>
                      {displayDomain && (
                        <span className="text-[10px] text-fg-3 px-1 py-0.2 rounded bg-bg-1 border border-line-2">
                          {displayDomain}
                        </span>
                      )}
                      <ExternalLink className="w-3 h-3 opacity-60 group-hover/source:opacity-100" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
