"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";

function GooglePlayMiniIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.609 1.814L13.792 12 3.61 22.186a1.986 1.986 0 01-.61-1.424V3.238c0-.55.228-1.047.609-1.424z"
        fill="#00D2FF"
      />
      <path
        d="M17.202 8.59l-3.41 3.41 3.41 3.41 3.86-2.206a1.455 1.455 0 000-2.408l-3.86-2.206z"
        fill="#FFCE00"
      />
      <path
        d="M3.609 1.814l10.183 10.186 3.41-3.41L4.858 1.18c-.426-.24-.925-.236-1.249.634z"
        fill="#00F076"
      />
      <path
        d="M13.792 12L3.609 22.186c.324.87.823.874 1.249.634l12.344-7.41-3.41-3.41z"
        fill="#FF3A44"
      />
    </svg>
  );
}

export function MobileFloatingBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when scrolled past hero section
      if (window.scrollY > 350) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Quick mobile actions"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="fixed bottom-4 inset-x-4 z-40 md:hidden flex items-center justify-center pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-2 bg-bg-1/95 backdrop-blur-xl border border-line-2/80 rounded-full p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.35)] ring-1 ring-white/10 max-w-sm w-full">
            <Link
              href="/register"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[13px] h-10 px-4 rounded-full shadow-md shadow-accent/25 transition-transform active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 fill-current/30 shrink-0" />
              <span>Start Free • 10 Credits</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>

            <a
              href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download Yumpass on Google Play"
              className="inline-flex items-center justify-center gap-1.5 bg-bg-2 hover:bg-bg-3 border border-line text-fg-0 font-semibold text-[12px] h-10 px-3.5 rounded-full transition-transform active:scale-95 shrink-0"
            >
              <GooglePlayMiniIcon className="w-4 h-4" />
              <span>Get App</span>
            </a>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
