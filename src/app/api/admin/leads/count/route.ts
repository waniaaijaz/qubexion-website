import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { db } from "@/lib/server/db";

// Number of New inquiries, polled by the admin to show a notice when one arrives.
export async function GET() {
  const s = await getAdmin();
  if (!s) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  if (!can(s.user.role, "leads.read")) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  return NextResponse.json({ ok: true, new: await db().lead.count({ where: { status: "NEW" } }) }, { headers: { "Cache-Control": "no-store" } });
}
