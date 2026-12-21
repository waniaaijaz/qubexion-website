import { NextResponse } from "next/server";
import { z } from "zod";
import { INQUIRY_UPLOADS, extOf, ruleFor } from "@/lib/files";
import { dbConfigured } from "@/lib/server/db";
import { clientIp, hashIp } from "@/lib/server/request";
import { rateLimit } from "@/lib/server/rate-limit";
import { newKey, presignUpload, storageConfigured } from "@/lib/server/storage";

const body = z.object({ name: z.string().min(1).max(200), size: z.number().int().positive() });

// Step 1 of an inquiry attachment: the browser asks for a signed upload URL for one file.
// The file is checked again (size and signature) when the inquiry is submitted.
export async function POST(req: Request) {
  if (!dbConfigured() || !storageConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  const limit = await rateLimit(`upload:${hashIp(clientIp(req))}`, 10, 600);
  if (!limit.ok) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "validation" }, { status: 422 });
  const { name, size } = parsed.data;
  const rule = ruleFor(name);
  if (!rule || !INQUIRY_UPLOADS.exts.includes(extOf(name))) return NextResponse.json({ ok: false, error: "type" }, { status: 415 });
  if (size > INQUIRY_UPLOADS.maxBytes) return NextResponse.json({ ok: false, error: "size" }, { status: 413 });
  const key = newKey("inquiries", name);
  return NextResponse.json({ ok: true, key, url: await presignUpload(key, rule.mime, size), mime: rule.mime });
}
