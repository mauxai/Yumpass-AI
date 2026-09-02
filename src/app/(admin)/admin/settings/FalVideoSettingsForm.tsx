"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label, Switch } from "@/components/ui";
import { saveSettings } from "./actions";
import { Film, Key, ShieldCheck, Video } from "lucide-react";

type Initial = {
  apiKey: string;
  defaultModel: string;
  defaultCreditCost: string;
};

export function FalVideoSettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [defaultModel, setDefaultModel] = useState(initial.defaultModel || "fal-ai/kling-video/v1.5/standard");
  const [defaultCreditCost, setDefaultCreditCost] = useState(initial.defaultCreditCost || "5");
  const [showKey, setShowKey] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty =
    apiKey !== initial.apiKey ||
    defaultModel !== initial.defaultModel ||
    defaultCreditCost !== initial.defaultCreditCost;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSettings("video", [
        { key: "fal.apiKey", value: apiKey },
        { key: "fal.defaultModel", value: defaultModel },
        { key: "fal.defaultCreditCost", value: defaultCreditCost },
      ]);
      if (res.ok) {
        setMsg({ tone: "ok", text: "Video Studio (FAL.ai) configuration saved successfully." });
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
              <Film className="w-4 h-4 text-accent" />
              FAL.ai Video Generation Pipeline
            </div>
            <div className="text-[12px] text-fg-2 mt-1">
              Configure credentials and defaults for Kling 1.5, Minimax Hailuo, Luma Dream Machine, and Wan 2.1 video generation.
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-8 space-y-6">
          {/* API Key */}
          <div className="space-y-2 max-w-xl">
            <Label htmlFor="falApiKey" className="flex items-center gap-1.5 text-[13px] font-medium text-fg-0">
              <Key className="w-3.5 h-3.5 text-fg-3" />
              FAL_KEY / API Key
            </Label>
            <div className="relative">
              <Input
                id="falApiKey"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="fal_..."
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
            <p className="text-[11px] text-fg-3">
              Obtain your API Key from your <a href="https://fal.ai/dashboard/keys" target="_blank" rel="noreferrer" className="text-accent underline">fal.ai dashboard</a>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
            {/* Default Model */}
            <div className="space-y-2">
              <Label htmlFor="defaultModel" className="text-[13px] font-medium text-fg-0">
                Default Video Model
              </Label>
              <select
                id="defaultModel"
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-[13px]"
              >
                <option value="fal-ai/kling-video/v1.5/standard">Kling 1.5 Standard (Default)</option>
                <option value="fal-ai/minimax-video">Minimax Hailuo Video</option>
                <option value="fal-ai/luma-dream-machine">Luma Dream Machine</option>
                <option value="fal-ai/wan-2.1/text-to-video">Wan 2.1 Fast Video</option>
              </select>
            </div>

            {/* Default Credit Cost */}
            <div className="space-y-2">
              <Label htmlFor="defaultCreditCost" className="text-[13px] font-medium text-fg-0">
                Default Credit Cost (per generation)
              </Label>
              <Input
                id="defaultCreditCost"
                type="number"
                min="1"
                max="50"
                value={defaultCreditCost}
                onChange={(e) => setDefaultCreditCost(e.target.value)}
                className="font-mono text-[13px]"
              />
            </div>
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
