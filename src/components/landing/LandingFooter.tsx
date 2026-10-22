"use client";

import Link from "next/link";
import { Sparkles, ArrowUpRight, ExternalLink } from "lucide-react";

interface LandingFooterProps {
  brandName?: string;
  brandLogo?: string;
}

export function LandingFooter({
  brandName = "Yumpass AI",
  brandLogo = "",
}: LandingFooterProps) {
  const cleanBrandName = brandName.replace(/studio/i, "").trim() || "Yumpass AI";

  return (
    <footer className="border-t border-line bg-bg-1 text-fg-2 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-line">
          {/* Brand Column (Span 2 on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3 group inline-flex">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent via-accent/90 to-purple-500 flex items-center justify-center text-[var(--accent-fg)] font-black text-[18px] shadow-lg shadow-accent/25 ring-1 ring-white/20">
                {brandLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={brandLogo} alt={cleanBrandName} className="w-full h-full object-cover" />
                ) : (
                  <Sparkles className="w-5 h-5 text-current fill-current/30" />
                )}
              </div>
              <div>
                <div className="font-extrabold text-[18px] tracking-tight text-fg-0">
                  {cleanBrandName}
                </div>
                <div className="text-[11px] font-semibold text-fg-3 uppercase tracking-wider">
                  Multilingual AI &amp; Studio
                </div>
              </div>
            </Link>

            <p className="text-[13px] text-fg-2 max-w-sm leading-relaxed">
              The unified multi-purpose AI suite. Chat naturally in Assamese (অসমীয়া) &amp; English, analyze complex files, generate photorealistic visuals, and animate cinematic videos.
            </p>

            {/* System Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems Operational (99.99%)</span>
            </div>
          </div>

          {/* Column 1: Multi-Purpose AI */}
          <div className="space-y-3">
            <h4 className="text-[13px] font-bold uppercase tracking-wider text-fg-0">
              AI Capabilities
            </h4>
            <ul className="space-y-2 text-[13px]">
              <li>
                <a href="#features" className="hover:text-fg-0 transition-colors">
                  Multilingual AI Chat
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-fg-0 transition-colors">
                  Assamese (অসমীয়া) Support
                </a>
              </li>
              <li>
                <a href="#image-studio" className="hover:text-fg-0 transition-colors">
                  AI Image Studio
                </a>
              </li>
              <li>
                <a href="#video-studio" className="hover:text-fg-0 transition-colors">
                  AI Video Synthesis
                </a>
              </li>
              <li>
                <a href="#playground" className="hover:text-fg-0 transition-colors">
                  Generative Inpaint &amp; Fill
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Platform & Mobile */}
          <div className="space-y-3">
            <h4 className="text-[13px] font-bold uppercase tracking-wider text-fg-0">
              Platform &amp; Apps
            </h4>
            <ul className="space-y-2 text-[13px]">
              <li>
                <a
                  href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-fg-0 transition-colors flex items-center gap-1 text-emerald-400 font-semibold"
                >
                  <span>Google Play Store</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-fg-0 transition-colors">
                  Credit Plans &amp; Pricing
                </a>
              </li>
              <li>
                <a href="/api-docs" className="hover:text-fg-0 transition-colors">
                  REST API v1 Documentation
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-fg-0 transition-colors">
                  FAQ &amp; Knowledge Base
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Security */}
          <div className="space-y-3">
            <h4 className="text-[13px] font-bold uppercase tracking-wider text-fg-0">
              Legal &amp; Trust
            </h4>
            <ul className="space-y-2 text-[13px]">
              <li>
                <Link href="/privacy-policy" className="hover:text-fg-0 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="hover:text-fg-0 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-fg-0 transition-colors">
                  Sign In to Studio
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-fg-0 transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-fg-3">
          <div>
            &copy; {new Date().getFullYear()} {cleanBrandName}. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-fg-1 transition-colors">
              Privacy
            </Link>
            <Link href="/terms-of-service" className="hover:text-fg-1 transition-colors">
              Terms
            </Link>
            <a href="#top" className="hover:text-fg-1 transition-colors">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
