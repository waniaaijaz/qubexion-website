import "server-only";
import { site } from "@/config/site";
import { db } from "../db";
import { sendMail, type SendResult } from "./send";
import { adminNewLead, assigneeFollowUp, clientConfirmation, type LeadForMail } from "./templates";

const base = () => process.env.BETTER_AUTH_URL ?? site.url;
export const leadAdminUrl = (id: string) => `${base()}/admin/leads/${id}`;

// 1 + 2: team notification and customer confirmation for a new inquiry.
// Dedupe keys make a retried request (or a double click) send each email once.
export async function sendNewLeadEmails(lead: LeadForMail): Promise<{ confirmation: SendResult["status"] }> {
  const notify = process.env.LEADS_NOTIFY_EMAIL;
  if (notify) await sendMail(adminNewLead(lead, leadAdminUrl(lead.id)), { kind: "lead.admin", to: notify, replyTo: lead.email, leadId: lead.id, dedupeKey: `lead:${lead.id}:admin` });
  const c = await sendMail(clientConfirmation(lead), { kind: "lead.confirmation", to: lead.email, replyTo: notify, leadId: lead.id, dedupeKey: `lead:${lead.id}:confirm` });
  return { confirmation: c.status };
}

// 3a: tell a team member when an inquiry is assigned to them (not when they assign themselves).
export async function sendAssignedEmail(leadId: string, assigneeId: string, actorId: string) {
  if (assigneeId === actorId) return;
  const [lead, user] = await Promise.all([
    db().lead.findUnique({ where: { id: leadId }, select: { fullName: true, service: true, status: true } }),
    db().user.findUnique({ where: { id: assigneeId }, select: { email: true } }),
  ]);
  if (!lead || !user) return;
  await sendMail(assigneeFollowUp(lead, "assigned", leadAdminUrl(leadId)), { kind: "lead.assigned", to: user.email, leadId });
}

// 3b: follow-ups that are due. Run from the cron route; each follow-up date is emailed once.
export async function sendDueFollowUps(now = new Date()): Promise<number> {
  const due = await db().lead.findMany({
    where: { followUpAt: { lte: now }, followUpSentAt: null, assigneeId: { not: null }, status: { notIn: ["WON", "LOST", "ARCHIVED", "SPAM"] } },
    include: { assignee: { select: { email: true } } }, take: 100,
  });
  let sent = 0;
  for (const l of due) {
    const r = await sendMail(assigneeFollowUp(l, "due", leadAdminUrl(l.id)), { kind: "lead.followup", to: l.assignee!.email, leadId: l.id, dedupeKey: `lead:${l.id}:followup:${l.followUpAt!.toISOString()}` });
    if (r.status !== "FAILED") {
      await db().lead.update({ where: { id: l.id }, data: { followUpSentAt: now } });
      sent++;
    }
  }
  return sent;
}
