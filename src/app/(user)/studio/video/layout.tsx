import type { ReactNode } from "react";
import { ShellLayout } from "@/components/ShellLayout";

export default function StudioVideoLayout({ children }: { children: ReactNode }) {
  return (
    <ShellLayout title="Video Studio" subtitle="Generate cinematic AI videos from text or images.">
      {children}
    </ShellLayout>
  );
}
