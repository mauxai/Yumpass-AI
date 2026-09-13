"use client";

import React, { useState, useEffect, useCallback } from "react";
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
  RotateCw,
  Shield,
  BookOpen,
  Ship,
  Trees,
  FileEdit,
  Rocket,
} from "lucide-react";

export interface QuickPromptCard {
  icon: React.ReactNode;
  category: string;
  title: string;
  prompt: string;
  badge?: string;
}

// Pillar 1: Government & Citizen Services (rotates on refresh)
const GOVT_PROMPTS: QuickPromptCard[] = [
  {
    icon: <Landmark className="w-5 h-5 text-emerald-400" />,
    category: "Government Services",
    title: "PRC & Resident Proof",
    prompt:
      "What documents and eligibility criteria are required to apply for a Permanent Resident Certificate (PRC) on Sewa Setu?",
    badge: "Popular",
  },
  {
    icon: <Landmark className="w-5 h-5 text-emerald-400" />,
    category: "Government Services",
    title: "Employment Exchange Card",
    prompt:
      "How do I register or renew my Employment Exchange Card online through the Assam Sewa Setu portal?",
    badge: "Career",
  },
  {
    icon: <Landmark className="w-5 h-5 text-emerald-400" />,
    category: "Government Services",
    title: "Sewa Setu Certificates",
    prompt:
      "How do I apply for an OBC/SC/ST Certificate or Income Certificate on the Assam Sewa Setu portal?",
    badge: "Popular",
  },
  {
    icon: <FileText className="w-5 h-5 text-rose-400" />,
    category: "Land & Records",
    title: "Mission Basundhara",
    prompt:
      "How do I check Jamabandi land records online on the Dharitree portal under Mission Basundhara?",
    badge: "Land",
  },
  {
    icon: <Sprout className="w-5 h-5 text-lime-400" />,
    category: "Government Services",
    title: "Ration Card & Welfare",
    prompt:
      "How do I apply for a new Ration Card or check my family's beneficiary eligibility online in Assam?",
    badge: "Welfare",
  },
];

// Pillar 2: Education, Careers & Exams (5 prompts)
const EDUCATION_PROMPTS: QuickPromptCard[] = [
  {
    icon: <GraduationCap className="w-5 h-5 text-indigo-400" />,
    category: "Education & Careers",
    title: "APSC & State Exams",
    prompt:
      "Explain the exam pattern, eligibility, and preparation strategy for APSC Combined Competitive Exam (CCE).",
    badge: "Exam",
  },
  {
    icon: <GraduationCap className="w-5 h-5 text-indigo-400" />,
    category: "Education & Careers",
    title: "ADRE Direct Recruitment",
    prompt:
      "What is the syllabus, question pattern, and selection process for Assam Direct Recruitment (ADRE Class III & IV)?",
    badge: "Jobs",
  },
  {
    icon: <GraduationCap className="w-5 h-5 text-indigo-400" />,
    category: "Education & Careers",
    title: "Scholarships & Fee Waiver",
    prompt:
      "What government scholarship schemes and higher education fee waivers are currently active in Assam?",
    badge: "Aid",
  },
  {
    icon: <Shield className="w-5 h-5 text-blue-400" />,
    category: "Recruitment & Police",
    title: "Assam Police SI & Constable",
    prompt:
      "What are the physical test standards (PET/PST), age limits, and written syllabus for Assam Police recruitment?",
    badge: "Defence",
  },
  {
    icon: <BookOpen className="w-5 h-5 text-violet-400" />,
    category: "Education & Teaching",
    title: "Assam TET & Teaching",
    prompt:
      "Explain the eligibility rules, paper syllabus, and certificate validity for Assam Teacher Eligibility Test (TET).",
    badge: "Teaching",
  },
];

