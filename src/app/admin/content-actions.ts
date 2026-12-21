"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/server/db";
import { actorOf, requireAdmin } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { TAGS } from "@/lib/content/repo";
import { importBuiltInContent } from "@/lib/content/import";
import { industryData, projectData, seo, serviceData, slug } from "@/lib/content/schemas";
import { isContentType, type ContentType } from "@/lib/content/fields";
import type { SaveResult } from "@/components/admin/ContentEditor";
import { can } from "@/lib/permissions";

const status = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
const order = z.coerce.number().int().min(-1000).max(1000).default(0);
const title = z.string().trim().min(2, "Enter a title.").max(120);
const opt = (max: number) => z.string().trim().max(max).optional().or(z.literal("")).transform((v) => v || null);
const cuid = z.string().regex(/^[a-z0-9]{20,40}$/);

const SCHEMAS = {
  services: z.object({ title, slug, status, sortOrder: order, data: serviceData }).and(seo),
  industries: z.object({ title, slug, status, sortOrder: order, data: industryData }).and(seo),
  projects: z.object({ title, slug, status, sortOrder: order, isDemo: z.boolean(), featured: z.boolean(), clientName: opt(120), data: projectData, images: z.array(cuid).max(20).default([]) }).and(seo),
  posts: z.object({
    title, slug, status, publishAt: z.string().trim().optional().or(z.literal("")).nullable(),
    excerpt: z.string().trim().min(10, "Write a short summary.").max(300), body: z.string().trim().min(20, "The article is too short.").max(100_000),
    authorName: z.string().trim().min(2).max(120), category: z.string().trim().min(2).max(60), tags: z.array(z.string().trim().min(1).max(40)).max(12),
    coverId: cuid.nullable().optional().or(z.literal("")).transform((v) => v || null),
    tzOffset: z.number().int().min(-900).max(900).optional(),
  }).and(seo),
  faqs: z.object({ question: z.string().trim().min(5).max(300), answer: z.string().trim().min(5).max(2000), scope: z.string().regex(/^(contact|service:[a-z0-9-]+)$/), status, sortOrder: order }),
  testimonials: z.object({ quote: z.string().trim().min(10).max(1000), name: z.string().trim().min(2).max(120), role: opt(120), company: opt(120), verified: z.boolean(), status, sortOrder: order }),
} satisfies Record<ContentType, z.ZodType>;

const TAG: Record<ContentType, string> = { services: TAGS.services, industries: TAGS.industries, projects: TAGS.projects, posts: TAGS.posts, faqs: TAGS.faqs, testimonials: TAGS.testimonials };

function fieldErrors(e: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of e.issues) {
    const key = i.path.filter((p) => typeof p === "string").join(".");
    out[key] ??= i.message;
  }
  return out;
}

export async function saveContent(type: ContentType, id: string | null, values: Record<string, unknown>): Promise<SaveResult> {
  const s = await requireAdmin("content.edit");
  if (!isContentType(type)) return { ok: false, error: "Unknown content type." };
  const parsed = SCHEMAS[type].safeParse(values);
  if (!parsed.success) return { ok: false, error: "Some fields need checking.", fields: fieldErrors(parsed.error) };
  const v = parsed.data as Record<string, unknown> & { status?: string };
  if (v.status === "PUBLISHED" && !can(s.user.role, "content.publish")) return { ok: false, error: "You cannot publish content." };

  try {
    const saved = await write(type, id, parsed.data);
    await audit(actorOf(s), id ? "content.update" : "content.create", type, saved.id, { status: v.status ?? null });
    updateTag(TAG[type]);
    if (type === "services") updateTag(TAGS.faqs);
    return { ok: true, id: saved.id };
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { ok: false, error: "That URL slug is already used.", fields: { slug: "Already used. Choose another." } };
    if ((e as { code?: string }).code === "P2025") return { ok: false, error: "This item no longer exists." };
    throw e;
  }
}

