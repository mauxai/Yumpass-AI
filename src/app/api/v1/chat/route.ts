import { NextResponse } from "next/server";
import { z } from "zod";
import OpenAI from "openai";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, forbidden, badRequest, handleApiError } from "@/lib/utils/error-handler";
import { buildAssamAiSystemPrompt } from "@/lib/assam-ai-prompt";
import { resolveActiveModel } from "@/lib/ai-engine/resolve-model";

export const dynamic = "force-dynamic";

const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1),
  model: z.string().optional(),
  language: z.string().optional(),
  attachmentIds: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    // 1. Quota verification
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, creditsUsed: true, creditsTotal: true },
    });

    if (!user) return unauthorized();

    if (user.creditsUsed >= user.creditsTotal) {
      return NextResponse.json(
        {
          error: "Credit quota exhausted. Please upgrade your plan or recharge credits to continue.",
          code: "QUOTA_EXHAUSTED",
        },
        { status: 402 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid chat payload.");
    }

    const { message, model = "gpt-4o-mini", language = "en", attachmentIds = [] } = parsed.data;

    // 2. Ensure or create conversation
    let conversationId = parsed.data.conversationId;
    let isNewConversation = false;

    if (conversationId) {
      const existing = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (!existing) {
        conversationId = undefined;
      }
    }

    if (!conversationId) {
      const newConv = await prisma.conversation.create({
        data: {
          userId,
          title: message.slice(0, 40),
          model,
        },
      });
      conversationId = newConv.id;
      isNewConversation = true;
    }

    // 3. Load attachment text if any
    let documentContext = "";
    if (attachmentIds.length > 0) {
      const attachments = await prisma.attachment.findMany({
        where: {
          id: { in: attachmentIds },
          conversationId,
        },
        select: { fileName: true, parsedContent: true },
      });

      const docSnippets = attachments
        .filter((a) => a.parsedContent && a.parsedContent.trim().length > 0)
        .map((a) => `[File: ${a.fileName}]\n${a.parsedContent}`);

      if (docSnippets.length > 0) {
        documentContext = docSnippets.join("\n\n---\n\n");
      }
    }

    // 4. Save User Message to database
    const userMessage = await prisma.message.create({
      data: {
        conversationId,
        role: "user",
        content: message,
        attachments: attachmentIds.length > 0
          ? {
              connect: attachmentIds.map((id) => ({ id })),
            }
          : undefined,
      },
    });

    // Link unlinked attachments to this message
    if (attachmentIds.length > 0) {
      await prisma.attachment.updateMany({
        where: { id: { in: attachmentIds }, messageId: null },
        data: { messageId: userMessage.id },
      });
    }

    // 5. Load sliding window history (last 10 previous messages)
    const history = await prisma.message.findMany({
      where: {
        conversationId,
        id: { not: userMessage.id },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { role: true, content: true },
    });

    const orderedHistory = history.reverse();

    // 6. Build system prompt & messages array
    const systemPrompt = buildAssamAiSystemPrompt({
      language,
      documentContext,
      userName: user.name ?? undefined,
    });

    const llmMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...orderedHistory.map((h) => ({
        role: (h.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
        content: h.content,
      })),
      { role: "user", content: message },
    ];

    // 7. Resolve API Key & Model
    let apiKey = process.env.OPENAI_API_KEY;
    try {
      const active = await resolveActiveModel();
      if (active.credentials?.apiKey) {
        apiKey = active.credentials.apiKey;
      }
    } catch {
      // Fall back to environment variable
    }

    if (!apiKey) {
      // Return a simulated graceful response if no key configured in dev/test
      return createMockStreamResponse({
        conversationId,
        userMessageId: userMessage.id,
        userPrompt: message,
        language,
        userId,
      });
    }

    const openai = new OpenAI({ apiKey });

    // 8. Create streaming response
    const stream = await openai.chat.completions.create({
      model: model || "gpt-4o-mini",
      messages: llmMessages,
      stream: true,
      temperature: 0.7,
    });

    const encoder = new TextEncoder();
    let fullResponseText = "";

    const readable = new ReadableStream({
      async start(controller) {
        // Send conversation initialization metadata
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: "meta",
              conversationId,
              isNewConversation,
              userMessageId: userMessage.id,
            })}\n\n`,
          ),
        );

        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
              fullResponseText += content;
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "token", text: content })}\n\n`,
                ),
              );
            }
          }

          // 9. Save assistant response to DB & deduct credit
          const assistantMessage = await prisma.message.create({
            data: {
              conversationId,
              role: "assistant",
              content: fullResponseText,
              tokensUsed: Math.ceil(fullResponseText.length / 4),
            },
          });

          await prisma.user.update({
            where: { id: userId },
            data: {
              creditsUsed: { increment: 1 },
              lastActiveAt: new Date(),
            },
          });

          await prisma.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() },
          });

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: "done",
                messageId: assistantMessage.id,
                conversationId,
                creditsRemaining: Math.max(0, user.creditsTotal - user.creditsUsed - 1),
              })}\n\n`,
            ),
          );
        } catch (err: unknown) {
          const errorMessage = err instanceof Error ? err.message : "Stream interrupted";
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", error: errorMessage })}\n\n`,
            ),
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * Fallback demo streamer when no external LLM API key is yet configured.
 */