// Pillar 3: Explore Assam, Tourism & Culture (5 prompts)
const EXPLORE_PROMPTS: QuickPromptCard[] = [
  {
    icon: <Compass className="w-5 h-5 text-sky-400" />,
    category: "Explore Assam",
    title: "Kaziranga & Majuli Safari",
    prompt:
      "Create a 3-day travel itinerary for Kaziranga National Park and Majuli island including safari zone details and ferry timings.",
    badge: "Wildlife",
  },
  {
    icon: <Compass className="w-5 h-5 text-sky-400" />,
    category: "Explore Assam",
    title: "Heritage & Temples",
    prompt:
      "What is the visiting schedule, history, and travel guide for Kamakhya Temple and Sivasagar historical monuments?",
    badge: "Heritage",
  },
  {
    icon: <Compass className="w-5 h-5 text-sky-400" />,
    category: "Culture & Tourism",
    title: "Assam Culture & Festivals",
    prompt:
      "Explain the cultural significance, traditional rituals, folk instruments, and celebrations associated with Rongali Bihu.",
    badge: "Culture",
  },
  {
    icon: <Ship className="w-5 h-5 text-teal-400" />,
    category: "Travel & Leisure",
    title: "Tea Stays & River Cruise",
    prompt:
      "Recommend the best heritage tea garden stays in Upper Assam and sunset river cruise options on the Brahmaputra in Guwahati.",
    badge: "Leisure",
  },
  {
    icon: <Trees className="w-5 h-5 text-emerald-400" />,
    category: "Nature & Hills",
    title: "Haflong & Manas Getaway",
    prompt:
      "Plan a scenic budget trip to Haflong (Assam's hill station) and Manas National Park with train routes and stay recommendations.",
    badge: "Getaway",
  },
];

// Pillar 4: Translation, Business & Documents (5 prompts)
const TOOLS_PROMPTS: QuickPromptCard[] = [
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
    badge: "Business",
  },
  {
    icon: <FileQuestion className="w-5 h-5 text-purple-400" />,
    category: "Document Q&A",
    title: "Analyze PDF / Certificate",
    prompt:
      "I have attached a document or certificate. Please extract the key details, dates, and requirements.",
    badge: "Docs",
  },
  {
    icon: <FileEdit className="w-5 h-5 text-orange-400" />,
    category: "Writing & Drafting",
    title: "Draft Official Letter",
    prompt:
      "Draft a formal application letter in English and Assamese addressed to the District Commissioner (DC) or Circle Officer.",
    badge: "Drafting",
  },
  {
    icon: <Rocket className="w-5 h-5 text-pink-400" />,
    category: "Startup & Innovation",
    title: "Assam Startup Grants",
    prompt:
      "What funding grants, incubation facilities, and eligibility rules are available under the Assam Startup policy (The Nest)?",
    badge: "Startup",
  },
];

const DEFAULT_DISPLAY_PROMPTS: QuickPromptCard[] = [
  GOVT_PROMPTS[0],
  EDUCATION_PROMPTS[0],
  EXPLORE_PROMPTS[0],
  TOOLS_PROMPTS[0],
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

  const [displayPrompts, setDisplayPrompts] = useState<QuickPromptCard[]>(DEFAULT_DISPLAY_PROMPTS);

  // Pick random balanced selection from all 4 pillars
  const rotatePrompts = useCallback(() => {
    if (customPrompts && customPrompts.length > 0) {
      const shuffled = [...customPrompts].sort(() => Math.random() - 0.5);
      setDisplayPrompts(
        shuffled.slice(0, 4).map((cp) => ({
          icon: <Sparkles className="w-5 h-5 text-accent" />,
          category: cp.category || "General",
          title: cp.title,
          prompt: cp.prompt,
          badge: cp.badge,
        })),
      );
    } else {
      const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
      setDisplayPrompts([
        pickRandom(GOVT_PROMPTS),
        pickRandom(EDUCATION_PROMPTS),
        pickRandom(EXPLORE_PROMPTS),
        pickRandom(TOOLS_PROMPTS),
      ]);
    }
  }, [customPrompts]);

  // Rotate on every page load / refresh
  useEffect(() => {
    rotatePrompts();
  }, [rotatePrompts]);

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

      {/* Suggested Topics Header with Shuffle Button */}
      <div className="w-full flex items-center justify-between mb-2.5 px-1">
        <span className="text-[11px] sm:text-xs font-medium text-fg-3 uppercase tracking-wider">
          Suggested Topics
        </span>
        <button
          type="button"
          onClick={rotatePrompts}
          className="inline-flex items-center gap-1.5 text-xs text-fg-3 hover:text-accent font-medium px-2 py-1 rounded-lg hover:bg-bg-2 transition-colors cursor-pointer"
          title="Shuffle suggestions"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* Category Cards Grid */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
        {displayPrompts.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(item.prompt)}
            className="group relative flex flex-col justify-between p-3.5 sm:p-4 rounded-2xl bg-bg-1 border border-line-2 hover:border-accent/40 hover:bg-bg-2/70 shadow-sm hover:shadow-md transition-all text-left cursor-pointer"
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
