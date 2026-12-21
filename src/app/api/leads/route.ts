import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/validation/lead";
import { db, dbConfigured } from "@/lib/server/db";
import { clientIp, hashIp } from "@/lib/server/request";
import { rateLimit } from "@/lib/server/rate-limit";
import { verifyTurnstile } from "@/lib/server/turnstile";
import { sendLeadEmails } from "@/lib/server/mail";

const json = (body: object, status: number, headers?: HeadersInit) => NextResponse.json(body, { status, headers });

// Saves a contact-form inquiry. Order: database configured, JSON, rate limit, schema,
// honeypot, Turnstile, insert, emails. Emails never block the save.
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
  const { website, turnstileToken, ...rest } = body;
  const isBot = typeof website === "string" && website.length > 0;
  const parsed = leadSchema.safeParse(rest);
  if (!parsed.success) {
    return json({ ok: false, error: "validation", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, 422);
  }
  if (!isBot && !(await verifyTurnstile(typeof turnstileToken === "string" ? turnstileToken : undefined, ip))) {
    return json({ ok: false, error: "captcha" }, 400);
  }

  const d = parsed.data;
  const lead = await db().lead.create({
    data: {
      status: isBot ? "SPAM" : "NEW",
      fullName: d.fullName, email: d.email.toLowerCase(), phone: d.phone || null, company: d.company || null, country: d.country,
      service: d.service, industry: d.industry, kind: d.kind, budget: d.budget, timeline: d.timeline, description: d.description,
      source: req.headers.get("referer")?.slice(0, 300) ?? null,
      consentAt: new Date(), ipHash, userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
      events: { create: { type: "created", to: isBot ? "SPAM" : "NEW" } },
    },
  });

  const mailed = isBot ? false : (await sendLeadEmails(lead)).sent;
  return json({ ok: true, id: lead.id, mailed }, 201);
}
