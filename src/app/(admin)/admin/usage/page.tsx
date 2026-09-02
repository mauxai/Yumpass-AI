import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { UsageAnalyticsContent } from "./UsageAnalyticsContent";

export const dynamic = "force-dynamic";

export default async function AdminUsagePage() {
  const session = await auth();
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) redirect("/admin/login");

  return <UsageAnalyticsContent />;
}
