import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/validation/lead";

// Phase 2 (frontend) placeholder. Input is validated on the server, but nothing is stored yet.
// It answers 503 "not_configured" so the form shows an honest failure state instead of a fake success.
// Phase 3 replaces this with: rate limit, Turnstile check, idempotency key, Prisma insert, emails.
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "validation", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 422 });
  }
  return NextResponse.json({ ok: false, error: "not_configured", message: "The inquiry database is not connected yet." }, { status: 503 });
}
