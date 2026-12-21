import { NextResponse } from "next/server";
import { apiAdmin, ok } from "@/lib/server/api";
import { listLeads } from "@/lib/server/leads";

// GET /api/admin/leads?status=&q=&sort=&page=&per=
export async function GET(req: Request) {
  const s = await apiAdmin("leads.read");
  if (s instanceof NextResponse) return s;
  const u = new URL(req.url);
  const r = await listLeads({ status: u.searchParams.get("status") ?? "", q: u.searchParams.get("q") ?? "", sort: u.searchParams.get("sort") ?? "", page: Number(u.searchParams.get("page")) || 1, per: Number(u.searchParams.get("per")) || 25 });
  return ok(r.rows, { total: r.total, page: r.page, per: r.per, pages: r.pages, sort: r.sort }, { headers: { "Cache-Control": "no-store" } });
}
