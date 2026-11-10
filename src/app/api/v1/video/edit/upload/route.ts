import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto";
import { requireAuthUserOrAdmin } from "@/lib/auth-helpers";
import { getStorageConfig } from "@/lib/storage";

export const dynamic = "force-dynamic";

const MAX_MEDIA_BYTES = 100 * 1024 * 1024; // 100 MB

const IMAGE_EXTS = ["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"];
const AUDIO_EXTS = ["mp3", "wav", "m4a", "aac", "ogg", "flac"];
const VIDEO_EXTS = ["mp4", "mov", "webm", "m4v", "avi", "mkv", "ogv", "3gp"];
const ALLOWED_MEDIA_EXTS = [...VIDEO_EXTS, ...AUDIO_EXTS, ...IMAGE_EXTS];

export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuthUserOrAdmin(req);
    if (!authResult) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const mediaType = (formData.get("type") as string) || "video"; // "video", "audio", or "image"

    if (!file) {
      return NextResponse.json({ error: "No media file provided." }, { status: 400 });
    }

    if (file.size > MAX_MEDIA_BYTES) {
      return NextResponse.json({ error: "File exceeds the 100 MB size limit." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_MEDIA_EXTS.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file extension (.${ext}). Supported: ${ALLOWED_MEDIA_EXTS.join(", ")}` },
        { status: 400 }
      );
    }

    const isImg = mediaType === "image" || IMAGE_EXTS.includes(ext);
    const isAud = mediaType === "audio" || AUDIO_EXTS.includes(ext);
    const folder = isAud ? "audios" : isImg ? "images" : "videos";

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

      const mimeType =
        file.type ||
        (isImg
          ? `image/${ext === "jpg" ? "jpeg" : ext}`
          : isAud
          ? `audio/${ext}`
          : `video/${ext}`);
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
      mediaType: isImg ? "image" : isAud ? "audio" : "video",
    });
  } catch (error: any) {
    console.error("Media upload error:", error);
    return NextResponse.json({ error: error.message || "Failed to upload file." }, { status: 500 });
  }
}
