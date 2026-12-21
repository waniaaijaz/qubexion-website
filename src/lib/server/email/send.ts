import "server-only";
import { Resend } from "resend";
import { db } from "../db";
import type { Mail } from "./templates";

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

type Opts = { kind: string; to: string; replyTo?: string; leadId?: string; dedupeKey?: string };
export type SendResult = { status: "SENT" | "FAILED" | "SKIPPED"; logId?: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Sends one email and records the attempt in email_log.
// - dedupeKey: if a SENT row already exists with this key, nothing is sent again.
// - Up to 3 attempts with a short backoff. A provider error is recorded as FAILED, never as sent.
export async function sendMail(mail: Mail, o: Opts): Promise<SendResult> {
  if (o.dedupeKey) {
    const prev = await db().emailLog.findUnique({ where: { dedupeKey: o.dedupeKey } });
    if (prev?.status === "SENT") return { status: "SENT", logId: prev.id };
  }
  if (!mailConfigured()) {
    const row = await upsertLog(o, mail, { status: "SKIPPED", attempts: 0, error: "Email provider not configured" });
    console.info(`[mail] ${o.kind} skipped: Resend not configured`);
    return { status: "SKIPPED", logId: row.id };
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  let lastError = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { data, error } = await resend.emails.send(
        { from: process.env.MAIL_FROM!, to: o.to, replyTo: o.replyTo, subject: mail.subject, html: mail.html, text: mail.text },
        o.dedupeKey ? { idempotencyKey: o.dedupeKey } : undefined,
      );
      if (error) throw new Error(`${error.name}: ${error.message}`);
      const row = await upsertLog(o, mail, { status: "SENT", attempts: attempt, providerId: data?.id ?? null, error: null });
      return { status: "SENT", logId: row.id };
    } catch (e) {
      lastError = e instanceof Error ? e.message.slice(0, 500) : "Unknown error";
      if (attempt < 3) await sleep(400 * attempt);
    }
  }
  const row = await upsertLog(o, mail, { status: "FAILED", attempts: 3, error: lastError });
  console.error(`[mail] ${o.kind} failed`, lastError);
  return { status: "FAILED", logId: row.id };
}

async function upsertLog(o: Opts, mail: Mail, r: { status: "SENT" | "FAILED" | "SKIPPED"; attempts: number; providerId?: string | null; error?: string | null }) {
  const data = { kind: o.kind, to: o.to, subject: mail.subject, leadId: o.leadId ?? null, ...r };
  if (!o.dedupeKey) return db().emailLog.create({ data });
  return db().emailLog.upsert({ where: { dedupeKey: o.dedupeKey }, create: { ...data, dedupeKey: o.dedupeKey }, update: data });
}
