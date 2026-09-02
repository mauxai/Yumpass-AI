import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ConversationsContent } from "./ConversationsContent";

export const dynamic = "force-dynamic";

export default async function AdminConversationsPage() {
  const session = await auth();
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) redirect("/admin/login");

  return <ConversationsContent />;
}
