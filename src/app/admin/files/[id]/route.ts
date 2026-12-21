import { NextResponse } from "next/server";
import { db, dbConfigured } from "@/lib/server/db";
import { getAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { audit } from "@/lib/server/audit";
import { presignDownload, storageConfigured } from "@/lib/server/storage";

// Inquiry attachments: only signed-in staff who can read leads, through a 5-minute link, always as a download.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!dbConfigured() || !storageConfigured()) return new NextResponse("Not configured", { status: 503 });
  const s = await getAdmin();
  if (!s) return new NextResponse("Unauthorized", { status: 401 });
  if (!can(s.user.role, "leads.read")) return new NextResponse("Forbidden", { status: 403 });
  const { id } = await params;
  const f = await db().leadAttachment.findUnique({ where: { id } });
  if (!f) return new NextResponse("Not found", { status: 404 });
  await audit({ id: s.user.id, email: s.user.email }, "attachment.download", "lead", f.leadId, { file: f.id });
  return NextResponse.redirect(await presignDownload(f.key, f.filename, false, 300), { status: 302, headers: { "Cache-Control": "no-store" } });
}
