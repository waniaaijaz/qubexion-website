import "server-only";
import { z } from "zod";
import { db } from "./db";
import { audit } from "./audit";
import { leadWhere } from "./lead-query";
import { sendAssignedEmail } from "./email/workflows";
import { canDelete, canTransition, isStatus, SORTS, type Sort, type Status } from "@/lib/leads";
import type { Prisma } from "@/generated/prisma/client";

type Actor = { id: string; email: string };

const ORDER: Record<Sort, Prisma.LeadOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }], oldest: [{ createdAt: "asc" }], name: [{ fullName: "asc" }], followup: [{ followUpAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
};

export async function listLeads(o: { status?: string; q?: string; page?: number; per?: number; sort?: string }) {
  const where = leadWhere(o.status ?? "", o.q ?? "");
  const per = Math.min(100, Math.max(1, o.per ?? 25));
  const page = Math.max(1, o.page ?? 1);
  const sort = (o.sort && o.sort in SORTS ? o.sort : "newest") as Sort;
  const [total, rows] = await Promise.all([
    db().lead.count({ where }),
    db().lead.findMany({ where, orderBy: ORDER[sort], skip: (page - 1) * per, take: per, include: { assignee: { select: { id: true, name: true } } } }),
  ]);
  return { total, page, per, pages: Math.max(1, Math.ceil(total / per)), sort, rows };
}

export const leadPatch = z.object({
  status: z.string().refine(isStatus, "Unknown status").optional(),
  assigneeId: z.string().nullable().optional(),
  followUpAt: z.iso.datetime().nullable().optional(),
}).strict();

export type PatchResult = { ok: true } | { ok: false; error: string; status: number };

// Applies status, assignee and follow-up changes with an event per change and an audit row.
export async function updateLead(actor: Actor, id: string, patch: z.infer<typeof leadPatch>): Promise<PatchResult> {
  const lead = await db().lead.findUnique({ where: { id }, select: { status: true, assigneeId: true, followUpAt: true } });
  if (!lead) return { ok: false, error: "not_found", status: 404 };
  const data: Prisma.LeadUncheckedUpdateInput = {};
  const events: Prisma.LeadEventCreateManyInput[] = [];

  if (patch.status !== undefined && patch.status !== lead.status) {
    if (!canTransition(lead.status as Status, patch.status as Status)) return { ok: false, error: "invalid_transition", status: 409 };
    data.status = patch.status as Status;
    events.push({ leadId: id, type: "status", from: lead.status, to: patch.status, actorId: actor.id });
  }
  if (patch.assigneeId !== undefined && patch.assigneeId !== lead.assigneeId) {
    if (patch.assigneeId && !(await db().user.findUnique({ where: { id: patch.assigneeId }, select: { id: true } }))) return { ok: false, error: "unknown_user", status: 422 };
    data.assigneeId = patch.assigneeId;
    events.push({ leadId: id, type: "assignee", from: lead.assigneeId, to: patch.assigneeId, actorId: actor.id });
  }
  if (patch.followUpAt !== undefined) {
    const next = patch.followUpAt ? new Date(patch.followUpAt) : null;
    if ((next?.getTime() ?? null) !== (lead.followUpAt?.getTime() ?? null)) {
      data.followUpAt = next;
      data.followUpSentAt = null;
      events.push({ leadId: id, type: "followup", from: lead.followUpAt?.toISOString() ?? null, to: next?.toISOString() ?? null, actorId: actor.id });
    }
  }
  if (!events.length) return { ok: true };
  await db().$transaction([db().lead.update({ where: { id }, data }), db().leadEvent.createMany({ data: events })]);
  for (const e of events) await audit(actor, `lead.${e.type}`, "lead", id, { from: e.from ?? null, to: e.to ?? null });
  if (typeof data.assigneeId === "string") await sendAssignedEmail(id, data.assigneeId, actor.id);
  return { ok: true };
}

export async function addLeadNote(actor: Actor, id: string, body: string) {
  await db().leadNote.create({ data: { leadId: id, body, authorId: actor.id } });
  await audit(actor, "lead.note", "lead", id);
}

// Permanent delete. Allowed only for spam, lost or archived leads; files in storage are removed too.
export async function deleteLead(actor: Actor, id: string, removeFile: (key: string) => Promise<void>): Promise<PatchResult> {
  const lead = await db().lead.findUnique({ where: { id }, select: { status: true, attachments: { select: { key: true } } } });
  if (!lead) return { ok: false, error: "not_found", status: 404 };
  if (!canDelete(lead.status as Status)) return { ok: false, error: "archive_first", status: 409 };
  for (const a of lead.attachments) await removeFile(a.key).catch((e) => console.error("[leads] could not delete file", a.key, e));
  await db().lead.delete({ where: { id } });
  await audit(actor, "lead.delete", "lead", id, { status: lead.status, files: lead.attachments.length });
  return { ok: true };
}
