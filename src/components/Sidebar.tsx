"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState, useMemo } from "react";
import { Icon, type IconName } from "./Icon";
import { CreditsRing, Badge } from "./ui";
import { useT } from "@/lib/i18n";
import {
  Pin,
  MessageSquare,
  Edit2,
  Trash2,
  Plus,
  Search,
  X,
} from "lucide-react";

export interface ConversationItem {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  model: string;
  messageCount?: number;
  createdAt: string;
  updatedAt: string;
}

type NavItem = {
  key: string;
  icon: IconName;
  label: string;
  labelKey?: string;
  href?: string; // if omitted → "Soon"
};

type NavGroup = {
  key: string;
  icon: IconName;
  label: string;
  labelKey?: string;
  children: NavItem[];
};

const USER_TOOL_ITEMS: NavItem[] = [
  { key: "home",         icon: "sparkles", labelKey: "nav.home",        label: "AI Chat",      href: "/" },
  { key: "image-studio", icon: "sparkles", labelKey: "nav.imageStudio", label: "Image Studio", href: "/studio/image" },
  { key: "projects",     icon: "image",    labelKey: "projects.title",  label: "Projects",     href: "/projects" },
  { key: "video-studio", icon: "film",     labelKey: "nav.videoStudio", label: "Video Studio", href: "/projects/video" },
];

const USER_WORKSPACE_ITEMS: NavItem[] = [
  { key: "activity",      icon: "history",  labelKey: "nav.activity",      label: "Activity",          href: "/activity" },
  { key: "notifications", icon: "bell",     labelKey: "nav.notifications", label: "Notifications",     href: "/notifications" },
  { key: "billing",       icon: "credit",   labelKey: "nav.billing",       label: "Credits & billing", href: "/billing" },
  { key: "settings",      icon: "settings", labelKey: "nav.settings",      label: "Settings",          href: "/settings" },
];

type NavSection = {
  label: string;
  labelKey?: string;
  items: NavItem[];
  groups?: NavGroup[];
};

const ADMIN_SECTIONS: NavSection[] = [
  {
    label: "Overview", labelKey: "adminNav.overview",
    items: [
      { key: "admin",       icon: "bolt",  label: "Admin portal",          labelKey: "adminNav.adminPortal", href: "/admin" },
      { key: "admin-usage", icon: "chart", label: "AI Usage & Telemetry",  labelKey: "adminNav.usage",       href: "/admin/usage" },
    ],
  },
  {
    label: "User Management", labelKey: "adminNav.userManagement",
    items: [
      { key: "admin-users",  icon: "user",    label: "Users",     labelKey: "adminNav.users",    href: "/admin/users" },
      { key: "admin-audit",  icon: "history", label: "Audit log", labelKey: "adminNav.auditLog", href: "/admin/audit" },
    ],
  },
  {
    label: "Content & AI", labelKey: "adminNav.contentAi",
    items: [
      { key: "admin-videos",        icon: "film",     label: "Video Studio",       labelKey: "adminNav.videos",        href: "/admin/videos" },
      { key: "admin-conversations", icon: "message",  label: "Chat Conversations", labelKey: "adminNav.conversations", href: "/admin/conversations" },
      { key: "admin-knowledge",     icon: "sparkles", label: "Knowledge Base",     labelKey: "adminNav.knowledge",     href: "/admin/knowledge" },
      { key: "admin-models",        icon: "cpu",      label: "AI Models",          labelKey: "adminNav.aiModels",      href: "/admin/models" },
      { key: "admin-prompts",       icon: "wand",     label: "Suggestion",         labelKey: "adminNav.prompts",       href: "/admin/prompts" },
      { key: "admin-effects",       icon: "sparkles", label: "Effects",            labelKey: "adminNav.effects",       href: "/admin/effects" },
      { key: "admin-templates",     icon: "image",    label: "Templates",          labelKey: "adminNav.templates",     href: "/admin/templates" },
      { key: "admin-branding",      icon: "palette",  label: "Branding",           labelKey: "adminNav.branding",      href: "/admin/branding" },
    ],
  },
  {
    label: "Billing", labelKey: "adminNav.billing",
    items: [
      { key: "admin-plans",        icon: "credit",  label: "Plans",        labelKey: "adminNav.plans",        href: "/admin/plans" },
      { key: "admin-transactions", icon: "history", label: "Transactions", labelKey: "adminNav.transactions", href: "/admin/transactions" },
      { key: "admin-business",     icon: "sliders", label: "Business",     labelKey: "adminNav.business",     href: "/admin/business" },
    ],
  },
  {
    label: "System", labelKey: "adminNav.system",
    items: [
      { key: "admin-languages", icon: "globe",    label: "Languages", labelKey: "adminNav.languages", href: "/admin/languages" },
      { key: "admin-settings",  icon: "settings", label: "Settings",  labelKey: "adminNav.settings",  href: "/admin/settings" },
    ],
  },
  {
    label: "Integrations", labelKey: "adminNav.integrations",
    items: [
      { key: "admin-smtp",           icon: "mail", label: "SMTP",           labelKey: "adminNav.smtp",          href: "/admin/smtp" },
      { key: "admin-mail-templates", icon: "mail", label: "Mail Templates", labelKey: "adminNav.mailTemplates", href: "/admin/mail-templates" },
    ],
    groups: [
      {
        key: "third-party", icon: "layers", label: "3rd Party", labelKey: "adminNav.thirdParty",
        children: [
          { key: "third-party-payment",  icon: "credit",  label: "Gateway",  labelKey: "adminNav.gateway",  href: "/admin/third-party/payment" },
          { key: "third-party-oauth",    icon: "bolt",    label: "OAuth",    labelKey: "adminNav.oauth",    href: "/admin/third-party/oauth" },
          { key: "third-party-firebase", icon: "bell",    label: "Firebase", labelKey: "adminNav.firebase", href: "/admin/third-party/firebase" },
        ],
      },
    ],
  },
];

