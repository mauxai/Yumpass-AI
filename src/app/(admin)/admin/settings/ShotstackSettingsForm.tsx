"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label, Switch } from "@/components/ui";
import { saveSettings } from "./actions";
import { Clapperboard, Key, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

type Initial = {
  stageApiKey: string;
  prodApiKey: string;
  environment: string;
  defaultCreditCost: string;
  enabled: boolean;
};

export function ShotstackSettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [stageApiKey, setStageApiKey] = useState(initial.stageApiKey);
  const [prodApiKey, setProdApiKey] = useState(initial.prodApiKey);
  const [environment, setEnvironment] = useState(initial.environment || "stage");
  const [defaultCreditCost, setDefaultCreditCost] = useState(initial.defaultCreditCost || "3");
  const [enabled, setEnabled] = useState(initial.enabled);

  const [showStageKey, setShowStageKey] = useState(false);
  const [showProdKey, setShowProdKey] = useState(false);

  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const dirty =
    stageApiKey !== initial.stageApiKey ||
    prodApiKey !== initial.prodApiKey ||
    environment !== initial.environment ||
    defaultCreditCost !== initial.defaultCreditCost ||
    enabled !== initial.enabled;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSettings("shotstack", [
        { key: "shotstack.stageApiKey", value: stageApiKey },
        { key: "shotstack.prodApiKey", value: prodApiKey },
        // Also keep shotstack.apiKey pointing to the active key for backward compatibility
        { key: "shotstack.apiKey", value: environment === "v1" ? prodApiKey : stageApiKey },
        { key: "shotstack.environment", value: environment },
        { key: "shotstack.defaultCreditCost", value: defaultCreditCost },
        { key: "shotstack.enabled", value: String(enabled) },
      ]);
      if (res.ok) {
        setMsg({ tone: "ok", text: "Shotstack Video Editing configuration saved successfully." });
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
              <Clapperboard className="w-4 h-4 text-accent" />
              Shotstack Cloud Video Editor Configuration
            </div>
            <div className="text-[12px] text-fg-2 mt-1">
              Store your Stage (Sandbox) and Production API keys. Choose which environment to activate with a single switch.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-fg-2 font-medium">Video Editor</span>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
        </div>

        <div className="p-4 sm:p-8 space-y-6">
          {/* Active Environment Selector */}
          <div className="p-4 rounded-xl border border-accent/20 bg-accent/5 max-w-xl space-y-2">
            <Label htmlFor="shotstackEnv" className="text-[13px] font-semibold text-fg-0">
              Active Environment Mode
            </Label>
            <select
              id="shotstackEnv"
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-line bg-bg-1 text-fg-0 text-[13px] font-medium"
            >
              <option value="stage">Sandbox / Stage (Free testing, renders with Shotstack watermark)</option>
              <option value="v1">Production / Live (Paid plan, high-speed rendering without watermark)</option>
            </select>
            <div className="text-[11px] text-fg-2 flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              <span>
                Currently active: <strong className="text-fg-0">{environment === "v1" ? "Production Key" : "Sandbox / Stage Key"}</strong>
              </span>
            </div>
          </div>

          <div className="space-y-5 max-w-xl">
            {/* Stage / Sandbox API Key */}
            <div className={`p-4 rounded-lg border transition-all ${environment === "stage" ? "border-accent bg-accent/[0.02]" : "border-line bg-bg-2/30 opacity-75"}`}>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="shotstackStageKey" className="flex items-center gap-1.5 text-[13px] font-medium text-fg-0">
                  <Key className="w-3.5 h-3.5 text-fg-3" />
                  Sandbox (Stage) API Key
                </Label>
                {environment === "stage" && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-accent/15 text-accent">
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  id="shotstackStageKey"
                  type={showStageKey ? "text" : "password"}
                  value={stageApiKey}
                  onChange={(e) => setStageApiKey(e.target.value)}
                  placeholder="stage_... or paste Sandbox API key"
                  className="font-mono text-[13px] pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowStageKey(!showStageKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-fg-3 hover:text-fg-0 px-2 py-1 rounded transition-colors"
                >
                  {showStageKey ? "Hide" : "Show"}
                </button>
              </div>
              <p className="text-[11px] text-fg-3 mt-1.5">
                From your{" "}
                <a
                  href="https://dashboard.shotstack.io/api-keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent underline"
                >
                  Shotstack Dashboard
                </a>{" "}
                under <strong>Sandbox / Stage</strong>.
              </p>
            </div>

            {/* Production API Key */}
            <div className={`p-4 rounded-lg border transition-all ${environment === "v1" ? "border-accent bg-accent/[0.02]" : "border-line bg-bg-2/30 opacity-75"}`}>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="shotstackProdKey" className="flex items-center gap-1.5 text-[13px] font-medium text-fg-0">
                  <Key className="w-3.5 h-3.5 text-fg-3" />
                  Production API Key
                </Label>
                {environment === "v1" && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-accent/15 text-accent">
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  id="shotstackProdKey"
                  type={showProdKey ? "text" : "password"}
                  value={prodApiKey}
                  onChange={(e) => setProdApiKey(e.target.value)}
                  placeholder="v1_... or paste Production API key"
                  className="font-mono text-[13px] pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowProdKey(!showProdKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-fg-3 hover:text-fg-0 px-2 py-1 rounded transition-colors"
                >
                  {showProdKey ? "Hide" : "Show"}
                </button>
              </div>
              <p className="text-[11px] text-fg-3 mt-1.5">
                From your{" "}
                <a
                  href="https://dashboard.shotstack.io/api-keys"
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent underline"
                >
                  Shotstack Dashboard
                </a>{" "}
                under <strong>Production (v1)</strong>.
              </p>
            </div>

            {/* Credit Cost */}
            <div className="space-y-2">
              <Label htmlFor="defaultCreditCost" className="text-[13px] font-medium text-fg-0">
                Credit Cost Per Render
              </Label>
              <Input
                id="defaultCreditCost"
                type="number"
                min="1"
                max="50"
                value={defaultCreditCost}
                onChange={(e) => setDefaultCreditCost(e.target.value)}
                className="text-[13px]"
              />
              <p className="text-[11px] text-fg-3">Credits deducted from user account per render request.</p>
            </div>
          </div>

          {/* Webhook info banner */}
          <div className="p-4 rounded-lg bg-bg-2/50 border border-line max-w-xl space-y-1.5">
            <div className="text-[12px] font-medium text-fg-0 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              Automatic Ingestion & Auto-Refund
            </div>
            <p className="text-[11px] text-fg-2 leading-relaxed">
              When a user renders a video, the system queries the active environment. Once the render completes, the video is
              automatically ingested into permanent Cloudflare R2 / local storage. If Shotstack reports any render failure, user credits are automatically refunded.
            </p>
          </div>
        </div>

        <div className="px-4 sm:px-8 py-3 bg-bg-2/30 border-t border-line flex items-center justify-between">
          <div className="text-[12px]">
            {msg && (
              <span className={msg.tone === "ok" ? "text-emerald-500 font-medium" : "text-rose-500 font-medium"}>
                {msg.text}
              </span>
            )}
          </div>
          <Button type="submit" disabled={!dirty || pending} size="sm">
            {pending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </section>
    </form>
  );
}
