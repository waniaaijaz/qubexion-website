import { timingSafeEqual } from "node:crypto";
import { dbConfigured } from "@/lib/server/db";
import { fail, ok } from "@/lib/server/api";
import { sendDueFollowUps } from "@/lib/server/email/workflows";

// Emails assignees whose follow-up date has come. Call it on a schedule (hourly is enough)
// with the header "Authorization: Bearer <CRON_SECRET>". Vercel Cron sends this header itself.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !dbConfigured()) return fail("not_configured", 503);
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return fail("unauthorized", 401);
  return ok({ sent: await sendDueFollowUps() });
}
