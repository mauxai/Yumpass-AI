"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { ArrowDown } from "lucide-react";
import { ChatMessage, ChatMessageItem } from "./ChatMessageItem";

interface ChatMessageListProps {
  messages: ChatMessage[];
  onRetry?: (messageId: string) => void;
  isStreaming?: boolean;
  assistantName?: string;
}

export function ChatMessageList({
  messages,
  onRetry,
  isStreaming,
  assistantName,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const atBottom = distanceFromBottom < 70;
    setIsAtBottom(atBottom);
    setShowScrollButton(!atBottom);
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
    setIsAtBottom(true);
    setShowScrollButton(false);
  }, []);

  // Only auto-scroll when user is pinned to bottom
  useEffect(() => {
    if (isAtBottom) {
      bottomRef.current?.scrollIntoView({ behavior: isStreaming ? "auto" : "smooth" });
    }
  }, [messages, isStreaming, isAtBottom]);

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden divide-y divide-line-1/30"
      >
        {messages.map((msg, idx) => {
          const isLastAssistant = !msg.role.includes("user") && idx === messages.length - 1;
          return (
            <ChatMessageItem
              key={msg.id || idx}
              message={msg}
              onRetry={isLastAssistant && onRetry ? () => onRetry(msg.id) : undefined}
              assistantName={assistantName}
            />
          );
        })}
        <div ref={bottomRef} className="h-4" />
      </div>

      {/* Floating Scroll to Bottom Button */}
      {showScrollButton && (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          title="Scroll to bottom"
          className="absolute bottom-3 right-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-1/90 backdrop-blur-md border border-line-2 shadow-lg text-xs font-medium text-fg-1 hover:text-fg-0 hover:bg-bg-2 transition-all animate-in fade-in slide-in-from-bottom-2"
        >
          <ArrowDown className="w-3.5 h-3.5 text-accent" />
          <span>New messages</span>
          {isStreaming && (
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          )}
        </button>
      )}
    </div>
  );
}

