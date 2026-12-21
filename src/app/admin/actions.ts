"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { actorOf, requireAdmin } from "@/lib/server/auth";
import { addLeadNote, deleteLead, updateLead } from "@/lib/server/leads";
import { deleteObject, storageConfigured } from "@/lib/server/storage";
import { db } from "@/lib/server/db";
import { sendNewLeadEmails } from "@/lib/server/email/workflows";
import { isStatus } from "@/lib/leads";

// Every action checks the session and permission itself; server actions are public endpoints.

export async function setStatus(leadId: string, formData: FormData) {
  const s = await requireAdmin("leads.update");
  const to = formData.get("status");
  if (!isStatus(to)) return;
  await updateLead(actorOf(s), leadId, { status: to });
  revalidatePath(`/admin/leads/${leadId}`);
}

export async function setAssignee(leadId: string, formData: FormData) {
  const s = await requireAdmin("leads.update");
  const raw = String(formData.get("assigneeId") ?? "");
  await updateLead(actorOf(s), leadId, { assigneeId: raw || null });
  revalidatePath(`/admin/leads/${leadId}`);
}

export async function setFollowUp(leadId: string, formData: FormData) {
  const s = await requireAdmin("leads.update");
  const day = String(formData.get("followUp") ?? "");
  // A date only: the reminder goes out at 9:00 Pakistan time (04:00 UTC) that day.
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T04:00:00Z`).toISOString() : null;
  await updateLead(actorOf(s), leadId, { followUpAt: iso });
  revalidatePath(`/admin/leads/${leadId}`);
}

const noteSchema = z.string().trim().min(1).max(5000);

export async function addNote(leadId: string, formData: FormData) {
  const s = await requireAdmin("leads.update");
  const body = noteSchema.safeParse(formData.get("body"));
  if (!body.success) return;
  await addLeadNote(actorOf(s), leadId, body.data);
  revalidatePath(`/admin/leads/${leadId}`);
}

export async function removeLead(leadId: string) {
  const s = await requireAdmin("leads.delete");
  const r = await deleteLead(actorOf(s), leadId, async (key) => { if (storageConfigured()) await deleteObject(key); });
  if (r.ok) redirect("/admin/leads");
}

export async function resendConfirmation(leadId: string) {
  await requireAdmin("leads.update");
  const lead = await db().lead.findUnique({ where: { id: leadId }, include: { _count: { select: { attachments: true } } } });
  if (!lead || lead.status === "SPAM") return;
  // Clears a failed attempt so the dedupe key allows a new one.
  await db().emailLog.deleteMany({ where: { dedupeKey: { in: [`lead:${leadId}:admin`, `lead:${leadId}:confirm`] }, status: { not: "SENT" } } });
  await sendNewLeadEmails({ ...lead, attachments: lead._count.attachments });
  revalidatePath(`/admin/leads/${leadId}`);
}
