"use client";

import { useRef, useState } from "react";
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

  const displayLabel = label ?? t("editor.newProject") ?? "New project";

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
      "Uploading and preparing your image."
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
        t("dashboard.openingEditor") || "Opening editor..."
      );

      router.push(`/editor/${data.project.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.resolve(toastId, "error", t("dashboard.uploadFailed") || "Upload failed", msg);
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const defaultClasses =
    size === "sm"
      ? "h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-accent text-[var(--accent-fg)] text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      : "h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-accent text-[var(--accent-fg)] text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50";

  return (
    <>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className={className ?? defaultClasses}
      >
        <Icon name="plus" size={size === "sm" ? 13 : 14} className={loading ? "opacity-50" : ""} />
        <span>{loading ? (t("dashboard.uploading") || "Uploading...") : displayLabel}</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
      />
    </>
  );
}
