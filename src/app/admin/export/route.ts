import { NextResponse } from "next/server";
import { db, dbConfigured } from "@/lib/server/db";
import { getAdmin } from "@/lib/server/auth";
import { leadWhere } from "@/lib/server/lead-query";
import { csvCell } from "@/lib/csv";
import { can } from "@/lib/permissions";
import { audit } from "@/lib/server/audit";


export async function GET(req: Request) {
  if (!dbConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  const s = await getAdmin();
  if (!s) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  if (!can(s.user.role, "leads.export")) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  const url = new URL(req.url);
  const rows = await db().lead.findMany({
    where: leadWhere(url.searchParams.get("status") ?? "", url.searchParams.get("q") ?? ""),
    orderBy: { createdAt: "desc" }, take: 10000, include: { assignee: { select: { name: true } } },
  });
  const cols = ["createdAt", "status", "fullName", "email", "phone", "company", "country", "service", "industry", "kind", "budget", "timeline", "description", "followUpAt", "assignee"] as const;
  await audit({ id: s.user.id, email: s.user.email }, "lead.export", "lead", null, { rows: rows.length });
  const lines = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(c === "assignee" ? r.assignee?.name : r[c])).join(","))];
  return new NextResponse(lines.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="inquiries-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
