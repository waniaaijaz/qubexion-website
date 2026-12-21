"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { isStatus } from "@/lib/leads";

// Every action checks the session itself; server actions are public endpoints.

export async function setStatus(leadId: string, formData: FormData) {
  const s = await requireAdmin();
  const to = formData.get("status");
  if (!isStatus(to)) return;
  const lead = await db().lead.findUnique({ where: { id: leadId }, select: { status: true } });
  if (!lead || lead.status === to) return;
  await db().$transaction([
    db().lead.update({ where: { id: leadId }, data: { status: to } }),
    db().leadEvent.create({ data: { leadId, type: "status", from: lead.status, to, actorId: s.user.id } }),
  ]);
  revalidatePath(`/admin/leads/${leadId}`);
}

export async function setAssignee(leadId: string, formData: FormData) {
  const s = await requireAdmin();
  const raw = String(formData.get("assigneeId") ?? "");
  const assigneeId = raw || null;
  if (assigneeId && !(await db().user.findUnique({ where: { id: assigneeId }, select: { id: true } }))) return;
  const lead = await db().lead.findUnique({ where: { id: leadId }, select: { assigneeId: true } });
  if (!lead || lead.assigneeId === assigneeId) return;
  await db().$transaction([
    db().lead.update({ where: { id: leadId }, data: { assigneeId } }),
    db().leadEvent.create({ data: { leadId, type: "assignee", from: lead.assigneeId, to: assigneeId, actorId: s.user.id } }),
  ]);
  revalidatePath(`/admin/leads/${leadId}`);
}

const noteSchema = z.string().trim().min(1).max(5000);

export async function addNote(leadId: string, formData: FormData) {
  const s = await requireAdmin();
  const body = noteSchema.safeParse(formData.get("body"));
  if (!body.success) return;
  await db().leadNote.create({ data: { leadId, body: body.data, authorId: s.user.id } });
  revalidatePath(`/admin/leads/${leadId}`);
}