const COLLAPSED_KEY = "sidebar-collapsed";
const GROUP_OPEN_KEY = (key: string) => `sidebar-group-${key}`;

function isActive(pathname: string, item: NavItem): boolean {
  if (!item.href) return false;
  if (item.href === "/") return pathname === "/" || pathname.startsWith("/c/");
  if (item.key === "admin") return pathname === "/admin";
  if (item.key === "projects") {
    return (
      (pathname === "/projects" || pathname.startsWith("/editor")) &&
      !pathname.startsWith("/projects/video")
    );
  }
  if (item.key === "video-studio") {
    return pathname.startsWith("/projects/video") || pathname.startsWith("/studio/video");
  }
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

export interface SidebarProps {
  user: { name: string; email: string; avatar?: string | null };
  credits: { used: number; total: number };
  /** When "admin", show the "Admin portal" entry. */
  role?: "user" | "admin";
  brand?: { name: string; logo: string; slogan?: string };

  // Chat Integration
  conversations?: ConversationItem[];
  activeConversationId?: string | null;
  onSelectConversation?: (id: string) => void;
  onNewChat?: () => void;
  onRenameConversation?: (id: string, newTitle: string) => Promise<void>;
  onDeleteConversation?: (id: string) => Promise<void>;
  onTogglePin?: (id: string, currentPin: boolean) => Promise<void>;

  // Mobile drawer control
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({
  user,
  credits,
  role = "user",
  brand = { name: "Assam AI", logo: "", slogan: "" },
  conversations = [],
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onTogglePin,
  mobileOpen: controlledMobileOpen,
  onMobileClose,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useT();
  const [collapsed, setCollapsed] = useState(false);
  const [uncontrolledMobileOpen, setUncontrolledMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isMobileOpen = controlledMobileOpen ?? uncontrolledMobileOpen;
  const setMobileOpen = (open: boolean) => {
    setUncontrolledMobileOpen(open);
    if (!open && onMobileClose) onMobileClose();
  };

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
  }, []);

  function toggleCollapsed() {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
      return next;
    });
  }

  // Listen for hamburger toggle from TopBar
  useEffect(() => {
    function onToggle() {
      setMobileOpen(!isMobileOpen);
    }
    window.addEventListener("sidebar:toggle", onToggle);
    return () => window.removeEventListener("sidebar:toggle", onToggle);
  }, [isMobileOpen]);

  // Close on route change (mobile)
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const initial = user.name.trim().charAt(0).toUpperCase() || "?";

  // Filter conversations for chat search
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, searchQuery]);

  // Date grouping for chat conversations
  const { pinned, today, yesterday, last7Days, older } = useMemo(() => {
    const pinned: ConversationItem[] = [];
    const today: ConversationItem[] = [];
    const yesterday: ConversationItem[] = [];
    const last7Days: ConversationItem[] = [];
    const older: ConversationItem[] = [];

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 86400000;
    const startOf7Days = startOfToday - 6 * 86400000;

    for (const item of filteredConversations) {
      if (item.pinned) {
        pinned.push(item);
        continue;
      }
      const time = new Date(item.updatedAt).getTime();
      if (time >= startOfToday) {
        today.push(item);
      } else if (time >= startOfYesterday) {
        yesterday.push(item);
      } else if (time >= startOf7Days) {
        last7Days.push(item);
      } else {
        older.push(item);
      }
    }

    return { pinned, today, yesterday, last7Days, older };
  }, [filteredConversations]);

  const handleStartEdit = (e: React.MouseEvent, c: ConversationItem) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditTitle(c.title);
  };

  const handleSaveEdit = async (id: string) => {
    if (editTitle.trim()) {
      if (onRenameConversation) {
        await onRenameConversation(id, editTitle.trim());
      } else {
        try {
          await fetch(`/api/v1/conversations/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: editTitle.trim() }),
          });
          router.refresh();
        } catch (e) {
          console.error(e);
        }
      }
    }
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    if (onDeleteConversation) {
      await onDeleteConversation(id);
    } else {
      try {
        await fetch(`/api/v1/conversations/${id}`, { method: "DELETE" });
        router.refresh();
      } catch (e) {
        console.error(e);
      }
    }
    setDeletingId(null);
  };

  const handlePin = async (e: React.MouseEvent, c: ConversationItem) => {
    e.stopPropagation();
    if (onTogglePin) {
      await onTogglePin(c.id, c.pinned);
    } else {
      try {
        await fetch(`/api/v1/conversations/${c.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pinned: !c.pinned }),
        });
        router.refresh();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSelectChat = (id: string) => {
    if (onSelectConversation) {
      onSelectConversation(id);
    } else {
      router.push(`/c/${id}`);
    }
    setMobileOpen(false);
  };

  const handleStartNewChat = () => {
    if (onNewChat) {
      onNewChat();
    } else {
      router.push("/");
    }
    setMobileOpen(false);
  };

  const renderChatGroup = (groupTitle: string, items: ConversationItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-2">
        <div className="px-2.5 py-1 text-[10px] font-semibold tracking-[0.6px] text-fg-3 uppercase">
          {groupTitle}
        </div>
        <div className="space-y-[1px]">
          {items.map((c) => {
            const isSelected = activeConversationId === c.id || pathname === `/c/${c.id}`;
            const isEditing = editingId === c.id;

            return (
              <div
                key={c.id}
                onClick={() => {
                  if (!isEditing) handleSelectChat(c.id);
                }}
                className={`group relative flex items-center justify-between gap-1.5 px-2.5 py-[6px] rounded-md text-[13px] transition-colors cursor-pointer select-none ${
                  isSelected
                    ? "bg-bg-3 text-fg-0 font-medium"
                    : "text-fg-1 hover:bg-bg-2 hover:text-fg-0"
                }`}
                title={c.title}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {c.pinned ? (
                    <Pin className="w-3.5 h-3.5 text-accent shrink-0" />
                  ) : (
                    <MessageSquare className="w-3.5 h-3.5 text-fg-3 group-hover:text-fg-2 shrink-0" />
                  )}

                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveEdit(c.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      onBlur={() => handleSaveEdit(c.id)}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-bg-1 text-fg-0 text-xs px-1.5 py-0.5 rounded border border-accent outline-none"
                    />
                  ) : (
                    <span className="truncate text-[12px]">{c.title}</span>
                  )}
                </div>

                {!isEditing && (
                  <div
                    className={`items-center gap-0.5 shrink-0 ${
                      isSelected ? "flex" : "hidden group-hover:flex"
                    }`}
                  >
                    <button
                      title={c.pinned ? "Unpin" : "Pin"}
                      onClick={(e) => handlePin(e, c)}
                      className="p-1 rounded text-fg-3 hover:text-fg-1 hover:bg-bg-3"
                    >
                      <Pin className={`w-3 h-3 ${c.pinned ? "text-accent fill-accent" : ""}`} />
                    </button>
                    <button
                      title="Rename"
                      onClick={(e) => handleStartEdit(e, c)}
                      className="p-1 rounded text-fg-3 hover:text-fg-1 hover:bg-bg-3"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      title="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingId(c.id);
                      }}
                      className="p-1 rounded text-fg-3 hover:text-red-400 hover:bg-bg-3"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const sidebarContent = (isMobile = false) => (
    <>
      {/* Brand + collapse toggle */}
      <div className={`flex items-center gap-[10px] px-1 pt-[6px] pb-[16px] ${(!isMobile && collapsed) ? "justify-center" : ""}`}>
        <div className="w-7 h-7 rounded-[7px] bg-accent flex items-center justify-center text-[var(--accent-fg)] font-bold text-[13px] overflow-hidden shrink-0">
          {brand.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logo} alt="" className="w-full h-full object-cover" />
          ) : (brand.name.trim().charAt(0).toUpperCase() || "?")}
        </div>
        {(isMobile || !collapsed) && (
          <>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-[14px] text-fg-0 truncate leading-tight">{brand.name}</div>
              {brand.slogan && <div className="text-[11px] text-fg-2 truncate leading-tight mt-0.5">{brand.slogan}</div>}
            </div>
            {isMobile ? (
              <button onClick={() => setMobileOpen(false)} className="text-fg-2 hover:text-fg-0 p-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            ) : (
              <button onClick={toggleCollapsed} title="Collapse sidebar" className="text-fg-2 hover:text-fg-0 cursor-pointer shrink-0">
                <Icon name="arrowLeft" size={14} />
              </button>
            )}
          </>
        )}
      </div>

      {!isMobile && collapsed && (
        <button onClick={toggleCollapsed} title="Expand sidebar" className="self-center mb-3 p-1 rounded text-fg-2 hover:text-fg-0 hover:bg-bg-2">
          <Icon name="arrowRight" size={14} />
        </button>
      )}

      {/* Nav */}
      <nav className="flex flex-col overflow-y-auto flex-1 pr-0.5">
        {role === "admin" ? (
          ADMIN_SECTIONS.map((section, i) => (
            <div key={section.label}>
              {i > 0 && (
                (!isMobile && collapsed)
                  ? <div className="my-2 mx-2 border-t border-line" />
                  : <div className="mx-[10px] mt-4 mb-1 flex items-center gap-2">
                      <span className="text-[10px] font-semibold text-fg-4 uppercase tracking-[0.8px] whitespace-nowrap">{section.labelKey ? t(section.labelKey) : section.label}</span>
                      <div className="flex-1 h-px bg-line" />
                    </div>
              )}
              <div className="flex flex-col gap-[2px]">
                {section.items.map((it) => (
                  <NavItemRow key={it.key} item={it} pathname={pathname} collapsed={!isMobile && collapsed} />
                ))}
                {section.groups?.map((group) => (
                  <NavGroupItem key={group.key} group={group} pathname={pathname} collapsed={!isMobile && collapsed} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col gap-[2px]">
            {/* AI Tools Header */}
            {(isMobile || !collapsed) && (
              <div className="mx-[10px] mb-1 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-fg-4 uppercase tracking-[0.8px]">AI Studio</span>
              </div>
            )}

            {/* AI Tool items (AI Chat, Image Studio, Video Studio) */}
            {USER_TOOL_ITEMS.map((it) => (
              <div key={it.key} className="relative flex items-center">
                <div className="flex-1 min-w-0">
                  <NavItemRow item={it} pathname={pathname} collapsed={!isMobile && collapsed} />
                </div>
                {/* Plus button next to Chat for starting new chat */}
                {it.key === "home" && (isMobile || !collapsed) && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleStartNewChat();
                    }}
                    title="New Chat (Ctrl+K)"
                    className="mr-1 p-1 rounded text-fg-3 hover:text-fg-0 hover:bg-bg-3 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}

            {/* Chat History Section (When conversations exist and sidebar is expanded) */}
            {(isMobile || !collapsed) && conversations.length > 0 && (
              <div className="mt-3 flex flex-col">
                <div className="mx-[10px] mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-fg-4 uppercase tracking-[0.8px]">
                    Recent Chats
                  </span>
                  <button
                    onClick={handleStartNewChat}
                    title="New Chat"
                    className="p-1 rounded text-fg-3 hover:text-fg-0 hover:bg-bg-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Search input for chats */}
                {conversations.length > 3 && (
                  <div className="px-2 mb-2">
                    <div className="relative flex items-center">
                      <Search className="w-3 h-3 absolute left-2.5 text-fg-3 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search chats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-7 pr-6 py-1 text-[11px] bg-bg-2 border border-line-2 rounded-md text-fg-0 placeholder:text-fg-3 focus:outline-none focus:border-accent"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2 text-fg-3 hover:text-fg-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Conversation List */}
                <div className="max-h-[220px] overflow-y-auto px-1 pr-1 space-y-1">
                  {renderChatGroup("Pinned", pinned)}
                  {renderChatGroup("Today", today)}
                  {renderChatGroup("Yesterday", yesterday)}
                  {renderChatGroup("Previous 7 Days", last7Days)}
                  {renderChatGroup("Older", older)}
                  {filteredConversations.length === 0 && (
                    <div className="text-[11px] text-fg-3 px-3 py-2 italic text-center">
                      No matching chats
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* General Workspace Section */}
            {(!isMobile && collapsed) ? (
              <div className="my-2 mx-2 border-t border-line" />
            ) : (
              <div className="mx-[10px] mt-4 mb-1 flex items-center gap-2">
                <span className="text-[10px] font-semibold text-fg-4 uppercase tracking-[0.8px] whitespace-nowrap">Workspace</span>
                <div className="flex-1 h-px bg-line" />
              </div>
            )}

            {USER_WORKSPACE_ITEMS.map((it) => (
              <NavItemRow key={it.key} item={it} pathname={pathname} collapsed={!isMobile && collapsed} />
            ))}
          </div>
        )}
      </nav>

      {/* Credits card */}
      {(isMobile || !collapsed) && role !== "admin" && (
        <div className="mt-3 p-3 bg-bg-2 border border-line rounded-lg shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] text-fg-2 uppercase tracking-[0.6px]">{t("sidebar.credits")}</div>
            <CreditsRing used={credits.used} total={credits.total} size={22} />
          </div>
          <div className="text-[20px] font-semibold tracking-tight mono">
            {Math.max(0, credits.total - credits.used)}<span className="text-fg-3 font-normal">/{credits.total}</span>
          </div>
          <button onClick={() => router.push("/billing")} className="mt-[10px] w-full h-7 rounded bg-transparent border border-line-2 text-fg-1 text-[12px] hover:bg-bg-3 transition-colors cursor-pointer">
            {t("billing.upgrade")}
          </button>
        </div>
      )}

      {/* User row */}
      <div className={`mt-auto flex items-center gap-[10px] py-[10px] border-t border-line shrink-0 ${(!isMobile && collapsed) ? "justify-center px-0" : "px-2"}`}>
        <div className="w-[26px] h-[26px] rounded-[6px] bg-bg-3 border border-line-2 flex items-center justify-center text-[12px] font-semibold text-fg-0 shrink-0 overflow-hidden">
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar} alt="" className="w-full h-full object-cover" />
          ) : initial}
        </div>
        {(isMobile || !collapsed) && (
          <>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-fg-0 truncate">{user.name}</div>
              <div className="text-[11px] text-fg-2 truncate">{user.email}</div>
            </div>
            <UserMenu role={role} onSignOut={() => signOut({ callbackUrl: role === "admin" ? "/admin/login" : "/login" })} />
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-bg-1 border border-line-2 rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-fg-0 text-base">Delete conversation?</h3>
            </div>
            <p className="text-sm text-fg-2">
              This will permanently delete this conversation and its associated message history.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-3.5 py-1.5 rounded-lg text-sm text-fg-1 hover:bg-bg-2 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  await handleDelete(deletingId);
                }}
                className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Mobile overlay drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-[260px] bg-bg-1 flex flex-col p-[14px] h-full overflow-y-auto">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        data-collapsed={collapsed ? "1" : undefined}
        className={`hidden lg:flex bg-bg-1 border-r border-line flex-col p-[14px] h-full transition-[width] duration-200 ease-out ${
          collapsed ? "w-[64px]" : "w-[232px]"
        }`}
      >
        {sidebarContent(false)}
      </aside>
    </>
  );
}

function NavItemRow({
  item,
  pathname,
  collapsed,
  indent = false,
}: {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  indent?: boolean;
}) {
  const { t } = useT();
  const active = isActive(pathname, item);
  const disabled = !item.href;
  const label = item.labelKey ? t(item.labelKey) : item.label;
  const content = (
    <>
      <Icon name={item.icon} size={14} className={active ? "text-fg-0" : "text-fg-2"} />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {disabled && (
            <Badge tone="muted" className="!h-[18px] !text-[9px] !px-[6px]">{t("sidebar.soon")}</Badge>
          )}
        </>
      )}
    </>
  );
  const cls = `flex items-center gap-[10px] rounded-md text-[13px] text-left transition-colors ${
    collapsed ? "justify-center h-9 w-9 mx-auto" : `px-[10px] py-[7px] ${indent ? "pl-[28px]" : ""}`
  } ${
    active
      ? "bg-bg-3 text-fg-0 font-medium"
      : disabled
        ? "text-fg-3 cursor-not-allowed"
        : "text-fg-1 hover:bg-bg-2"
  }`;
  if (disabled) {
    return (
      <button className={cls} disabled title={collapsed ? label : undefined}>
        {content}
      </button>
    );
  }
  return (
    <Link href={item.href!} className={cls} title={collapsed ? label : undefined}>
      {content}
    </Link>
  );
}

function NavGroupItem({
  group,
  pathname,
  collapsed,
}: {
  group: NavGroup;
  pathname: string;
  collapsed: boolean;
}) {
  const { t } = useT();
  const hasActiveChild = group.children.some((c) => c.href && (pathname === c.href || pathname.startsWith(c.href + "/")));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(GROUP_OPEN_KEY(group.key));
    if (stored !== null) setOpen(stored === "1");
    else if (hasActiveChild) setOpen(true);
  }, [group.key, hasActiveChild]);

  function toggle() {
    setOpen((v) => {
      const next = !v;
      localStorage.setItem(GROUP_OPEN_KEY(group.key), next ? "1" : "0");
      return next;
    });
  }

  if (collapsed) {
    return (
      <button
        onClick={toggle}
        title={group.label}
        className="flex justify-center items-center h-9 w-9 mx-auto rounded-md text-fg-2 hover:bg-bg-2 transition-colors"
      >
        <Icon name={group.icon} size={15} />
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={toggle}
        className={`w-full flex items-center gap-[10px] px-[10px] py-[7px] rounded-md text-[13px] text-left transition-colors ${
          hasActiveChild ? "text-fg-0 font-medium" : "text-fg-1 hover:bg-bg-2"
        }`}
      >
        <Icon name={group.icon} size={15} className={hasActiveChild ? "text-fg-0" : "text-fg-2"} />
        <span className="flex-1 truncate">{group.labelKey ? t(group.labelKey) : group.label}</span>
        <Icon
          name={open ? "arrowLeft" : "arrowRight"}
          size={11}
          className={`text-fg-3 transition-transform ${open ? "-rotate-90" : "rotate-90"}`}
        />
      </button>
      {open && (
        <div className="mt-[2px] flex flex-col gap-[2px]">
          {group.children.map((child) => (
            <NavItemRow key={child.key} item={child} pathname={pathname} collapsed={false} indent />
          ))}
        </div>
      )}
    </div>
  );
}

function UserMenu({
  role,
  onSignOut,
}: {
  role?: "user" | "admin";
  onSignOut: () => void;
}) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("mousedown", handle);
    return () => window.removeEventListener("mousedown", handle);
  }, []);

  const isSettings = role !== "admin";
  const profileHref = role === "admin" ? "/admin/profile" : "/settings";
  const label = isSettings ? t("nav.settings") : t("nav.profile");
  const icon: IconName = isSettings ? "settings" : "user";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="bg-transparent border-0 text-fg-2 hover:text-fg-0 p-1 cursor-pointer"
      >
        <Icon name="more" size={14} />
      </button>
      {open && (
        <div className="absolute end-0 bottom-[calc(100%+4px)] z-50 min-w-[180px] bg-bg-2 border border-line-2 rounded-lg p-1 shadow-card">
          <Link
            href={profileHref}
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 px-[10px] py-[7px] text-[13px] text-fg-0 hover:bg-bg-3 rounded text-left"
          >
            <Icon name={icon} size={14} className="text-fg-2" />
            {label}
          </Link>
          <div className="my-1 border-t border-line" />
          <button
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="w-full flex items-center gap-2 px-[10px] py-[7px] text-[13px] text-fg-0 hover:bg-bg-3 rounded text-left"
          >
            <Icon name="logout" size={14} className="text-fg-2" />
            {t("nav.signOut")}
          </button>
        </div>
      )}
    </div>
  );
}
