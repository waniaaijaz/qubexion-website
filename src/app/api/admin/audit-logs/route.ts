import { NextResponse } from "next/server";
import { apiAdmin, ok } from "@/lib/server/api";
import { db } from "@/lib/server/db";

export async function GET(req: Request) {
  const s = await apiAdmin("audit.read");
  if (s instanceof NextResponse) return s;
  const u = new URL(req.url);
  const page = Math.max(1, Number(u.searchParams.get("page")) || 1);
  const action = u.searchParams.get("action") ?? "";
  const where = action ? { action: { startsWith: action.slice(0, 60) } } : {};
  const [total, rows] = await Promise.all([db().auditLog.count({ where }), db().auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 50, take: 50, omit: { ipHash: true } })]);
  return ok(rows, { total, page, per: 50 }, { headers: { "Cache-Control": "no-store" } });
}
