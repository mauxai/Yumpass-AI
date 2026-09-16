import { prisma } from "@/lib/prisma";

export async function deductCreditsForVideo(
  userId: string,
  cost: number,
  videoGenId: string,
  modelId: string
): Promise<{ success: boolean; error?: string }> {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { creditsTotal: true, creditsUsed: true },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    const available = user.creditsTotal - user.creditsUsed;
    if (available < cost) {
      return {
        success: false,
        error: `Insufficient credits. Required: ${cost}, Available: ${available}`,
      };
    }

    await tx.user.update({
      where: { id: userId },
      data: {
        creditsUsed: { increment: cost },
      },
    });

    await tx.userUsageLog.create({
      data: {
        userId,
        actionType: "video_gen",
        modelUsed: modelId,
        creditsDeducted: cost,
        jobId: videoGenId,
      },
    });

    return { success: true };
  });
}

export async function refundCreditsForVideo(
  userId: string,
  cost: number,
  videoGenId: string,
  reason: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        creditsUsed: { decrement: cost },
      },
    });

    await tx.userUsageLog.create({
      data: {
        userId,
        actionType: "video_refund",
        modelUsed: reason,
        creditsDeducted: -cost,
        jobId: videoGenId,
      },
    });
  });
}

export async function deductCreditsForVideoEdit(
  userId: string,
  cost: number,
  videoEditId: string
): Promise<{ success: boolean; error?: string }> {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { creditsTotal: true, creditsUsed: true },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    const available = user.creditsTotal - user.creditsUsed;
    if (available < cost) {
      return {
        success: false,
        error: `Insufficient credits. Required: ${cost}, Available: ${available}`,
      };
    }

    await tx.user.update({
      where: { id: userId },
      data: {
        creditsUsed: { increment: cost },
      },
    });

    await tx.userUsageLog.create({
      data: {
        userId,
        actionType: "video_edit",
        modelUsed: "shotstack",
        creditsDeducted: cost,
        jobId: videoEditId,
      },
    });

    return { success: true };
  });
}

export async function refundCreditsForVideoEdit(
  userId: string,
  cost: number,
  videoEditId: string,
  reason: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        creditsUsed: { decrement: cost },
      },
    });

    await tx.userUsageLog.create({
      data: {
        userId,
        actionType: "video_edit_refund",
        modelUsed: reason,
        creditsDeducted: -cost,
        jobId: videoEditId,
      },
    });
  });
}
