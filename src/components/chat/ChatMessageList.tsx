"use client";

import React, { useEffect, useRef } from "react";
import { ChatMessage, ChatMessageItem } from "./ChatMessageItem";

interface ChatMessageListProps {
  messages: ChatMessage[];
  onRetry?: (messageId: string) => void;
  isStreaming?: boolean;
}

export function ChatMessageList({ messages, onRetry, isStreaming }: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages or active stream tokens
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: isStreaming ? "auto" : "smooth" });
  }, [messages, isStreaming]);

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto overflow-x-hidden divide-y divide-line-1/30">
      {messages.map((msg, idx) => {
        const isLastAssistant = !msg.role.includes("user") && idx === messages.length - 1;
        return (
          <ChatMessageItem
            key={msg.id || idx}
            message={msg}
            onRetry={isLastAssistant && onRetry ? () => onRetry(msg.id) : undefined}
          />
        );
      })}
      <div ref={bottomRef} className="h-4" />
    </div>
  );
}
