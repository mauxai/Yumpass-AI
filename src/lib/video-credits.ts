import { deductUserCredits, refundUserCredits } from "@/lib/daily-credits";

export async function deductCreditsForVideo(
  userId: string,
  cost: number,
  videoGenId: string,
  modelId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await deductUserCredits({
      userId,
      cost,
      actionType: "video_gen",
      modelUsed: modelId,
      jobId: videoGenId,
    });
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Failed to deduct credits for video generation.",
    };
  }
}

export async function refundCreditsForVideo(
  userId: string,
  cost: number,
  videoGenId: string,
  reason: string
): Promise<void> {
  await refundUserCredits({
    userId,
    cost,
    actionType: "video_gen",
    reason,
    jobId: videoGenId,
  });
}

export async function deductCreditsForVideoEdit(
  userId: string,
  cost: number,
  videoEditId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await deductUserCredits({
      userId,
      cost,
      actionType: "video_edit",
      modelUsed: "shotstack",
      jobId: videoEditId,
    });
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Failed to deduct credits for video editing.",
    };
  }
}

export async function refundCreditsForVideoEdit(
  userId: string,
  cost: number,
  videoEditId: string,
  reason: string
): Promise<void> {
  await refundUserCredits({
    userId,
    cost,
    actionType: "video_edit",
    reason,
    jobId: videoEditId,
  });
}
