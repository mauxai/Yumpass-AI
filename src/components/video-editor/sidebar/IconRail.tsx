"use client";

import { SidebarTabType } from "../types";
import { Film, Music, Type, Sparkles, Sliders, Clock, ChevronRight } from "lucide-react";

interface IconRailProps {
  activeTab: SidebarTabType | null;
  onSelectTab: (tab: SidebarTabType) => void;
  isOpen: boolean;
}

export function IconRail({ activeTab, onSelectTab, isOpen }: IconRailProps) {
  const tabs: { id: SidebarTabType; label: string; icon: any }[] = [
    { id: "media", label: "Media", icon: Film },
    { id: "audio", label: "Audio", icon: Music },
    { id: "text", label: "Text", icon: Type },
    { id: "transitions", label: "Transitions", icon: Sparkles },
    { id: "branding", label: "Brand", icon: Sliders },
    { id: "history", label: "History", icon: Clock },
  ];

  return (
    <div className="w-14 sm:w-16 bg-bg-1 border-r border-line flex flex-col items-center py-3 select-none shrink-0 z-20">
      <div className="flex flex-col gap-1 w-full px-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = isOpen && activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`group flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all relative ${
                isActive
                  ? "bg-accent/15 text-accent font-semibold"
                  : "text-fg-2 hover:text-fg-0 hover:bg-bg-2/60"
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-accent rounded-r" />
              )}
              <Icon className="w-5 h-5 mb-1 transition-transform group-hover:scale-110" />
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
