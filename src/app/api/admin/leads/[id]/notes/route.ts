import { NextResponse } from "next/server";
import { z } from "zod";
import { apiAdmin, fail, ok } from "@/lib/server/api";
import { actorOf } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { addLeadNote } from "@/lib/server/leads";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await apiAdmin("leads.update");
  if (s instanceof NextResponse) return s;
  const body = z.object({ body: z.string().trim().min(1).max(5000) }).strict().safeParse(await req.json().catch(() => null));
  if (!body.success) return fail("validation", 422);
  const id = (await params).id;
  if (!(await db().lead.findUnique({ where: { id }, select: { id: true } }))) return fail("not_found", 404);
  await addLeadNote(actorOf(s), id, body.data.body);
  return ok(null, undefined, { status: 201 });
}
