import path from "path";
import fs from "fs/promises";
import { NextResponse } from "next/server";
import { z } from "zod";
import { streamText, stepCountIs } from "ai";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, badRequest, handleApiError } from "@/lib/utils/error-handler";
import { buildAssamAiSystemPrompt } from "@/lib/assam-ai-prompt";
import { buildConversationContext } from "@/lib/ai-engine/chat/context-memory";
import { getChatTools } from "@/lib/ai-engine/chat/tools/registry";
import { resolveChatModel } from "@/lib/ai-engine/chat/provider-router";
import { checkUserQuota, recordChatUsage } from "@/lib/ai-engine/chat/usage-tracker";
import { formatSSEEvent, getSSEHeaders } from "@/lib/ai-engine/chat/sse-stream";

export const dynamic = "force-dynamic";

const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1),
  model: z.string().optional(),
  language: z.string().optional(),
  attachmentIds: z.array(z.string()).optional(),
  regenerateMessageId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid chat payload.");
    }

    const {
      message,
      model: requestedModel = "gpt-4o-mini",
      language = "auto",
      attachmentIds = [],
      regenerateMessageId,
    } = parsed.data;

    // 1. Quota & User verification (Token-based daily allowance)
    const estimatedInputTokens = Math.ceil(message.length / 3.8);
    const quota = await checkUserQuota(userId, estimatedInputTokens);
    if (!quota.allowed || !quota.user) {
      return NextResponse.json(
        {
          error: quota.error || "Daily chat token limit reached. Please upgrade your plan to continue.",
          code: quota.code || "CHAT_TOKEN_LIMIT_REACHED",
        },
        { status: 402 },
      );
    }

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
          model: requestedModel,
        },
      });
      conversationId = newConv.id;
      isNewConversation = true;
    }

    // 3. Handle message creation or regeneration
    let userMessage: any = null;

    if (regenerateMessageId) {
      // Find and remove the previous assistant message being retried
      const targetAssistantMsg = await prisma.message.findFirst({
        where: { id: regenerateMessageId, conversationId, role: "assistant" },
      });
      if (targetAssistantMsg) {
        await prisma.message.delete({ where: { id: regenerateMessageId } }).catch(() => {});
      }

      // Reuse the preceding user message in this conversation
      userMessage = await prisma.message.findFirst({
        where: { conversationId, role: "user" },
        orderBy: { createdAt: "desc" },
      });
    }

    if (!userMessage) {
      // Save User Message to database
      userMessage = await prisma.message.create({
        data: {
          conversationId,
          role: "user",
          content: message,
          attachments:
            attachmentIds.length > 0
              ? {
                  connect: attachmentIds.map((id) => ({ id })),
                }
              : undefined,
        },
      });
    }

    // Link attachments to both message and conversation
    if (attachmentIds.length > 0) {
      await prisma.attachment.updateMany({
        where: { id: { in: attachmentIds } },
        data: { messageId: userMessage.id, conversationId: conversationId },
      });
    }

    // 4. Load sliding window history, document context, and image attachments
    const { historyMessages, documentContext, imageAttachments } = await buildConversationContext({
      conversationId,
      currentUserMessageId: userMessage.id,
      attachmentIds,
      maxHistoryTokens: 3500,
    });

    // 5. Build system prompt
    const systemPrompt = buildAssamAiSystemPrompt({
      language,
      userPrompt: message,
      documentContext,
      userName: quota.user.name ?? undefined,
    });

    // 6. Resolve Model & Provider
    const resolvedModel = await resolveChatModel(requestedModel);

    // Fallback: If no external LLM API key configured, use simulated mock streamer
    if (!resolvedModel) {
      return createMockStreamResponse({
        conversationId,
        userMessageId: userMessage.id,
        userPrompt: message,
        language,
        userId,
        initialCredits: quota.user.remainingCredits,
      });
    }

    // Build multimodal user message content if images are attached
    let userContent: any = message;
    if (imageAttachments.length > 0) {
      const parts: any[] = [{ type: "text", text: message }];
      for (const img of imageAttachments) {
        try {
          const relativePath = img.storagePath.replace(/^\//, "");
          const filePath = path.join(process.cwd(), "public", relativePath);
          const imgBuffer = await fs.readFile(filePath);
          parts.push({
            type: "image",
            image: imgBuffer,
            mimeType: img.fileType || "image/jpeg",
          });
        } catch (e) {
          console.warn("[chat/route] Could not read image buffer for vision:", e);
        }
      }
      if (parts.length > 1) {
        userContent = parts;
      }
    }

    // 7. Initialize streaming pipeline via Vercel AI SDK
    const tools = getChatTools();
    const result = streamText({
      model: resolvedModel.model,
      system: systemPrompt,
      messages: [
        ...historyMessages.map((h) => ({
          role: h.role,
          content: h.content,
        })),
        { role: "user" as const, content: userContent },
      ],
      tools,
      stopWhen: stepCountIs(5),
      abortSignal: req.signal,
    });

    const readable = new ReadableStream({
      async start(controller) {
        // Send initial metadata
        controller.enqueue(
          formatSSEEvent({
            type: "meta",
            conversationId: conversationId!,
            isNewConversation,
            userMessageId: userMessage.id,
          }),
        );

        let fullResponseText = "";
        const citationsList: Array<{ title: string; url: string; snippet?: string }> = [];

        try {
          for await (const part of result.fullStream) {
            if (req.signal.aborted) {
              break;
            }

            if (part.type === "text-delta") {
              const textChunk = (part as any).textDelta ?? (part as any).text;
              if (textChunk) {
                fullResponseText += textChunk;
                controller.enqueue(
                  formatSSEEvent({
                    type: "token",
                    text: textChunk,
                  }),
                );
              }
            } else if (part.type === "tool-call") {
              controller.enqueue(
                formatSSEEvent({
                  type: "tool_start",
                  toolName: part.toolName,
                  input: ((part as any).args ?? (part as any).input) as Record<string, unknown>,
                }),
              );
            } else if (part.type === "tool-result") {
              const toolOutput = ((part as any).result ?? (part as any).output) as any;
              controller.enqueue(
                formatSSEEvent({
                  type: "tool_end",
                  toolName: part.toolName,
                  summary: toolOutput?.found ? "Retrieved verified information" : undefined,
                  output: toolOutput,
                }),
              );

              if (Array.isArray(toolOutput?.citations)) {
                for (const c of toolOutput.citations) {
                  if (c.url && !citationsList.some((existing) => existing.url === c.url)) {
                    citationsList.push(c);
                  }
                }
                controller.enqueue(
                  formatSSEEvent({
                    type: "sources",
                    citations: citationsList,
                  }),
                );
              }
            }
          }

          // If client aborted mid-stream, save partial and finish
          if (req.signal.aborted) {
            if (fullResponseText.trim().length > 0) {
              const outputTokens = Math.ceil(fullResponseText.length / 3.8);
              const inputTokens = estimatedInputTokens;
              const tokensUsed = inputTokens + outputTokens;
              const assistantMessage = await prisma.message.create({
                data: {
                  conversationId: conversationId!,
                  role: "assistant",
                  content: fullResponseText + "\n\n*(Generation stopped by user)*",
                  tokensUsed,
                  sources: citationsList.length > 0 ? (citationsList as any) : undefined,
                },
              });
              await recordChatUsage({
                userId,
                assistantMessageId: assistantMessage.id,
                conversationId: conversationId!,
                tokensUsed,
                inputTokens,
                outputTokens,
                citations: citationsList,
                creditsDeduction: 0,
              }).catch(() => {});
            }
            return;
          }

          // Fallback: If for any reason the LLM finished without text but tool citations exist, synthesize a structured answer
          if (fullResponseText.trim().length === 0 && citationsList.length > 0) {
            fullResponseText =
              "Here are the relevant verified sources and latest updates retrieved for your query:\n\n" +
              citationsList
                .map((c) => `• **[${c.title}](${c.url})**${c.snippet ? `\n  ${c.snippet}` : ""}`)
                .join("\n\n");

            controller.enqueue(
              formatSSEEvent({
                type: "token",
                text: fullResponseText,
              }),
            );
          }

          // 8. Extract token usage
          const usage: any = await result.usage;
          const outputTokens = usage?.completionTokens || usage?.outputTokens || Math.ceil(fullResponseText.length / 3.8);
          const inputTokens = usage?.promptTokens || usage?.inputTokens || estimatedInputTokens;
          const tokensUsed = usage?.totalTokens || (inputTokens + outputTokens);

          // 9. Save assistant response to DB
          const assistantMessage = await prisma.message.create({
            data: {
              conversationId: conversationId!,
              role: "assistant",
              content: fullResponseText,
              tokensUsed,
              sources: citationsList.length > 0 ? (citationsList as any) : undefined,
            },
          });

          // 10. Record usage and credit accounting
          const { creditsRemaining, quotaWarning } = await recordChatUsage({
            userId,
            assistantMessageId: assistantMessage.id,
            conversationId: conversationId!,
            tokensUsed,
            inputTokens,
            outputTokens,
            citations: citationsList,
            creditsDeduction: 0,
          });

          controller.enqueue(
            formatSSEEvent({
              type: "done",
              messageId: assistantMessage.id,
              conversationId: conversationId!,
              tokensUsed,
              creditsRemaining,
              quotaWarning,
              quotaWarningMessage: quotaWarning
                ? "You've used over 90% of your daily chat allowance. Upgrade your plan for higher daily limits and studio credits."
                : undefined,
            }),
          );
        } catch (err: unknown) {
          if (!req.signal.aborted) {
            const errorMessage = err instanceof Error ? err.message : "Stream interrupted";
            controller.enqueue(
              formatSSEEvent({
                type: "error",
                error: errorMessage,
              }),
            );
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: getSSEHeaders(),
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
  initialCredits: number;
}) {
  const sampleReply =
    params.language === "as"
      ? `নমস্কাৰ! আপোনাৰ প্ৰশ্নৰ বাবে ধন্যবাদ। মই **Assam AI (Powered by Yumpass)**।\n\nআপোনাৰ প্ৰশ্ন "${params.userPrompt}" সম্পৰ্কে মই আপোনাক সহায় কৰিবলৈ সাজু। অসমৰ চৰকাৰী সেৱা (যেনে **Sewa Setu**, **মিছন বসুন্ধৰা**), পর্যটন, শিক্ষা অথবা স্থানীয় ব্যৱসায়িক সাহায্যৰ বাবে যিকোনো সময়তে সোধক।\n\n*আপুনি কিবা নিৰ্দিষ্ট তথ্য জানিব বিচাৰে নেকি?*`
      : `Namaskar! Thank you for reaching out to **Assam AI (Powered by Yumpass)**.\n\nRegarding your query about **"${params.userPrompt}"**:\n\n1. **Official Assam Portals**: For government documentation and certificates, you can explore **Sewa Setu Assam** (\`sewasetu.assam.gov.in\`) or Mission Basundhara for land services.\n2. **Tourism & Exploration**: If you are planning a trip across Kaziranga, Majuli, or Kamakhya, I can assist you with custom itineraries, best travel seasons, and safari zone bookings.\n3. **Assam Support**: Feel free to ask in English, Assamese (অসমীয়া), or Hindi anytime.\n\n*How else may I assist you today?*`;

  const citations = [
    { title: "Sewa Setu Assam Official Portal", url: "https://sewasetu.assam.gov.in" },
    { title: "Assam Tourism Official Portal", url: "https://tourism.assam.gov.in" },
  ];

  const readable = new ReadableStream({
    async start(controller) {
      controller.enqueue(
        formatSSEEvent({
          type: "meta",
          conversationId: params.conversationId,
          isNewConversation: false,
          userMessageId: params.userMessageId,
        }),
      );

      const words = sampleReply.split(" ");
      for (const word of words) {
        await new Promise((r) => setTimeout(r, 35));
        controller.enqueue(
          formatSSEEvent({
            type: "token",
            text: word + " ",
          }),
        );
      }

      controller.enqueue(
        formatSSEEvent({
          type: "sources",
          citations,
        }),
      );

      const assistantMessage = await prisma.message.create({
        data: {
          conversationId: params.conversationId,
          role: "assistant",
          content: sampleReply,
          tokensUsed: 15,
          sources: citations as any,
        },
      });

      const { creditsRemaining, quotaWarning } = await recordChatUsage({
        userId: params.userId,
        assistantMessageId: assistantMessage.id,
        conversationId: params.conversationId,
        tokensUsed: 15,
        inputTokens: 5,
        outputTokens: 10,
        citations,
        creditsDeduction: 0,
      });

      controller.enqueue(
        formatSSEEvent({
          type: "done",
          messageId: assistantMessage.id,
          conversationId: params.conversationId,
          tokensUsed: 15,
          creditsRemaining,
          quotaWarning,
          quotaWarningMessage: quotaWarning
            ? "You've used over 90% of your daily chat allowance. Upgrade your plan for higher daily limits and studio credits."
            : undefined,
        }),
      );
      controller.close();
    },
  });

  return new Response(readable, {
    headers: getSSEHeaders(),
  });
}
