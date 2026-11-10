import { NextRequest, NextResponse } from "next/server";
import { requireUserOrAdminId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { deleteMediaFile } from "@/lib/r2";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await requireUserOrAdminId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const edit = await prisma.videoEdit.findUnique({
      where: { id: params.id },
    });

    if (!edit || edit.userId !== userId) {
      return NextResponse.json({ error: "Video edit not found" }, { status: 404 });
    }

    if (edit.storageKey) {
      try {
        await deleteMediaFile(edit.storageKey);
      } catch (err) {
        console.warn("Could not delete video edit file from storage:", err);
      }
    }

    await prisma.videoEdit.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Delete video edit error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
