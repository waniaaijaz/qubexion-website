import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { MEDIA_UPLOADS, extOf, ruleFor } from "@/lib/files";
import { rateLimit } from "@/lib/server/rate-limit";
import { newKey, presignUpload, storageConfigured } from "@/lib/server/storage";
import { db } from "@/lib/server/db";
import { mediaQuotaBytes } from "@/lib/files";

const body = z.object({ name: z.string().min(1).max(200), size: z.number().int().positive() });

// Signed upload URL for the media library. Staff with media.upload only.
export async function POST(req: Request) {
  const s = await getAdmin();
  if (!s) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  if (!can(s.user.role, "media.upload")) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  if (!storageConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (!(await rateLimit(`media:${s.user.id}`, 60, 600)).ok) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "validation" }, { status: 422 });
  const rule = ruleFor(parsed.data.name);
  if (!rule || !MEDIA_UPLOADS.exts.includes(extOf(parsed.data.name))) return NextResponse.json({ ok: false, error: "type" }, { status: 415 });
  if (parsed.data.size > MEDIA_UPLOADS.maxBytes) return NextResponse.json({ ok: false, error: "size" }, { status: 413 });
  const used = (await db().mediaAsset.aggregate({ _sum: { size: true } }))._sum.size ?? 0;
  if (used + parsed.data.size > mediaQuotaBytes()) return NextResponse.json({ ok: false, error: "quota" }, { status: 507 });
  const key = newKey("media", parsed.data.name);
  return NextResponse.json({ ok: true, key, url: await presignUpload(key, rule.mime, parsed.data.size), mime: rule.mime });
}
