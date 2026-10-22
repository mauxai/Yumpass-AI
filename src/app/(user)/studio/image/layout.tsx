import type { ReactNode } from "react";
import { ShellLayout } from "@/components/ShellLayout";

export default function StudioImageLayout({ children }: { children: ReactNode }) {
  return (
    <ShellLayout
      title="Image Studio"
      titleKey="nav.imageStudio"
      subtitle="Generate high-resolution AI artwork and photos from text prompts."
    >
      {children}
    </ShellLayout>
  );
}
