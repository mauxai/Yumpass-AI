import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto";
import { requireUserId } from "@/lib/auth-helpers";
import { getStorageConfig } from "@/lib/storage";

export const dynamic = "force-dynamic";

const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

const ALLOWED_VIDEO_EXTS = ["mp4", "mov", "webm", "m4v", "mp3", "wav", "m4a"];

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const mediaType = (formData.get("type") as string) || "video"; // "video" or "audio"

    if (!file) {
      return NextResponse.json({ error: "No media file provided." }, { status: 400 });
    }

    if (file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json({ error: "File exceeds the 100 MB size limit." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_VIDEO_EXTS.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file extension (.${ext}). Supported: ${ALLOWED_VIDEO_EXTS.join(", ")}` },
        { status: 400 }
      );
    }

    const folder = mediaType === "audio" ? "audios" : "videos";
    const filename = `${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const cfg = await getStorageConfig();
    let publicUrl = "";

    if (cfg.driver === "s3" && cfg.bucket) {
      const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
      const client = new S3Client({
        region: cfg.region,
        credentials: { accessKeyId: cfg.accessKey, secretAccessKey: cfg.secretKey },
        ...(cfg.endpoint ? { endpoint: cfg.endpoint } : {}),
      });

      const mimeType = file.type || (mediaType === "audio" ? `audio/${ext}` : `video/${ext}`);
      const key = `uploads/${folder}/${filename}`;

      await client.send(
        new PutObjectCommand({
          Bucket: cfg.bucket,
          Key: key,
          Body: buffer,
          ContentType: mimeType,
        })
      );

      const base = (cfg.publicUrlBase || "").replace(/\/$/, "");
      publicUrl = base ? `${base}/${key}` : `https://${cfg.bucket}.s3.${cfg.region}.amazonaws.com/${key}`;
    } else {
      // Local server storage: /public/storage/uploads/...
      const dir = path.join(process.cwd(), "public", "storage", "uploads", folder);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, filename), buffer);

      const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
      publicUrl = `${appUrl}/storage/uploads/${folder}/${filename}`;
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: file.name,
      size: file.size,
    });
  } catch (error: any) {
    console.error("Media upload error:", error);
    return NextResponse.json({ error: error.message || "Failed to upload file." }, { status: 500 });
  }
}
