import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { clearSessionAndRedirect } from "@/lib/clear-session";
import { getActiveLanguages } from "@/lib/get-active-languages";
import { ChatInterface } from "@/components/chat/ChatInterface";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login");

  let user = null;
  let conversations: any[] = [];
  let languages: any[] = [];

  try {
    const results = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.conversation
        ?.findMany({
          where: { userId, archived: false },
          orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
          select: {
            id: true,
            title: true,
            pinned: true,
            archived: true,
            model: true,
            createdAt: true,
            updatedAt: true,
            _count: { select: { messages: true } },
          },
        })
        .catch(() => []),
      getActiveLanguages().catch(() => []),
    ]);

    user = results[0];
    conversations = results[1] || [];
    languages = results[2] || [];
  } catch (err) {
    console.error("[HomePage] Error loading user/chat data:", err);
  }

  if (!user) {
    clearSessionAndRedirect("/login");
    return null;
  }

  return (
    <ChatInterface
      initialConversations={conversations.map((c) => ({
        id: c.id,
        title: c.title,
        pinned: c.pinned,
        archived: c.archived,
        model: c.model,
        messageCount: c._count?.messages ?? 0,
        createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: c.updatedAt ? new Date(c.updatedAt).toISOString() : new Date().toISOString(),
      }))}
      userName={user.name ?? user.email.split("@")[0]}
      userEmail={user.email}
      credits={{ used: user.creditsUsed ?? 0, total: user.creditsTotal ?? 10 }}
      role="user"
      activeLanguages={languages}
    />
  );
}
