"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/server/db";
import { actorOf, requireAdmin } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { MEDIA_UPLOADS, ruleFor, safeFilename } from "@/lib/files";
import { deleteObject, verifyUpload } from "@/lib/server/storage";
import { TAGS } from "@/lib/content/repo";

const done = z.object({ key: z.string().regex(/^media\/\d{4}-\d{2}\/[0-9a-f-]{36}\.[a-z]+$/), name: z.string().min(1).max(200), alt: z.string().trim().max(300) });

// Step 2 of a media upload: check the stored file and record it.
export async function completeMedia(input: { key: string; name: string; alt: string }): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const s = await requireAdmin("media.upload");
  const p = done.safeParse(input);
  if (!p.success) return { ok: false, error: "Invalid upload." };
  if (await db().mediaAsset.findUnique({ where: { key: p.data.key }, select: { id: true } })) return { ok: false, error: "Already saved." };
  const v = await verifyUpload(p.data.key, MEDIA_UPLOADS.maxBytes);
  if (!v.ok) return { ok: false, error: v.reason === "signature" ? "The file content does not match its type, so it was removed." : v.reason === "size" ? "The file is too large." : "The upload was not found." };
  const image = ruleFor(p.data.key)?.image ?? false;
  const m = await db().mediaAsset.create({ data: { key: p.data.key, filename: safeFilename(p.data.name), mime: v.mime, size: v.size, kind: image ? "IMAGE" : "DOCUMENT", alt: p.data.alt, uploadedById: s.user.id } });
  await audit(actorOf(s), "media.upload", "media", m.id, { size: v.size, mime: v.mime });
  revalidatePath("/admin/media");
  return { ok: true, id: m.id };
}

export async function updateAlt(id: string, formData: FormData) {
  const s = await requireAdmin("media.upload");
  const alt = z.string().trim().max(300).safeParse(formData.get("alt"));
  if (!alt.success) return;
  await db().mediaAsset.update({ where: { id }, data: { alt: alt.data } });
  await audit(actorOf(s), "media.alt", "media", id);
  updateTag(TAGS.projects); updateTag(TAGS.posts);
  revalidatePath("/admin/media");
}

export async function deleteMedia(id: string) {
  const s = await requireAdmin("media.delete");
  const m = await db().mediaAsset.findUnique({ where: { id }, select: { key: true } });
  if (!m) return;
  await deleteObject(m.key).catch((e) => console.error("[media] storage delete failed", e));
  await db().mediaAsset.delete({ where: { id } });
  await audit(actorOf(s), "media.delete", "media", id);
  updateTag(TAGS.projects); updateTag(TAGS.posts);
  revalidatePath("/admin/media");
}
