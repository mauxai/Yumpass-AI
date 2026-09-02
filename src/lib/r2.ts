import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { randomUUID } from "crypto";
import { Readable } from "stream";
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";
import { pipeline } from "stream/promises";
import { getSettingsByCategory } from "@/lib/settings";

export type R2Config = {
  bucket: string;
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  endpoint?: string;
  publicUrlBase: string;
  isConfigured: boolean;
};

/**
 * Get R2 configuration from settings DB or environment variables.
 */
export async function getR2Config(): Promise<R2Config> {
  const rows = await getSettingsByCategory("storage").catch(() => []);
  const s = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || s["r2.accountId"] || "";
  const bucket = process.env.CLOUDFLARE_R2_BUCKET || s["r2.bucket"] || s["storage.s3Bucket"] || "";
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || s["r2.accessKey"] || s["storage.s3AccessKey"] || "";
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || s["r2.secretKey"] || s["storage.s3SecretKey"] || "";
  
  const publicUrlBase = (
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    s["r2.publicUrl"] ||
    s["storage.s3PublicUrl"] ||
    ""
  ).replace(/\/$/, "");

  const endpoint =
    process.env.CLOUDFLARE_R2_ENDPOINT ||
    s["r2.endpoint"] ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined) ||
    s["storage.s3Endpoint"] ||
    undefined;

  const isConfigured = Boolean(bucket && accessKeyId && secretAccessKey);

  return {
    accountId,
    bucket,
    accessKeyId,
    secretAccessKey,
    endpoint,
    publicUrlBase,
    isConfigured,
  };
}

export async function getR2Client(): Promise<{ client: S3Client | null; config: R2Config }> {
  const config = await getR2Config();
  if (!config.isConfigured) {
    return { client: null, config };
  }

  const client = new S3Client({
    region: "auto",
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    forcePathStyle: true,
  });
  return { client, config };
}

/**
 * Ingest external media (e.g. Fal video output) to Cloudflare R2 if configured.
 * If Cloudflare R2 is unavailable or unconfigured, gracefully falls back to saving
 * the video directly to the server's local disk (/public/storage/videos).
 */
export async function ingestExternalMediaToR2(
  externalUrl: string,
  folder = "videos",
  filenamePrefix = "fal",
  mimeType = "video/mp4"
): Promise<{ publicUrl: string; key: string; driver: "r2" | "local" }> {
  const res = await fetch(externalUrl);
  if (!res.ok || !res.body) {
    throw new Error(`Failed to fetch external media from ${externalUrl}: ${res.status} ${res.statusText}`);
  }

  const { client, config } = await getR2Client();
  const ext = mimeType.includes("video") ? "mp4" : "jpg";
  const filename = `${filenamePrefix}_${randomUUID()}.${ext}`;
  const key = `${folder}/${filename}`;

  // --- 1. Try Cloudflare R2 if configured ---
  if (client && config.isConfigured) {
    try {
      const nodeReadable = Readable.fromWeb(res.body as any);
      const parallelUpload = new Upload({
        client,
        params: {
          Bucket: config.bucket,
          Key: key,
          Body: nodeReadable,
          ContentType: mimeType,
        },
      });

      await parallelUpload.done();

      const publicUrl = config.publicUrlBase
        ? `${config.publicUrlBase}/${key}`
        : `${config.endpoint || "https://r2.cloudflarestorage.com"}/${config.bucket}/${key}`;

      return { publicUrl, key, driver: "r2" };
    } catch (r2Err) {
      console.warn("Cloudflare R2 upload failed, falling back to local server disk:", r2Err);
      // Fall through to local disk
    }
  }

  // --- 2. Fallback: Save to Local Server Disk (/public/storage/videos/...) ---
  try {
    const localDir = path.join(process.cwd(), "public", "storage", folder);
    await fs.mkdir(localDir, { recursive: true });
    const localFilePath = path.join(localDir, filename);

    // If body stream was already consumed or need re-fetch
    let nodeStream: NodeJS.ReadableStream;
    if (res.bodyUsed) {
      const reFetch = await fetch(externalUrl);
      if (!reFetch.ok || !reFetch.body) throw new Error("Failed to refetch video for local fallback");
      nodeStream = Readable.fromWeb(reFetch.body as any);
    } else {
      nodeStream = Readable.fromWeb(res.body as any);
    }

    const fileWriteStream = fsSync.createWriteStream(localFilePath);
    await pipeline(nodeStream, fileWriteStream);

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
    const publicUrl = `${appUrl}/storage/${folder}/${filename}`;

    return { publicUrl, key: `local:${folder}/${filename}`, driver: "local" };
  } catch (localErr: any) {
    console.error("Local disk fallback also failed:", localErr);
    // Absolute fallback: return external URL directly
    return { publicUrl: externalUrl, key: "", driver: "local" };
  }
}

/**
 * Delete a media object either from Cloudflare R2 or from local server disk.
 */
export async function deleteMediaFile(storageKey: string): Promise<void> {
  if (!storageKey) return;

  if (storageKey.startsWith("local:")) {
    const relative = storageKey.replace(/^local:/, "");
    const filePath = path.join(process.cwd(), "public", "storage", relative);
    await fs.unlink(filePath).catch(() => {});
    return;
  }

  // Cloudflare R2 delete
  try {
    const { client, config } = await getR2Client();
    if (client && config.bucket) {
      const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
      await client.send(
        new DeleteObjectCommand({
          Bucket: config.bucket,
          Key: storageKey,
        })
      );
    }
  } catch (err) {
    console.warn("Failed to delete from R2:", err);
  }
}
