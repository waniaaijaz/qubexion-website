import { NextResponse } from "next/server";
import { z } from "zod";
import { leadSchema } from "@/lib/validation/lead";
import { INQUIRY_UPLOADS, safeFilename } from "@/lib/files";
import { db, dbConfigured } from "@/lib/server/db";
import { clientIp, hashIp } from "@/lib/server/request";
import { rateLimit } from "@/lib/server/rate-limit";
import { verifyTurnstile } from "@/lib/server/turnstile";
import { storageConfigured, verifyUpload } from "@/lib/server/storage";
import { sendNewLeadEmails } from "@/lib/server/email/workflows";

const json = (body: object, status: number, headers?: HeadersInit) => NextResponse.json(body, { status, headers });

const extras = z.object({
  idempotencyKey: z.uuid().optional(),
  attachments: z.array(z.object({ key: z.string().regex(/^inquiries\/\d{4}-\d{2}\/[0-9a-f-]{36}\.[a-z]+$/), name: z.string().min(1).max(200) })).max(INQUIRY_UPLOADS.maxFiles).optional(),
});

// Saves a contact-form inquiry. Order: database configured, JSON, rate limit, schema,
// duplicate check, honeypot, Turnstile, attachments, insert, emails. Emails never block the save.
export async function POST(req: Request) {
  if (!dbConfigured()) return json({ ok: false, error: "not_configured" }, 503);

  let body: Record<string, unknown>;
  try {
    const raw = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("not an object");
    body = raw as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const ip = clientIp(req);
  const ipHash = hashIp(ip);
  const limit = await rateLimit(`lead:${ipHash}`, 5, 60 * 10);
  if (!limit.ok) {
    const retry = Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000));
    return json({ ok: false, error: "rate_limited" }, 429, { "Retry-After": String(retry) });
  }

  // The honeypot is checked separately so bots get the same answer as people.
  const { website, turnstileToken, idempotencyKey, attachments, ...rest } = body;
  const isBot = typeof website === "string" && website.length > 0;
  const parsed = leadSchema.safeParse(rest);
  const ex = extras.safeParse({ idempotencyKey, attachments });
  if (!parsed.success || !ex.success) {
    const issues = [...(parsed.error?.issues ?? []), ...(ex.error?.issues ?? [])];
    return json({ ok: false, error: "validation", issues: issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, 422);
  }

  // A repeated submit of the same form (double click, retry after a timeout) returns the first result.
  if (ex.data.idempotencyKey) {
    const prev = await db().lead.findUnique({ where: { idempotencyKey: ex.data.idempotencyKey }, select: { id: true } });
    if (prev) return json({ ok: true, id: prev.id, duplicate: true }, 200);
  }

  if (!isBot && !(await verifyTurnstile(typeof turnstileToken === "string" ? turnstileToken : undefined, ip))) {
    return json({ ok: false, error: "captcha" }, 400);
  }

  const files: { key: string; filename: string; mime: string; size: number }[] = [];
  if (!isBot && ex.data.attachments?.length) {
    if (!storageConfigured()) return json({ ok: false, error: "uploads_not_configured" }, 400);
    const taken = await db().leadAttachment.count({ where: { key: { in: ex.data.attachments.map((a) => a.key) } } });
    if (taken) return json({ ok: false, error: "attachment" }, 400);
    for (const a of ex.data.attachments) {
      const v = await verifyUpload(a.key, INQUIRY_UPLOADS.maxBytes);
      if (!v.ok) return json({ ok: false, error: "attachment", reason: v.reason, file: a.name }, 400);
      files.push({ key: a.key, filename: safeFilename(a.name), mime: v.mime, size: v.size });
    }
  }

  const d = parsed.data;
  let lead;
  try {
    lead = await db().lead.create({
      data: {
        status: isBot ? "SPAM" : "NEW",
        fullName: d.fullName, email: d.email.toLowerCase(), phone: d.phone || null, company: d.company || null, country: d.country,
        service: d.service, industry: d.industry, kind: d.kind, budget: d.budget, timeline: d.timeline, description: d.description,
        source: req.headers.get("referer")?.slice(0, 300) ?? null,
        consentAt: new Date(), ipHash, userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
        idempotencyKey: ex.data.idempotencyKey ?? null,
        events: { create: { type: "created", to: isBot ? "SPAM" : "NEW" } },
        attachments: { create: files },
      },
    });
  } catch (e) {
    // Two identical requests at the same moment: the second hits the unique key.
    if (ex.data.idempotencyKey && (e as { code?: string }).code === "P2002") {
      const prev = await db().lead.findUnique({ where: { idempotencyKey: ex.data.idempotencyKey }, select: { id: true } });
      if (prev) return json({ ok: true, id: prev.id, duplicate: true }, 200);
    }
    throw e;
  }

  const mailed = isBot ? false : (await sendNewLeadEmails({ ...lead, attachments: files.length })).confirmation === "SENT";
  return json({ ok: true, id: lead.id, mailed }, 201);
}
