import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { clearSessionAndRedirect } from "@/lib/clear-session";
import { getActiveLanguages } from "@/lib/get-active-languages";
import { ChatInterface } from "@/components/chat/ChatInterface";

export const dynamic = "force-dynamic";

interface ConversationPageProps {
  params: { id: string };
}

export default async function ConversationPage({ params }: ConversationPageProps) {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login");

  const [user, conversations, currentConversation, languages] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.conversation.findMany({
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
    }),
    prisma.conversation.findFirst({
      where: { id: params.id, userId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            attachments: {
              select: {
                id: true,
                fileName: true,
                fileType: true,
                fileSize: true,
                storagePath: true,
              },
            },
          },
        },
      },
    }),
    getActiveLanguages(),
  ]);

  if (!user) clearSessionAndRedirect("/login");
  if (!currentConversation) notFound();

  return (
    <ChatInterface
      initialConversations={conversations.map((c) => ({
        id: c.id,
        title: c.title,
        pinned: c.pinned,
        archived: c.archived,
        model: c.model,
        messageCount: c._count.messages,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      }))}
      initialConversationId={currentConversation.id}
      initialConversationTitle={currentConversation.title}
      initialMessages={currentConversation.messages.map((m) => ({
        id: m.id,
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
        sources: (m.sources as any) ?? null,
        attachments: m.attachments,
        createdAt: m.createdAt.toISOString(),
      }))}
      userName={user.name ?? user.email.split("@")[0]}
      userEmail={user.email}
      credits={{ used: user.creditsUsed, total: user.creditsTotal }}
      role="user"
      activeLanguages={languages}
    />
  );
}
