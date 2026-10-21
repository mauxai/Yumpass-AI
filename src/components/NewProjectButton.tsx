"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { toast } from "@/lib/toast";
import { useT } from "@/lib/i18n";

interface NewProjectButtonProps {
  label?: string;
  className?: string;
  size?: "sm" | "md";
}

export function NewProjectButton({
  label,
  className,
  size = "md",
}: NewProjectButtonProps) {
  const router = useRouter();
  const { t } = useT();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [showChoiceModal, setShowChoiceModal] = useState(false);

  const displayLabel = label ?? t("editor.newProject") ?? "New project";

  // Escape key closes modal
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setShowChoiceModal(false);
    }
    if (showChoiceModal) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [showChoiceModal]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Invalid file", "Please select an image file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large", "Image must be under 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setLoading(true);
    const toastId = toast.loading(
      t("dashboard.creatingProject") || "Creating project...",
      "Uploading and preparing your image.",
    );

    try {
      const formData = new FormData();
      formData.append("name", file.name.replace(/\.[^.]+$/, "") || "Untitled");
      formData.append("image", file);

      const res = await fetch("/api/v1/projects", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        const errMsg =
          data.error ||
          (data.errors ? Object.values(data.errors).flat().join(", ") : null) ||
          "Upload failed";
        throw new Error(errMsg);
      }

      toast.resolve(
        toastId,
        "success",
        t("dashboard.projectCreated") || "Project created",
        t("dashboard.openingEditor") || "Opening editor...",
      );

      router.push(`/editor/${data.project.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.resolve(
        toastId,
        "error",
        t("dashboard.uploadFailed") || "Upload failed",
        msg,
      );
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const defaultClasses =
    size === "sm"
      ? "h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-accent text-[var(--accent-fg)] text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm"
      : "h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-accent text-[var(--accent-fg)] text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm";

  return (
    <>
      <button
        type="button"
        onClick={() => setShowChoiceModal(true)}
        disabled={loading}
        className={className ?? defaultClasses}
      >
        <Icon
          name="plus"
          size={size === "sm" ? 13 : 14}
          className={loading ? "opacity-50" : ""}
        />
        <span>
          {loading ? t("dashboard.uploading") || "Uploading..." : displayLabel}
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Option B: Two-Card Choice Modal */}
      {showChoiceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowChoiceModal(false)}
        >
          <div
            className="relative w-full max-w-lg bg-bg-1 border border-line-2 rounded-2xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-line-2">
              <div>
                <h3 className="text-base font-bold text-fg-0">Start New Project</h3>
                <p className="text-[12px] text-fg-3 mt-0.5">
                  Choose how you would like to begin your image creation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowChoiceModal(false)}
                className="w-8 h-8 rounded-lg bg-bg-2 hover:bg-bg-3 text-fg-3 hover:text-fg-0 flex items-center justify-center transition-colors"
              >
                <Icon name="close" size={14} />
              </button>
            </div>

            {/* Two Cards Choice */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1: Generate Image from Prompt */}
              <button
                type="button"
                onClick={() => {
                  setShowChoiceModal(false);
                  router.push("/studio/image");
                }}
                className="group relative p-5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 hover:border-accent transition-all text-left flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/25 flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                    <Icon name="sparkles" size={20} />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-fg-0 flex items-center gap-1.5">
                      <span>Generate with AI</span>
                      <Icon
                        name="arrowRight"
                        size={12}
                        className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent"
                      />
                    </div>
                    <div className="text-[11px] text-fg-3 mt-1 leading-relaxed">
                      Create an entirely new image from a text prompt using your AI models.
                    </div>
                  </div>
                </div>

                <div className="text-[10px] font-semibold uppercase tracking-wider text-accent mono">
                  Text to Image →
                </div>
              </button>

              {/* Card 2: Upload & Edit Photo */}
              <button
                type="button"
                onClick={() => {
                  setShowChoiceModal(false);
                  fileInputRef.current?.click();
                }}
                className="group relative p-5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 hover:border-accent transition-all text-left flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center text-blue-500 group-hover:scale-105 transition-transform">
                    <Icon name="upload" size={20} />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-fg-0 flex items-center gap-1.5">
                      <span>Edit Existing Image</span>
                      <Icon
                        name="arrowRight"
                        size={12}
                        className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-blue-500"
                      />
                    </div>
                    <div className="text-[11px] text-fg-3 mt-1 leading-relaxed">
                      Upload a photo from your computer to inpaint, retouch, or style.
                    </div>
                  </div>
                </div>

                <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-500 mono">
                  Image to Image →
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
