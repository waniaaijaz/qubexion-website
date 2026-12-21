import "server-only";
import { NextResponse } from "next/server";
import { getAdmin, type AdminSession } from "./auth";
import { dbConfigured } from "./db";
import { can, type Permission } from "@/lib/permissions";

// One response shape for every JSON API: { ok: true, data, meta? } or { ok: false, error }.
export const ok = (data: unknown, meta?: object, init?: ResponseInit) => NextResponse.json({ ok: true, data, ...(meta && { meta }) }, init);
export const fail = (error: string, status: number, extra?: object) => NextResponse.json({ ok: false, error, ...extra }, { status });

// For admin API routes: the session with the permission, or an error response to return.
export async function apiAdmin(perm: Permission): Promise<AdminSession | NextResponse> {
  if (!dbConfigured()) return fail("not_configured", 503);
  const s = await getAdmin();
  if (!s) return fail("unauthorized", 401);
  if (!can(s.user.role, perm)) return fail("forbidden", 403);
  return s;
}
