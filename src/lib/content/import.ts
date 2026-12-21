// Copies the built-in content (src/content) into the CMS tables. Used by `npm run content:import`
// and by the "Import built-in content" button in /admin. Existing rows (same slug) are left alone,
// so running it twice never overwrites edits.
import type { PrismaClient } from "@/generated/prisma/client";
import { services } from "@/content/services";
import { industries } from "@/content/industries";
import { projects, posts } from "@/content/misc";

export type ImportResult = Record<"services" | "industries" | "projects" | "posts" | "faqs", number>;

export async function importBuiltInContent(prisma: PrismaClient): Promise<ImportResult> {
  const r: ImportResult = { services: 0, industries: 0, projects: 0, posts: 0, faqs: 0 };
  for (const [i, s] of services.entries()) {
    if (await prisma.service.findUnique({ where: { slug: s.slug }, select: { id: true } })) continue;
    const { slug, title, faqs, ...data } = s;
    await prisma.service.create({ data: { slug, title, status: "PUBLISHED", sortOrder: i, data } });
    for (const [j, f] of faqs.entries()) await prisma.faq.create({ data: { scope: `service:${slug}`, question: f.q, answer: f.a, sortOrder: j, status: "PUBLISHED" } });
    r.services++; r.faqs += faqs.length;
  }
  for (const [i, x] of industries.entries()) {
    if (await prisma.industry.findUnique({ where: { slug: x.slug }, select: { id: true } })) continue;
    const { slug, title, ...data } = x;
    await prisma.industry.create({ data: { slug, title, status: "PUBLISHED", sortOrder: i, data } });
    r.industries++;
  }
  for (const [i, p] of projects.entries()) {
    if (await prisma.project.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue;
    const { slug, title, isDemo, featured, ...data } = p;
    await prisma.project.create({ data: { slug, title, isDemo, featured, status: "PUBLISHED", sortOrder: i, data } });
    r.projects++;
  }
  for (const p of posts) {
    if (await prisma.blogPost.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue;
    const catSlug = p.category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const category = await prisma.blogCategory.upsert({ where: { slug: catSlug }, create: { slug: catSlug, name: p.category }, update: {} });
    await prisma.blogPost.create({
      data: { slug: p.slug, title: p.title, status: "PUBLISHED", publishAt: new Date(`${p.date}T00:00:00Z`), excerpt: p.excerpt, body: p.body.join("\n\n"), authorName: p.author, tags: p.tags, categoryId: category.id },
    });
    r.posts++;
  }
  return r;
}
