import { NextResponse } from "next/server";
import { db, dbConfigured } from "@/lib/server/db";
import { presignDownload, storageConfigured } from "@/lib/server/storage";

// Public CMS media (project screenshots, article covers). The bucket stays private: this
// redirects to a signed URL that expires after an hour.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!dbConfigured() || !storageConfigured() || !/^[a-z0-9]{20,40}$/.test(id)) return new NextResponse("Not found", { status: 404 });
  const m = await db().mediaAsset.findUnique({ where: { id }, select: { key: true, filename: true, kind: true } });
  if (!m) return new NextResponse("Not found", { status: 404 });
  const url = await presignDownload(m.key, m.filename, m.kind === "IMAGE", 3600);
  return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "public, max-age=3000" } });
}
