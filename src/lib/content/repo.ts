import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, dbConfigured } from "@/lib/server/db";
import { services as staticServices, type Service } from "@/content/services";
import { industries as staticIndustries, type Industry } from "@/content/industries";
import { projects as staticProjects, posts as staticPosts, type Project } from "@/content/misc";
import { site } from "@/config/site";
import type { Settings } from "./schemas";

// Public content, read through Next's cache. Admin saves call revalidateTag/updateTag with
// the same tags, so edits show on the site straight away.
//
// Until content is imported into the database (npm run content:import), or when no
// database is configured, the built-in content in src/content is used.

export type Seo = { seoTitle?: string | null; seoDescription?: string | null };
export type PublicService = Service & Seo;
export type PublicIndustry = Industry & Seo;
export type PublicProject = Project & Seo & { clientName?: string | null; images: { src: string; alt: string; caption?: string | null }[] };
export type PublicPost = {
  slug: string; title: string; excerpt: string; category: string; tags: string[]; author: string;
  date: string; minutes: number; body: string; cover?: { src: string; alt: string } | null;
} & Seo;
export type PublicFaq = { q: string; a: string };
export type PublicTestimonial = { quote: string; name: string; role: string | null; company: string | null };

export const TAGS = { services: "services", industries: "industries", projects: "projects", posts: "posts", faqs: "faqs", testimonials: "testimonials", settings: "settings" } as const;

export const mediaUrl = (id: string) => `/media/${id}`;
const minutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / 200));

async function hasRows(count: () => Promise<number>) {
  if (!dbConfigured()) return false;
  try { return (await count()) > 0; } catch (e) { console.error("[content] database read failed, using built-in content", e); return false; }
}

export async function getServices(): Promise<PublicService[]> {
  "use cache";
  cacheTag(TAGS.services, TAGS.faqs);
  if (!(await hasRows(() => db().service.count()))) return staticServices;
  const [rows, faqs] = await Promise.all([
    db().service.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
    db().faq.findMany({ where: { status: "PUBLISHED", scope: { startsWith: "service:" } }, orderBy: { sortOrder: "asc" } }),
  ]);
  return rows.map((r) => ({
    ...(r.data as Omit<Service, "slug" | "title" | "faqs">),
    slug: r.slug, title: r.title, seoTitle: r.seoTitle, seoDescription: r.seoDescription,
    faqs: faqs.filter((f) => f.scope === `service:${r.slug}`).map((f) => ({ q: f.question, a: f.answer })),
  }));
}

export async function getIndustries(): Promise<PublicIndustry[]> {
  "use cache";
  cacheTag(TAGS.industries);
  if (!(await hasRows(() => db().industry.count()))) return staticIndustries;
  const rows = await db().industry.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
  return rows.map((r) => ({ ...(r.data as Omit<Industry, "slug" | "title">), slug: r.slug, title: r.title, seoTitle: r.seoTitle, seoDescription: r.seoDescription }));
}

export async function getProjects(): Promise<PublicProject[]> {
  "use cache";
  cacheTag(TAGS.projects);
  if (!(await hasRows(() => db().project.count()))) return staticProjects.map((p) => ({ ...p, images: [] }));
  const rows = await db().project.findMany({
    where: { status: "PUBLISHED" }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { title: "asc" }],
    include: { images: { orderBy: { sortOrder: "asc" }, include: { media: { select: { id: true, alt: true } } } } },
  });
  return rows.map((r) => ({
    ...(r.data as Omit<Project, "slug" | "title" | "isDemo" | "featured">),
    slug: r.slug, title: r.title, isDemo: r.isDemo, featured: r.featured, clientName: r.clientName,
    seoTitle: r.seoTitle, seoDescription: r.seoDescription,
    images: r.images.map((i) => ({ src: mediaUrl(i.media.id), alt: i.media.alt, caption: i.caption })),
  }));
}

export async function getPosts(): Promise<PublicPost[]> {
  "use cache";
  cacheTag(TAGS.posts);
  // Scheduled posts appear within a few minutes of their publish time.
  cacheLife("minutes");
  if (!(await hasRows(() => db().blogPost.count()))) {
    return staticPosts.map((p) => ({ ...p, body: p.body.join("\n\n") }));
  }
  const rows = await db().blogPost.findMany({
    where: { status: "PUBLISHED", OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] },
    orderBy: [{ publishAt: "desc" }, { createdAt: "desc" }],
    include: { category: true, cover: { select: { id: true, alt: true } } },
  });
  return rows.map((r) => ({
    slug: r.slug, title: r.title, excerpt: r.excerpt, category: r.category?.name ?? "General", tags: r.tags, author: r.authorName,
    date: (r.publishAt ?? r.createdAt).toISOString().slice(0, 10), minutes: minutes(r.body), body: r.body,
    cover: r.cover ? { src: mediaUrl(r.cover.id), alt: r.cover.alt } : null, seoTitle: r.seoTitle, seoDescription: r.seoDescription,
  }));
}

export async function getFaqs(scope: string): Promise<PublicFaq[]> {
  "use cache";
  cacheTag(TAGS.faqs);
  if (!dbConfigured()) return [];
  try {
    const rows = await db().faq.findMany({ where: { scope, status: "PUBLISHED" }, orderBy: { sortOrder: "asc" } });
    return rows.map((f) => ({ q: f.question, a: f.answer }));
  } catch { return []; }
}

export async function getTestimonials(): Promise<PublicTestimonial[]> {
  "use cache";
  cacheTag(TAGS.testimonials);
  if (!dbConfigured()) return [];
  try {
    return await db().testimonial.findMany({ where: { status: "PUBLISHED", verified: true }, orderBy: { sortOrder: "asc" }, select: { quote: true, name: true, role: true, company: true } });
  } catch { return []; }
}

export const defaultSettings: Settings = {
  email: site.email, phoneDisplay: site.phone.display, phoneHref: site.phone.href, showPhone: true, whatsapp: site.whatsapp,
  location: site.location, hours: site.hours, foundedYear: site.founded.year, showFounded: !site.founded.confirm,
  bookingUrl: site.bookingUrl, legalName: site.legalName, postalAddress: "", social: site.social,
};

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(TAGS.settings);
  if (!dbConfigured()) return defaultSettings;
  try {
    const row = await db().siteSetting.findUnique({ where: { key: "company" } });
    return row ? { ...defaultSettings, ...(row.value as Partial<Settings>) } : defaultSettings;
  } catch { return defaultSettings; }
}

export const findBySlug = <T extends { slug: string }>(list: T[], slug: string) => list.find((x) => x.slug === slug);
