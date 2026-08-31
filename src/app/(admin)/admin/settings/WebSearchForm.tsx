"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label, Switch } from "@/components/ui";
import { saveSettings } from "./actions";
import { Globe, Key, ShieldCheck, Zap } from "lucide-react";

type Initial = {
  tavilyApiKey: string;
  webSearchEnabled: boolean;
};

export function WebSearchForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [tavilyApiKey, setTavilyApiKey] = useState(initial.tavilyApiKey);
  const [webSearchEnabled, setWebSearchEnabled] = useState(initial.webSearchEnabled);
  const [showKey, setShowKey] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty =
    tavilyApiKey !== initial.tavilyApiKey ||
    webSearchEnabled !== initial.webSearchEnabled;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSettings("ai", [
        { key: "ai.tavily_api_key", value: tavilyApiKey },
        { key: "ai.web_search_enabled", value: webSearchEnabled ? "true" : "false" },
      ]);
      if (res.ok) {
        setMsg({ tone: "ok", text: "Web search configuration saved successfully." });
        router.refresh();
      } else {
        setMsg({ tone: "err", text: res.error });
      }
    });
  }

  function onReset() {
    setTavilyApiKey(initial.tavilyApiKey);
    setWebSearchEnabled(initial.webSearchEnabled);
    setMsg(null);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-xl border border-line bg-bg-1 overflow-hidden">
        <div className="px-4 sm:px-8 py-4 sm:py-5 border-b border-line flex items-center justify-between">
          <div>
            <div className="text-[15px] font-semibold text-fg-0 flex items-center gap-2">
              <Globe className="w-4 h-4 text-accent" />
              Tavily AI Live Search Engine
            </div>
            <div className="text-[12px] text-fg-2 mt-1">
              Enable real-time search triggers for Assam AI to retrieve current government notifications, exam dates, schedules, and live news.
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-8 space-y-6">
          {/* Master Enable/Disable Switch */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-line bg-bg-0/50">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-fg-0">Enable Live Web Search</div>
              <div className="text-xs text-fg-2">
                When enabled, Assam AI will automatically trigger web search for current events and real-time queries.
              </div>
            </div>
            <Switch
              checked={webSearchEnabled}
              onCheckedChange={setWebSearchEnabled}
            />
          </div>

          {/* Tavily API Key Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Tavily API Key</Label>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="text-xs text-accent hover:underline"
              >
                {showKey ? "Hide Key" : "Show Key"}
              </button>
            </div>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                value={tavilyApiKey}
                onChange={(e) => setTavilyApiKey(e.target.value)}
                placeholder="tvly-xxxxxxxxxxxxxxxxxxxx"
                className="font-mono text-sm"
              />
            </div>
            <p className="text-[11px] text-fg-3">
              Get your free or pro API key at{" "}
              <a
                href="https://tavily.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline"
              >
                tavily.com
              </a>
              . If not provided here, the server will fallback to process.env.TAVILY_API_KEY.
            </p>
          </div>

          {/* Feature Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-bg-2/50 border border-line-2 text-xs space-y-1">
              <div className="font-semibold text-fg-0 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-accent" />
                In-Memory LRU Cache
              </div>
              <div className="text-fg-3 text-[11px]">
                Caches results for 20 minutes to save API credits & ensure &lt;5ms response on repeat queries.
              </div>
            </div>

            <div className="p-3 rounded-lg bg-bg-2/50 border border-line-2 text-xs space-y-1">
              <div className="font-semibold text-fg-0 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Anti-Hallucination
              </div>
              <div className="text-fg-3 text-[11px]">
                Validates and binds citations to real, verified URLs before displaying to users.
              </div>
            </div>

            <div className="p-3 rounded-lg bg-bg-2/50 border border-line-2 text-xs space-y-1">
              <div className="font-semibold text-fg-0 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-blue-400" />
                Server-Side Secure
              </div>
              <div className="text-fg-3 text-[11px]">
                API keys are kept strictly on the backend and never exposed to browser clients.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Action Bar */}
      <div className="mt-6 sm:mt-8 flex items-center justify-between gap-4 sticky bottom-0 bg-bg-0/90 backdrop-blur-sm border-t border-line py-4 sm:py-5 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10">
        <div className="text-[12px] min-w-0 truncate">
          {msg ? (
            <span className={msg.tone === "ok" ? "text-accent" : "text-[var(--danger)]"}>
              {msg.text}
            </span>
          ) : dirty ? (
            <span className="text-fg-2">Unsaved changes. Click save to apply.</span>
          ) : (
            <span className="text-fg-3">All search settings saved.</span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {dirty && (
            <button
              type="button"
              onClick={onReset}
              disabled={pending}
              className="h-9 px-3 rounded-[6px] bg-transparent border border-line-2 text-fg-1 text-[13px] font-medium hover:bg-bg-2 transition-colors"
            >
              Reset
            </button>
          )}
          <Button variant="primary" size="md" type="submit" disabled={pending || !dirty}>
            {pending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}
