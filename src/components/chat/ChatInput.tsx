"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Paperclip,
  ArrowUp,
  Square,
  Mic,
  MicOff,
  X,
  FileText,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";

export interface PendingAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath?: string;
  isUploading?: boolean;
}

interface ChatInputProps {
  onSendMessage: (text: string, attachments: PendingAttachment[]) => void;
  onStopGeneration?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
  activeConversationId?: string | null;
  placeholder?: string;
  brandName?: string;
  inputPrompt?: string;
  onInputChange?: (text: string) => void;
}

export function ChatInput({
  onSendMessage,
  onStopGeneration,
  isStreaming = false,
  disabled = false,
  activeConversationId,
  placeholder,
  brandName = "Assam AI",
  inputPrompt,
  onInputChange,
}: ChatInputProps) {
  const defaultPlaceholder =
    placeholder || `Message ${brandName}... (Ask about Sewa Setu, Kaziranga, APSC, or upload a document)`;
  const [text, setText] = useState(inputPrompt || "");
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync external inputPrompt when recommendation card is clicked
  useEffect(() => {
    if (inputPrompt !== undefined && inputPrompt !== null) {
      setText(inputPrompt);
      if (inputPrompt && textareaRef.current) {
        textareaRef.current.focus();
        const len = inputPrompt.length;
        textareaRef.current.setSelectionRange(len, len);
      }
    }
  }, [inputPrompt]);

  // Auto-resize textarea based on input height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200,
      )}px`;
    }
  }, [text]);

  const handleSend = () => {
    if ((!text.trim() && attachments.length === 0) || isStreaming || disabled) return;
    const readyAttachments = attachments.filter((a) => !a.isUploading);
    onSendMessage(text.trim(), readyAttachments);
    setText("");
    onInputChange?.("");
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Upload handler for files
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const tempId = `temp-${Date.now()}-${Math.random()}`;
      const newPending: PendingAttachment = {
        id: tempId,
        fileName: file.name,
        fileType: file.type || "file",
        fileSize: file.size,
        isUploading: true,
      };

      setAttachments((prev) => [...prev, newPending]);

      try {
        const formData = new FormData();
        formData.append("file", file);
        if (activeConversationId) {
          formData.append("conversationId", activeConversationId);
        }

        const res = await fetch("/api/v1/attachments/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (data.success && data.attachment) {
          setAttachments((prev) =>
            prev.map((a) => (a.id === tempId ? { ...data.attachment, isUploading: false } : a)),
          );
        } else {
          setAttachments((prev) => prev.filter((a) => a.id !== tempId));
          alert(data.error || "Failed to upload file.");
        }
      } catch (err) {
        console.error("Upload error:", err);
        setAttachments((prev) => prev.filter((a) => a.id !== tempId));
        alert("Network error while uploading file.");
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Web Speech API for voice recognition
  const toggleSpeechRecognition = () => {
    const windowWithSpeech = window as any;
    const SpeechRecognition =
      windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported by your browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN"; // English/Indian accent default

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error("Speech recognition error:", e);
      setIsListening(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 sm:pb-6">
      {/* Dropzone Container */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFileUpload(e.dataTransfer.files);
        }}
        className={`relative rounded-2xl bg-bg-1 border transition-all ${
          isDragging
            ? "border-accent ring-2 ring-accent/20 bg-bg-2"
            : "border-line-2 focus-within:border-accent/60 shadow-lg"
        }`}
      >
        {/* Pending Attachment Pills */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 pb-0">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bg-2 border border-line-2 text-xs text-fg-0 animate-in fade-in"
              >
                {att.isUploading ? (
                  <Loader2 className="w-3.5 h-3.5 text-accent animate-spin" />
                ) : att.fileType.includes("image") ? (
                  <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                ) : (
                  <FileText className="w-3.5 h-3.5 text-accent" />
                )}
                <span className="max-w-[160px] truncate font-medium">{att.fileName}</span>
                <span className="text-[10px] text-fg-3">({formatFileSize(att.fileSize)})</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="p-0.5 rounded-full hover:bg-bg-3 text-fg-3 hover:text-fg-1 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Text Input Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onInputChange?.(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          placeholder={defaultPlaceholder}
          rows={1}
          disabled={disabled}
          className="w-full bg-transparent px-4 py-3 text-[14px] text-fg-0 placeholder:text-fg-3 focus:outline-none resize-none min-h-[48px] max-h-[200px]"
        />

        {/* Toolbar & Controls */}
        <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
          {/* Left Actions: Attach File + Voice */}
          <div className="flex items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.png,.jpg,.jpeg"
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach document or image (PDF, Word, Excel, CSV, PNG)"
              className="p-2 rounded-xl text-fg-3 hover:text-fg-0 hover:bg-bg-2 transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleSpeechRecognition}
              title={isListening ? "Listening... Click to stop" : "Voice input"}
              className={`p-2 rounded-xl transition-colors ${
                isListening
                  ? "bg-red-500/15 text-red-400 animate-pulse border border-red-500/30"
                  : "text-fg-3 hover:text-fg-0 hover:bg-bg-2"
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {/* Right Action: Dynamic Send / Stop Button */}
          <div>
            {isStreaming ? (
              <button
                type="button"
                onClick={onStopGeneration}
                title="Stop generating"
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-fg-0 text-bg-0 hover:opacity-90 shadow-sm transition-all"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                disabled={(!text.trim() && attachments.length === 0) || disabled}
                title="Send message"
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-accent text-[var(--accent-fg)] disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 shadow-sm transition-all"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Disclaimers & Info */}
      <div className="mt-2 text-center text-[11px] text-fg-3">
        {brandName} may produce inaccurate information. Verify official details on{" "}
        <a
          href="https://sewasetu.assam.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          Sewa Setu
        </a>
        .
      </div>
    </div>
  );
}