function createMockStreamResponse(params: {
  conversationId: string;
  userMessageId: string;
  userPrompt: string;
  language: string;
  userId: string;
}) {
  const encoder = new TextEncoder();
  const sampleReply =
    params.language === "as"
      ? `নমস্কাৰ! আপোনাৰ প্ৰশ্নৰ বাবে ধন্যবাদ। মই **Assam AI (Powered by Yumpass)**।\n\nআপোনাৰ প্ৰশ্ন "${params.userPrompt}" সম্পৰ্কে মই আপোনাক সহায় কৰিবলৈ সাজু। অসমৰ চৰকাৰী সেৱা ( যেনে **Sewa Setu**, **মিছন বসুন্ধৰা**), পর্যটন, শিক্ষা অথবা স্থানীয় ব্যৱসায়িক সাহায্যৰ বাবে যিকোনো সময়তে সোধক।\n\n*আপুনি কিবা নিৰ্দিষ্ট তথ্য জানিব বিচাৰে নেকি?*`
      : `Namaskar! Thank you for reaching out to **Assam AI (Powered by Yumpass)**.\n\nRegarding your query about **"${params.userPrompt}"**:\n\n1. **Official Assam Portals**: For government documentation and certificates, you can explore **Sewa Setu Assam** (\`sewasetu.assam.gov.in\`) or Mission Basundhara for land services.\n2. **Tourism & Exploration**: If you are planning a trip across Kaziranga, Majuli, or Kamakhya, I can assist you with custom itineraries, best travel seasons, and safari zone bookings.\n3. **Assam Support**: Feel free to ask in English, Assamese (অসমীয়া), or Hindi anytime.\n\n*How else may I assist you today?*`;

  const readable = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            type: "meta",
            conversationId: params.conversationId,
            isNewConversation: false,
            userMessageId: params.userMessageId,
          })}\n\n`,
        ),
      );

      const words = sampleReply.split(" ");
      for (const word of words) {
        await new Promise((r) => setTimeout(r, 40));
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "token", text: word + " " })}\n\n`,
          ),
        );
      }

      const assistantMessage = await prisma.message.create({
        data: {
          conversationId: params.conversationId,
          role: "assistant",
          content: sampleReply,
          tokensUsed: 10,
        },
      });

      await prisma.user.update({
        where: { id: params.userId },
        data: { creditsUsed: { increment: 1 } },
      });

      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({
            type: "done",
            messageId: assistantMessage.id,
            conversationId: params.conversationId,
          })}\n\n`,
        ),
      );
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
