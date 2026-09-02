import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { newEmail, password } = body;

    if (!newEmail || typeof newEmail !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    if (!password || typeof password !== "string") {
      return NextResponse.json({ error: "Password is required to confirm email change." }, { status: 400 });
    }

    const email = newEmail.trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 400 });
    }

    if (email === user.email) {
      return NextResponse.json({ error: "The new email must be different from current email." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "This email address is already in use." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { email },
    });

    return NextResponse.json({ success: true, message: "Email updated successfully.", email });
  } catch (error: any) {
    console.error("Change email error:", error);
    return NextResponse.json({ error: error.message || "Failed to change email" }, { status: 500 });
  }
}
