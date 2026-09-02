"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label } from "@/components/ui";
import { saveSettings } from "./actions";
import { Sparkles, Key, Database, RefreshCw, AlertCircle } from "lucide-react";

type Initial = {
  pineconeApiKey: string;
  pineconeIndex: string;
  openaiApiKey: string;
};

export function PineconeRagSettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [pineconeApiKey, setPineconeApiKey] = useState(initial.pineconeApiKey);
  const [pineconeIndex, setPineconeIndex] = useState(initial.pineconeIndex || "assam-ai-knowledge");
  const [openaiApiKey, setOpenAIKey] = useState(initial.openaiApiKey);
  const [showKey, setShowKey] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty =
    pineconeApiKey !== initial.pineconeApiKey ||
    pineconeIndex !== initial.pineconeIndex ||
    openaiApiKey !== initial.openaiApiKey;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSettings("rag", [
        { key: "pinecone_api_key", value: pineconeApiKey },
        { key: "pinecone_index", value: pineconeIndex },
        { key: "openai_api_key", value: openaiApiKey },
      ]);
      if (res.ok) {
        setMsg({ tone: "ok", text: "Pinecone & RAG configuration saved successfully." });
        router.refresh();
      } else {
        setMsg({ tone: "err", text: res.error });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-xl border border-line bg-bg-1 overflow-hidden">
        <div className="px-4 sm:px-8 py-4 sm:py-5 border-b border-line flex items-center justify-between">
          <div>
            <div className="text-[15px] font-semibold text-fg-0 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              Pinecone Vector DB &amp; Knowledge Base RAG
            </div>
            <div className="text-[12px] text-fg-2 mt-1">
              Connect your vector database index for indexing and retrieving verified Assam schemes, guidelines, and institutional documents.
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-8 space-y-6">
          {/* Pinecone API Key */}
          <div className="space-y-2 max-w-xl">
            <Label htmlFor="pineconeKey" className="flex items-center gap-1.5 text-[13px] font-medium text-fg-0">
              <Key className="w-3.5 h-3.5 text-fg-3" />
              Pinecone API Key
            </Label>
            <div className="relative">
              <Input
                id="pineconeKey"
                type={showKey ? "text" : "password"}
                value={pineconeApiKey}
                onChange={(e) => setPineconeApiKey(e.target.value)}
                placeholder="pcsk_..."
                className="font-mono text-[13px] pr-20"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-fg-3 hover:text-fg-0 px-2 py-1 rounded transition-colors"
              >
                {showKey ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Pinecone Index Name */}
          <div className="space-y-2 max-w-xl">
            <Label htmlFor="pineconeIndex" className="flex items-center gap-1.5 text-[13px] font-medium text-fg-0">
              <Database className="w-3.5 h-3.5 text-fg-3" />
              Pinecone Index Name
            </Label>
            <Input
              id="pineconeIndex"
              type="text"
              value={pineconeIndex}
              onChange={(e) => setPineconeIndex(e.target.value)}
              placeholder="assam-ai-knowledge"
              className="font-mono text-[13px]"
            />
            <p className="text-[11px] text-fg-3">
              Must be created with dimensions <code className="text-accent font-mono">1536</code> (cosine distance) for OpenAI <code className="text-accent font-mono">text-embedding-3-small</code>.
            </p>
          </div>

          {/* OpenAI API Key for Embeddings */}
          <div className="space-y-2 max-w-xl">
            <Label htmlFor="openaiKey" className="flex items-center gap-1.5 text-[13px] font-medium text-fg-0">
              <Key className="w-3.5 h-3.5 text-fg-3" />
              OpenAI API Key (for RAG Embeddings)
            </Label>
            <Input
              id="openaiKey"
              type="password"
              value={openaiApiKey}
              onChange={(e) => setOpenAIKey(e.target.value)}
              placeholder="sk-..."
              className="font-mono text-[13px]"
            />
            <p className="text-[11px] text-fg-3">
              Used to generate 1536-dimensional vector embeddings when ingesting and querying documents.
            </p>
          </div>
        </div>

        {/* Form Footer */}
        <div className="px-4 sm:px-8 py-3 bg-bg-2 border-t border-line flex items-center justify-between">
          <div>
            {msg && (
              <span className={`text-xs ${msg.tone === "ok" ? "text-emerald-500 font-medium" : "text-red-500"}`}>
                {msg.text}
              </span>
            )}
          </div>
          <Button type="submit" disabled={!dirty || pending}>
            {pending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </section>
    </form>
  );
}
