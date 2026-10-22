"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher, type LangOption } from "@/components/LanguageSwitcher";
import { Sparkles, Menu, X, ArrowRight, User } from "lucide-react";

interface LandingHeaderProps {
  brandName?: string;
  brandLogo?: string;
  languages?: LangOption[];
  sessionUser?: { name?: string | null; email?: string | null; image?: string | null } | null;
}

export function LandingHeader({
  brandName = "Yumpass AI",
  brandLogo = "",
  languages = [],
  sessionUser = null,
}: LandingHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on ESC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Format brand name cleanly and avoid duplicate "Studio" tags
  const cleanBrandName = brandName.replace(/studio/i, "").trim() || "Yumpass AI";

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "AI Chat", href: "#features" },
    { label: "Image Studio", href: "#image-studio" },
    { label: "Video Studio", href: "#video-studio" },
    { label: "Pricing", href: "#pricing" },
    { label: "Google Play", href: "#app" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-bg-0/90 backdrop-blur-md border-b border-line shadow-sm py-3"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo & Title */}
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent via-accent/90 to-purple-500 flex items-center justify-center text-[var(--accent-fg)] font-black text-[18px] shadow-lg shadow-accent/25 ring-1 ring-white/20 group-hover:scale-105 transition-transform overflow-hidden shrink-0">
            {brandLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brandLogo} alt={cleanBrandName} className="w-full h-full object-cover" />
            ) : (
              <Sparkles className="w-5 h-5 text-current fill-current/30" />
            )}
          </div>
          <div className="flex flex-col text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[17px] tracking-tight text-fg-0 group-hover:text-accent transition-colors leading-none">
                {cleanBrandName}
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-accent/15 text-accent border border-accent/25 rounded-md uppercase tracking-wider leading-none">
                AI
              </span>
            </div>
            <span className="text-[11px] text-fg-3 font-medium mt-1 leading-none hidden sm:inline">
              Multilingual AI &amp; Creative Studio
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 bg-bg-1/80 backdrop-blur-md border border-line px-3.5 py-1.5 rounded-full shadow-sm">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] font-medium text-fg-2 hover:text-fg-0 px-3 py-1.5 rounded-md hover:bg-bg-2/70 transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {languages.length > 1 && <LanguageSwitcher languages={languages} />}
          <ThemeToggle />

          {sessionUser ? (
            <Link
              href="/studio/image"
              className="inline-flex items-center gap-2 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-semibold text-[13px] h-9 px-4 rounded-lg shadow-sm shadow-accent/20 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5" />
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="text-[13px] font-medium text-fg-2 hover:text-fg-0 px-3 py-2 rounded-lg hover:bg-bg-2 transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-semibold text-[13px] h-9 px-4 sm:px-5 rounded-lg shadow-sm shadow-accent/25 transition-all hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 rounded-lg border border-line bg-bg-1 text-fg-2 hover:text-fg-0 hover:bg-bg-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[65px] bg-bg-1/95 backdrop-blur-xl border-b border-line shadow-2xl p-6 transition-all duration-200">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] font-medium text-fg-1 hover:text-accent hover:bg-bg-2 px-3 py-2.5 rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-line flex flex-col gap-2.5">
              {sessionUser ? (
                <Link
                  href="/studio/image"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-accent text-[var(--accent-fg)] font-semibold text-[14px]"
                >
                  Enter Studio
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg border border-line text-fg-1 hover:bg-bg-2 font-medium text-[14px]"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg bg-accent text-[var(--accent-fg)] font-semibold text-[14px] shadow-sm shadow-accent/25"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
