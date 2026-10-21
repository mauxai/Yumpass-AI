"use client";

import { useState, useEffect, useRef } from "react";
import { Star, ChevronLeft, ChevronRight, Quote, CheckCircle2 } from "lucide-react";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  rating: number;
  quote: string;
  tag: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Elena Rostova",
    role: "Senior Art Director",
    company: "Vanguard Studio",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    quote: "Yumpass has completely replaced our fractured toolset. Being able to go from an initial conversational concept into 8K inpainting and immediate video animation in one tab is a game changer for our client deliverables.",
    tag: "Creative Production",
  },
  {
    id: "2",
    name: "Marcus Vance",
    role: "Founder & Lead Designer",
    company: "Aetheric Brands",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    quote: "The quality of the Flux and Gemini 3 integrations is phenomenal. Object removal actually understands complex hair and reflections, and the daily free credit model let our junior designers test it thoroughly before we upgraded our entire studio.",
    tag: "Brand Identity",
  },
  {
    id: "3",
    name: "Dr. Ananya Roy",
    role: "Digital Media Strategist",
    company: "Nexus Motion Labs",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    quote: "The native Android APK allows our team on location to capture camera shots and generate high-end campaign visuals on the fly. Project sync between phone and web works instantaneously with zero lag.",
    tag: "Mobile Workflow",
  },
  {
    id: "4",
    name: "Kai Takahashi",
    role: "Indie Game Developer",
    company: "Chronos Interactive",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    quote: "We used Yumpass to conceptualize over 500 environmental assets and animated concept teasers for our latest game launch. What previously took a month of concept art took us four days.",
    tag: "Game Development",
  },
];

export function LandingTestimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const prev = () => {
    setCurrentIndex((i) => (i === 0 ? TESTIMONIALS.length - 1 : i - 1));
  };

  const next = () => {
    setCurrentIndex((i) => (i === TESTIMONIALS.length - 1 ? 0 : i + 1));
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Auto rotation with pause on hover/focus
  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((i) => (i === TESTIMONIALS.length - 1 ? 0 : i + 1));
    }, 6000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused]);

  const current = TESTIMONIALS[currentIndex];

  return (
    <section
      className="py-24 relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>Wall of Love</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Loved by 50,000+ Creators &amp; Studios
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            See how designers, creative directors, and indie artists turn imagination into reality every day.
          </p>
        </div>

        {/* Carousel Container */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-bg-1 border border-line rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
            {/* Top quote icon */}
            <Quote className="w-16 h-16 text-accent/15 absolute top-6 right-6 pointer-events-none" />

            <div className="relative z-10 space-y-6">
              {/* Star Rating & Category Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-accent/10 border border-accent/25 text-accent">
                  {current.tag}
                </span>
              </div>

              {/* Quote Body */}
              <blockquote className="text-lg sm:text-xl md:text-2xl font-medium text-fg-0 leading-relaxed italic">
                &ldquo;{current.quote}&rdquo;
              </blockquote>

              {/* Author Info */}
              <div className="flex items-center justify-between pt-6 border-t border-line">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.avatar}
                    alt={current.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-accent/30"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-fg-0 text-[15px]">{current.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <div className="text-[12px] text-fg-2">
                      {current.role} • <strong className="text-fg-1">{current.company}</strong>
                    </div>
                  </div>
                </div>

                {/* Prev / Next Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous testimonial"
                    className="w-10 h-10 rounded-xl border border-line bg-bg-2 text-fg-1 hover:text-fg-0 hover:bg-bg-3 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next testimonial"
                    className="w-10 h-10 rounded-xl border border-line bg-bg-2 text-fg-1 hover:text-fg-0 hover:bg-bg-3 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pagination Dots & Accessibility Indicator */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1} of ${TESTIMONIALS.length}`}
                aria-current={currentIndex === idx ? "true" : undefined}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx ? "w-8 bg-accent" : "w-2 bg-line-2 hover:bg-fg-3"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
