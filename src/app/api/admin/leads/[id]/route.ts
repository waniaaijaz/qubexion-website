import { NextResponse } from "next/server";
import { apiAdmin, fail, ok } from "@/lib/server/api";
import { db } from "@/lib/server/db";
import { actorOf } from "@/lib/server/auth";
import { deleteLead, leadPatch, updateLead } from "@/lib/server/leads";
import { deleteObject, storageConfigured } from "@/lib/server/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const s = await apiAdmin("leads.read");
  if (s instanceof NextResponse) return s;
  const lead = await db().lead.findUnique({
    where: { id: (await params).id },
    omit: { ipHash: true, idempotencyKey: true },
    include: { notes: true, events: true, attachments: { select: { id: true, filename: true, mime: true, size: true, createdAt: true } }, assignee: { select: { id: true, name: true } } },
  });
  return lead ? ok(lead) : fail("not_found", 404);
}

// PATCH { status?, assigneeId?, followUpAt? }. Unknown fields are rejected (no mass assignment).
export async function PATCH(req: Request, { params }: Ctx) {
  const s = await apiAdmin("leads.update");
  if (s instanceof NextResponse) return s;
  const body = leadPatch.safeParse(await req.json().catch(() => null));
  if (!body.success) return fail("validation", 422, { issues: body.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
  const r = await updateLead(actorOf(s), (await params).id, body.data);
  return r.ok ? ok(null) : fail(r.error, r.status);
}

// Permanent delete, admins only, and only for spam, lost or archived leads.
export async function DELETE(_req: Request, { params }: Ctx) {
  const s = await apiAdmin("leads.delete");
  if (s instanceof NextResponse) return s;
  const r = await deleteLead(actorOf(s), (await params).id, async (key) => { if (storageConfigured()) await deleteObject(key); });
  return r.ok ? ok(null) : fail(r.error, r.status);
}
