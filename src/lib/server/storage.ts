import "server-only";
import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { extOf, ruleFor } from "@/lib/files";

// S3-compatible object storage (Cloudflare R2, AWS S3, MinIO). The bucket stays private:
// files are uploaded and downloaded only through short-lived signed URLs.

export const storageConfigured = () =>
  Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && (process.env.S3_ENDPOINT || process.env.S3_REGION));

let client: S3Client | undefined;
function s3() {
  if (!client) {
    client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
    });
  }
  return client;
}
const Bucket = () => process.env.S3_BUCKET!;

// Server-chosen key: a random id plus the checked extension. The user's filename is never part of the path.
export const newKey = (prefix: "inquiries" | "media", filename: string) => `${prefix}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}${extOf(filename)}`;

export async function presignUpload(key: string, mime: string, size: number) {
  const cmd = new PutObjectCommand({ Bucket: Bucket(), Key: key, ContentType: mime, ContentLength: size });
  return getSignedUrl(s3(), cmd, { expiresIn: 300, signableHeaders: new Set(["content-type", "content-length"]) });
}

export async function presignDownload(key: string, filename: string, inline = false, expiresIn = 300) {
  const disposition = `${inline ? "inline" : "attachment"}; filename="${filename.replace(/"/g, "")}"`;
  return getSignedUrl(s3(), new GetObjectCommand({ Bucket: Bucket(), Key: key, ResponseContentDisposition: disposition }), { expiresIn });
}

export async function deleteObject(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: Bucket(), Key: key }));
}

export type Verified = { ok: true; size: number; mime: string } | { ok: false; reason: string };

// After the browser uploads: the object must exist, be within the size limit and start with
// the signature of its extension. Anything else is deleted.
export async function verifyUpload(key: string, maxBytes: number): Promise<Verified> {
  const rule = ruleFor(key);
  if (!rule) return { ok: false, reason: "type" };
  let size: number;
  try {
    size = Number((await s3().send(new HeadObjectCommand({ Bucket: Bucket(), Key: key }))).ContentLength ?? 0);
  } catch {
    return { ok: false, reason: "missing" };
  }
  if (size <= 0 || size > maxBytes) { await deleteObject(key).catch(() => {}); return { ok: false, reason: "size" }; }
  const head = await s3().send(new GetObjectCommand({ Bucket: Bucket(), Key: key, Range: "bytes=0-15" }));
  const bytes = new Uint8Array(await head.Body!.transformToByteArray());
  if (!rule.magic(bytes)) { await deleteObject(key).catch(() => {}); return { ok: false, reason: "signature" }; }
  return { ok: true, size, mime: rule.mime };
}
