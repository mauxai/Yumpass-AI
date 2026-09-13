"use client";

import React from "react";
import {
  Landmark,
  Compass,
  Briefcase,
  GraduationCap,
  Sprout,
  FileText,
  Languages,
  Sparkles,
  MapPin,
  FileQuestion,
} from "lucide-react";

interface QuickPromptCard {
  icon: React.ReactNode;
  category: string;
  title: string;
  prompt: string;
  badge?: string;
}

const QUICK_PROMPTS: QuickPromptCard[] = [
  {
    icon: <Landmark className="w-5 h-5 text-emerald-400" />,
    category: "Government Services",
    title: "Assam Sewa Setu Portal",
    prompt:
      "How do I apply for an OBC/SC/ST Certificate or Income Certificate on the Assam Sewa Setu portal?",
    badge: "Popular",
  },
  {
    icon: <GraduationCap className="w-5 h-5 text-indigo-400" />,
    category: "Education & Careers",
    title: "APSC & State Exams",
    prompt:
      "Explain the exam pattern, eligibility, and preparation strategy for APSC Combined Competitive Exam (CCE).",
  },
  {
    icon: <Compass className="w-5 h-5 text-sky-400" />,
    category: "Explore Assam",
    title: "Kaziranga & Majuli Safari",
    prompt:
      "Create a 3-day travel itinerary for Kaziranga National Park and Majuli island including safari zone details and ferry timings.",
  },
  {
    icon: <Languages className="w-5 h-5 text-cyan-400" />,
    category: "Translation & Docs",
    title: "অসমীয়া অনুবাদ & Documents",
    prompt:
      "Translate this message into natural Assamese, or summarize the key points of my attached document.",
    badge: "Multilingual",
  },
  {
    icon: <Briefcase className="w-5 h-5 text-amber-400" />,
    category: "Business & MSME",
    title: "Trade Licence & Schemes",
    prompt:
      "What are the eligibility criteria and documents required for GMC Trade Licence and Assam MSME subsidies?",
  },
  {
    icon: <FileText className="w-5 h-5 text-rose-400" />,
    category: "Land & Records",
    title: "Mission Basundhara",
    prompt:
      "How do I check Jamabandi land records online on the Dharitree portal under Mission Basundhara?",
  },
  {
    icon: <Sprout className="w-5 h-5 text-lime-400" />,
    category: "Agriculture",
    title: "Kisan Schemes & Farming",
    prompt:
      "What government financial assistance and paddy procurement schemes are active for Assam farmers?",
  },
  {
    icon: <FileQuestion className="w-5 h-5 text-purple-400" />,
    category: "Document Q&A",
    title: "Analyze PDF / Certificate",
    prompt:
      "I have attached a document. Please extract the key details, dates, and terms mentioned in it.",
    badge: "Docs",
  },
];

export interface CustomPrompt {
  title: string;
  prompt: string;
  category?: string;
  badge?: string;
}

interface ChatWelcomeProps {
  onSelectPrompt: (promptText: string) => void;
  userName?: string;
  brand?: { name: string; logo: string; slogan?: string };
  customPrompts?: CustomPrompt[];
}

export function ChatWelcome({
  onSelectPrompt,
  userName,
  brand = { name: "Assam AI", logo: "", slogan: "" },
  customPrompts,
}: ChatWelcomeProps) {
  const brandName = brand.name || "Assam AI";
  const brandSlogan =
    brand.slogan && brand.slogan !== "AI-powered photo editing"
      ? brand.slogan
      : "Your intelligent conversational assistant for Assam governance, citizen services, tourism, education, culture, and instant multilingual document analysis.";

  const activePrompts: QuickPromptCard[] =
    customPrompts && customPrompts.length > 0
      ? customPrompts.map((cp) => ({
          icon: <Sparkles className="w-5 h-5 text-accent" />,
          category: cp.category || "General",
          title: cp.title,
          prompt: cp.prompt,
          badge: cp.badge,
        }))
      : QUICK_PROMPTS;

  const displayPrompts = activePrompts.slice(0, 4);

  return (
    <div className="m-auto w-full max-w-4xl px-4 py-6 sm:py-8 pb-8 sm:pb-12 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300">
      {/* Brand Hero */}
      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-semibold mb-4 sm:mb-6 shadow-sm shrink-0">
        <Sparkles className="w-3.5 h-3.5" />
        <span>{brandName.toUpperCase()} • AI Assistant</span>
      </div>

      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-fg-0 tracking-tight mb-2 sm:mb-3 shrink-0">
        {userName ? `Namaskar, ${userName}!` : `Namaskar! How can ${brandName} help you today?`}
      </h1>

      <p className="text-fg-2 text-xs sm:text-sm max-w-xl mb-6 sm:mb-8 leading-relaxed shrink-0">
        {brandSlogan}
      </p>

      {/* Category Cards Grid */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
        {displayPrompts.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(item.prompt)}
            className="group relative flex flex-col justify-between p-3.5 sm:p-4 rounded-2xl bg-bg-1 border border-line-2 hover:border-accent/40 hover:bg-bg-2/70 shadow-sm hover:shadow-md transition-all text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div className="p-1.5 sm:p-2 rounded-xl bg-bg-2 border border-line-2 group-hover:scale-105 transition-transform">
                  {item.icon}
                </div>
                {item.badge && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/20">
                    {item.badge}
                  </span>
                )}
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-fg-3 uppercase mb-1">
                {item.category}
              </div>
              <div className="font-semibold text-fg-0 text-xs sm:text-sm mb-1.5 sm:mb-2 group-hover:text-accent transition-colors">
                {item.title}
              </div>
            </div>

            <div className="text-[11px] sm:text-xs text-fg-2 line-clamp-2 mt-1 sm:mt-2 leading-relaxed opacity-80 group-hover:opacity-100">
              "{item.prompt}"
            </div>
          </button>
        ))}
      </div>

      {/* Bottom Hint */}
      <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 text-xs text-fg-3 shrink-0">
        <MapPin className="w-3.5 h-3.5 text-accent" />
        <span>Supports English, Assamese (অসমীয়া), and Hindi queries</span>
      </div>
    </div>
  );
}