// Converts the validated form into database writes for each type.
async function write(type: ContentType, id: string | null, d: unknown): Promise<{ id: string }> {
  const seoOf = (x: { seoTitle?: string | null; seoDescription?: string | null }) => ({ seoTitle: x.seoTitle || null, seoDescription: x.seoDescription || null });
  switch (type) {
    case "services": {
      const x = d as z.infer<(typeof SCHEMAS)["services"]>;
      const data = { title: x.title, slug: x.slug, status: x.status, sortOrder: x.sortOrder, data: x.data, ...seoOf(x) };
      if (id) {
        const prev = await db().service.findUniqueOrThrow({ where: { id }, select: { slug: true } });
        const row = await db().service.update({ where: { id }, data });
        // Keep the service's FAQs attached when its slug changes.
        if (prev.slug !== x.slug) await db().faq.updateMany({ where: { scope: `service:${prev.slug}` }, data: { scope: `service:${x.slug}` } });
        return row;
      }
      return db().service.create({ data });
    }
    case "industries": {
      const x = d as z.infer<(typeof SCHEMAS)["industries"]>;
      const data = { title: x.title, slug: x.slug, status: x.status, sortOrder: x.sortOrder, data: x.data, ...seoOf(x) };
      return id ? db().industry.update({ where: { id }, data }) : db().industry.create({ data });
    }
    case "projects": {
      const x = d as z.infer<(typeof SCHEMAS)["projects"]>;
      const data = { title: x.title, slug: x.slug, status: x.status, sortOrder: x.sortOrder, isDemo: x.isDemo, featured: x.featured, clientName: x.clientName, data: x.data, ...seoOf(x) };
      const images = await db().mediaAsset.findMany({ where: { id: { in: x.images }, kind: "IMAGE" }, select: { id: true } });
      const ok = new Set(images.map((i) => i.id));
      const create = x.images.filter((m) => ok.has(m)).map((mediaId, i) => ({ mediaId, sortOrder: i }));
      return db().$transaction(async (tx) => {
        const row = id ? await tx.project.update({ where: { id }, data }) : await tx.project.create({ data });
        await tx.projectImage.deleteMany({ where: { projectId: row.id } });
        if (create.length) await tx.projectImage.createMany({ data: create.map((c) => ({ ...c, projectId: row.id })) });
        return row;
      });
    }
    case "posts": {
      const x = d as z.infer<(typeof SCHEMAS)["posts"]>;
      const catSlug = x.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "general";
      const category = await db().blogCategory.upsert({ where: { slug: catSlug }, create: { slug: catSlug, name: x.category }, update: {} });
      // datetime-local has no zone: the editor sends the browser's offset so the time is stored correctly.
      let publishAt: Date | null = null;
      if (x.publishAt) {
        const t = Date.parse(`${x.publishAt}:00Z`) + (x.tzOffset ?? 0) * 60_000;
        if (!Number.isNaN(t)) publishAt = new Date(t);
      }
      const data = {
        title: x.title, slug: x.slug, status: x.status, publishAt: publishAt ?? (x.status === "PUBLISHED" ? new Date() : null),
        excerpt: x.excerpt, body: x.body, authorName: x.authorName, tags: x.tags, categoryId: category.id, coverId: x.coverId, ...seoOf(x),
      };
      return id ? db().blogPost.update({ where: { id }, data }) : db().blogPost.create({ data });
    }
    case "faqs": {
      const x = d as z.infer<(typeof SCHEMAS)["faqs"]>;
      return id ? db().faq.update({ where: { id }, data: x }) : db().faq.create({ data: x });
    }
    case "testimonials": {
      const x = d as z.infer<(typeof SCHEMAS)["testimonials"]>;
      return id ? db().testimonial.update({ where: { id }, data: x }) : db().testimonial.create({ data: x });
    }
  }
}

// Deleting removes the item for good; archiving (status) is the safe default offered in the list.
export async function deleteContent(type: ContentType, id: string) {
  const s = await requireAdmin("content.publish");
  if (!isContentType(type)) return;
  const model = { services: db().service, industries: db().industry, projects: db().project, posts: db().blogPost, faqs: db().faq, testimonials: db().testimonial }[type] as unknown as { delete: (a: { where: { id: string } }) => Promise<unknown> };
  if (type === "services") {
    const row = await db().service.findUnique({ where: { id }, select: { slug: true } });
    if (row) await db().faq.deleteMany({ where: { scope: `service:${row.slug}` } });
  }
  await model.delete({ where: { id } }).catch(() => null);
  await audit(actorOf(s), "content.delete", type, id);
  updateTag(TAG[type]);
  redirect(`/admin/content/${type}`);
}

export async function importContent() {
  const s = await requireAdmin("content.publish");
  const r = await importBuiltInContent(db());
  await audit(actorOf(s), "content.import", "content", null, r);
  for (const t of Object.values(TAGS)) updateTag(t);
  return r;
}
