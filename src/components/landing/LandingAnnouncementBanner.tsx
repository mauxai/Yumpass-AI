"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, X } from "lucide-react";

export function LandingAnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative z-50 bg-gradient-to-r from-accent/15 via-purple-500/10 to-emerald-500/15 border-b border-line/80 backdrop-blur-md overflow-hidden text-fg-0"
        >
          <div className="max-w-7xl mx-auto px-4 py-2 sm:py-2.5 flex items-center justify-between gap-3 text-[12px] sm:text-[13px]">
            {/* Center Announcement Content */}
            <div className="flex-1 flex items-center justify-center gap-2 sm:gap-3 flex-wrap text-center">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-[var(--accent-fg)] font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider shadow-xs shrink-0">
                <Sparkles className="w-3 h-3 fill-current/30" />
                <span>New</span>
              </span>

              <span className="font-semibold text-fg-0">
                Native Assamese (অসমীয়া) AI Chat &amp; Google Play Android App are live!
              </span>

              <Link
                href="/register"
                className="inline-flex items-center gap-1 font-bold text-accent hover:underline shrink-0"
              >
                <span>Get 10 Free Credits</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Dismiss Button */}
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss banner"
              className="p-1 rounded-md text-fg-3 hover:text-fg-0 hover:bg-bg-2/60 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
