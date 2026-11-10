"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/(admin)/admin/settings/actions";
import { toast } from "@/lib/toast";
import { useT } from "@/lib/i18n";

type Initial = {
  freeCreditEnabled: boolean;
  freeCreditAmount: number;
  dailyFreeCreditEnabled: boolean;
  dailyFreeCreditAmount: number;
  dailyChatTokensFree?: number;
  dailyChatTokensPaid?: number;
};

export function BusinessForm({ initial }: { initial: Initial }) {
  const { t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();

  const [freeCreditEnabled, setFreeCreditEnabled] = useState(initial.freeCreditEnabled);
  const [freeCreditAmount, setFreeCreditAmount] = useState(
    initial.freeCreditAmount > 0 ? String(initial.freeCreditAmount) : "15"
  );

  const [dailyFreeCreditEnabled, setDailyFreeCreditEnabled] = useState(initial.dailyFreeCreditEnabled);
  const [dailyFreeCreditAmount, setDailyFreeCreditAmount] = useState(
    initial.dailyFreeCreditAmount > 0 ? String(initial.dailyFreeCreditAmount) : "10"
  );

  const [dailyChatTokensFree, setDailyChatTokensFree] = useState(
    String(initial.dailyChatTokensFree || 15000)
  );
  const [dailyChatTokensPaid, setDailyChatTokensPaid] = useState(
    String(initial.dailyChatTokensPaid || 100000)
  );

  const dirty =
    freeCreditEnabled !== initial.freeCreditEnabled ||
    parseInt(freeCreditAmount || "0", 10) !== initial.freeCreditAmount ||
    dailyFreeCreditEnabled !== initial.dailyFreeCreditEnabled ||
    parseInt(dailyFreeCreditAmount || "0", 10) !== initial.dailyFreeCreditAmount ||
    parseInt(dailyChatTokensFree || "0", 10) !== (initial.dailyChatTokensFree || 15000) ||
    parseInt(dailyChatTokensPaid || "0", 10) !== (initial.dailyChatTokensPaid || 100000);

  function handleReset() {
    setFreeCreditEnabled(initial.freeCreditEnabled);
    setFreeCreditAmount(initial.freeCreditAmount > 0 ? String(initial.freeCreditAmount) : "15");
    setDailyFreeCreditEnabled(initial.dailyFreeCreditEnabled);
    setDailyFreeCreditAmount(initial.dailyFreeCreditAmount > 0 ? String(initial.dailyFreeCreditAmount) : "10");
    setDailyChatTokensFree(String(initial.dailyChatTokensFree || 15000));
    setDailyChatTokensPaid(String(initial.dailyChatTokensPaid || 100000));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const regAmount = parseInt(freeCreditAmount || "0", 10);
    if (freeCreditEnabled && (isNaN(regAmount) || regAmount <= 0)) {
      toast.error(t("adminBusiness.errorPositiveNumber"));
      return;
    }

    const dailyAmount = parseInt(dailyFreeCreditAmount || "0", 10);
    if (dailyFreeCreditEnabled && (isNaN(dailyAmount) || dailyAmount <= 0)) {
      toast.error("Please enter a valid positive number for daily free credits.");
      return;
    }

    const tokensFree = parseInt(dailyChatTokensFree || "0", 10);
    const tokensPaid = parseInt(dailyChatTokensPaid || "0", 10);
    if (isNaN(tokensFree) || tokensFree <= 0 || isNaN(tokensPaid) || tokensPaid <= 0) {
      toast.error("Please enter positive token limit values.");
      return;
    }

    start(async () => {
      const id = toast.loading(t("adminBusiness.toastSaving"));
      const res = await saveSettings("business", [
        { key: "business.free_credit_enabled",           value: freeCreditEnabled ? "true" : "false" },
        { key: "business.free_credit_amount",            value: freeCreditEnabled ? String(regAmount) : "0" },
        { key: "business.daily_free_credit_enabled",     value: dailyFreeCreditEnabled ? "true" : "false" },
        { key: "business.daily_free_credit_amount",      value: dailyFreeCreditEnabled ? String(dailyAmount) : "0" },
        { key: "business.daily_chat_token_limit_free",   value: String(tokensFree) },
        { key: "business.daily_chat_token_limit_paid",   value: String(tokensPaid) },
      ]);
      if (res.ok) {
        toast.resolve(id, "success", t("adminBusiness.toastSaved"));
        router.refresh();
      } else {
        toast.resolve(id, "error", res.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-5">

        {/* ── Daily Free Credits ────────────────────────────────── */}
        <section className="rounded-xl border border-line bg-bg-1 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-line">
            <div className="text-[14px] font-semibold text-fg-0">Daily Free Credits Allowance</div>
            <div className="text-[12px] text-fg-2 mt-0.5">
              Automatically refresh a set amount of free credits for every user every 24 hours (UTC midnight). Unused daily credits reset and do not accumulate.
            </div>
          </div>
          <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-0">

            {/* Toggle row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[13px] font-medium text-fg-0">Enable Daily Free Credits</div>
                <div className="text-[12px] text-fg-2 mt-0.5">
                  When enabled, all users receive this daily allowance every day.
                </div>
              </div>
              <button
                type="button"
                dir="ltr"
                role="switch"
                aria-checked={dailyFreeCreditEnabled}
                onClick={() => setDailyFreeCreditEnabled((v) => !v)}
                className={`relative shrink-0 inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-line ${
                  dailyFreeCreditEnabled ? "bg-accent" : "bg-bg-3 border border-line-2"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform ${
                    dailyFreeCreditEnabled ? "translate-x-[22px]" : "translate-x-[4px]"
                  }`}
                />
              </button>
            </div>

            {/* Amount — slides in when enabled */}
            <div
              className={`overflow-hidden transition-all duration-200 ${
                dailyFreeCreditEnabled ? "max-h-40 mt-5 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pt-5 border-t border-line">
                <label className="block text-[12px] font-medium text-fg-1 mb-1.5">
                  Daily Free Credit Amount
                  <span className="text-[var(--danger)] ml-0.5">*</span>
                </label>
                <div className="flex items-center gap-3 max-w-[280px]">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={dailyFreeCreditAmount}
                    onChange={(e) => setDailyFreeCreditAmount(e.target.value)}
                    placeholder="e.g. 10"
                    className="flex-1 h-9 px-3 rounded-[6px] bg-bg-2 border border-line-2 text-fg-0 text-[13px] mono outline-none focus:border-accent-line placeholder:text-fg-4"
                    tabIndex={dailyFreeCreditEnabled ? 0 : -1}
                  />
                  <span className="text-[12px] text-fg-2 shrink-0">{t("adminBusiness.unitCredits")}</span>
                </div>
                <p className="text-[11px] text-fg-3 mt-1.5">
                  Each user will have their free balance restored to this amount daily. Purchased credits remain untouched.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* ── Daily Chat Token Allowances ─────────────────────── */}
        <section className="rounded-xl border border-line bg-bg-1 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-line">
            <div className="text-[14px] font-semibold text-fg-0">Daily Chat Token Allowances</div>
            <div className="text-[12px] text-fg-2 mt-0.5">
              Control the invisible daily token ceiling for free trial vs paid subscribers. A 90% upgrade warning will appear when users approach this limit.
            </div>
          </div>
          <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[12px] font-medium text-fg-1 mb-1.5">
                  Free Users Daily Token Limit
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={dailyChatTokensFree}
                    onChange={(e) => setDailyChatTokensFree(e.target.value)}
                    placeholder="15000"
                    className="flex-1 h-9 px-3 rounded-[6px] bg-bg-2 border border-line-2 text-fg-0 text-[13px] mono outline-none focus:border-accent-line placeholder:text-fg-4"
                  />
                  <span className="text-[12px] text-fg-2 shrink-0">Tokens/Day</span>
                </div>
                <p className="text-[11px] text-fg-3 mt-1.5">
                  Default is 15,000 tokens (~15-20 chat questions). Resets at 00:00 UTC.
                </p>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-fg-1 mb-1.5">
                  Paid Plan Users Base Daily Token Limit
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="5000"
                    step="5000"
                    value={dailyChatTokensPaid}
                    onChange={(e) => setDailyChatTokensPaid(e.target.value)}
                    placeholder="100000"
                    className="flex-1 h-9 px-3 rounded-[6px] bg-bg-2 border border-line-2 text-fg-0 text-[13px] mono outline-none focus:border-accent-line placeholder:text-fg-4"
                  />
                  <span className="text-[12px] text-fg-2 shrink-0">Tokens/Day</span>
                </div>
                <p className="text-[11px] text-fg-3 mt-1.5">
                  Default is 100,000+ tokens (~100-150 chat questions). Scales up with plan credits.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Registration ─────────────────────────────────────── */}
        <section className="rounded-xl border border-line bg-bg-1 overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-line">
            <div className="text-[14px] font-semibold text-fg-0">{t("adminBusiness.sectionRegistration")}</div>
            <div className="text-[12px] text-fg-2 mt-0.5">
              {t("adminBusiness.sectionRegistrationDesc")}
            </div>
          </div>
          <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-0">

            {/* Toggle row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[13px] font-medium text-fg-0">{t("adminBusiness.labelFreeCredits")}</div>
                <div className="text-[12px] text-fg-2 mt-0.5">
                  {t("adminBusiness.hintFreeCredits")}
                </div>
              </div>
              <button
                type="button"
                dir="ltr"
                role="switch"
                aria-checked={freeCreditEnabled}
                onClick={() => setFreeCreditEnabled((v) => !v)}
                className={`relative shrink-0 inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-line ${
                  freeCreditEnabled ? "bg-accent" : "bg-bg-3 border border-line-2"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform ${
                    freeCreditEnabled ? "translate-x-[22px]" : "translate-x-[4px]"
                  }`}
                />
              </button>
            </div>

            {/* Amount — slides in when enabled */}
            <div
              className={`overflow-hidden transition-all duration-200 ${
                freeCreditEnabled ? "max-h-40 mt-5 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="pt-5 border-t border-line">
                <label className="block text-[12px] font-medium text-fg-1 mb-1.5">
                  {t("adminBusiness.labelAmount")}
                  <span className="text-[var(--danger)] ml-0.5">*</span>
                </label>
                <div className="flex items-center gap-3 max-w-[280px]">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={freeCreditAmount}
                    onChange={(e) => setFreeCreditAmount(e.target.value)}
                    placeholder="e.g. 50"
                    className="flex-1 h-9 px-3 rounded-[6px] bg-bg-2 border border-line-2 text-fg-0 text-[13px] mono outline-none focus:border-accent-line placeholder:text-fg-4"
                    tabIndex={freeCreditEnabled ? 0 : -1}
                  />
                  <span className="text-[12px] text-fg-2 shrink-0">{t("adminBusiness.unitCredits")}</span>
                </div>
                <p className="text-[11px] text-fg-3 mt-1.5">
                  {t("adminBusiness.hintAmount")}
                </p>
              </div>
            </div>

          </div>
        </section>

      </div>

      {/* Sticky action bar */}
      <div className="mt-6 sm:mt-8 flex items-center justify-between gap-4 sticky bottom-0 bg-bg-0/90 backdrop-blur-sm border-t border-line py-4 sm:py-5 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10">
        <div className="text-[12px] text-fg-3 min-w-0 truncate">
          {dirty ? t("adminBusiness.unsavedChanges") : t("adminBusiness.allChangesSaved")}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {dirty && (
            <button
              type="button"
              onClick={handleReset}
              disabled={pending}
              className="h-9 px-3 sm:px-4 inline-flex items-center rounded-[6px] border border-line-2 bg-transparent text-fg-1 text-[13px] font-medium hover:bg-bg-2 transition-colors disabled:opacity-50"
            >
              {t("adminBusiness.reset")}
            </button>
          )}
          <button
            type="submit"
            disabled={pending || !dirty}
            className="h-9 px-4 inline-flex items-center rounded-[6px] bg-accent text-[var(--accent-fg)] text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {pending ? t("adminBusiness.saving") : t("adminBusiness.saveChanges")}
          </button>
        </div>
      </div>
    </form>
  );
}
