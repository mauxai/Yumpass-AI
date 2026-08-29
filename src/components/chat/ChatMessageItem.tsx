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
  sources?: Array<{ title: string; url: string }> | null;
  attachments?: MessageAttachment[];
  createdAt?: string;
  isStreaming?: boolean;
}

interface ChatMessageItemProps {
  message: ChatMessage;
  onRetry?: () => void;
}

export function ChatMessageItem({ message, onRetry }: ChatMessageItemProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
              {isUser ? "You" : "Assam AI"}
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
                  onClick={() => setFeedback(feedback === "up" ? null : "up")}
                  title="Helpful"
                  className={`p-1 rounded hover:bg-bg-2 transition-colors ${
                    feedback === "up" ? "text-emerald-400" : "text-fg-3 hover:text-fg-1"
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setFeedback(feedback === "down" ? null : "down")}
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

          {/* Message Markdown Body */}
          <div className="prose prose-invert prose-sm max-w-none text-fg-0 leading-relaxed break-words">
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
                      className="text-accent hover:underline inline-flex items-center gap-0.5"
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

            {/* Streaming Animated Blinking Indicator */}
            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-accent animate-pulse align-middle" />
            )}
          </div>

          {/* Source Citations */}
          {message.sources && message.sources.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-semibold text-fg-3 uppercase tracking-wider mb-1.5">
                Sources & Verified Portals
              </div>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-bg-2 border border-line-2 text-xs text-accent hover:border-accent/40 transition-colors"
                  >
                    <span>{src.title}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
