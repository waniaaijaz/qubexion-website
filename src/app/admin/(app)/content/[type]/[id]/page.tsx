import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { CONTENT, isContentType, type ContentType, type Option, type OptionSource } from "@/lib/content/fields";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { Confirm } from "@/components/admin/Confirm";
import { deleteContent, saveContent } from "@/app/admin/content-actions";
import { services as builtInServices } from "@/content/services";
import { industries as builtInIndustries } from "@/content/industries";
import { mediaUrl } from "@/lib/content/repo";

const EMPTY: Record<ContentType, Record<string, unknown>> = {
  services: { title: "", slug: "", status: "DRAFT", sortOrder: 0, data: { short: "", headline: "", intro: "", problems: [], solutions: [], deliverables: [], technologies: [], related: [], example: { title: "", rows: [] } } },
  industries: { title: "", slug: "", status: "DRAFT", sortOrder: 0, data: { short: "", overview: "", challenges: [], solutions: [], screen: { title: "", fields: [] }, considerations: [], services: [] } },
  projects: { title: "", slug: "", status: "DRAFT", sortOrder: 0, isDemo: true, featured: false, clientName: "", images: [], data: { industry: "", services: [], overview: "", problem: "", solution: "", architecture: [], stack: [], challenges: "", outcome: "", screen: { title: "", columns: [], rows: [] } } },
  posts: { title: "", slug: "", status: "DRAFT", publishAt: "", excerpt: "", body: "", authorName: "Qubexion team", category: "", tags: [], coverId: "" },
  faqs: { question: "", answer: "", scope: "contact", status: "PUBLISHED", sortOrder: 0 },
  testimonials: { quote: "", name: "", role: "", company: "", verified: false, status: "DRAFT", sortOrder: 0 },
};

async function load(type: ContentType, id: string): Promise<{ values: Record<string, unknown>; href?: string; status?: string } | null> {
  const seo = (r: { seoTitle: string | null; seoDescription: string | null }) => ({ seoTitle: r.seoTitle ?? "", seoDescription: r.seoDescription ?? "" });
  switch (type) {
    case "services": { const r = await db().service.findUnique({ where: { id } }); return r && { values: { ...r, ...seo(r) }, href: `/services/${r.slug}`, status: r.status }; }
    case "industries": { const r = await db().industry.findUnique({ where: { id } }); return r && { values: { ...r, ...seo(r) }, href: `/industries/${r.slug}`, status: r.status }; }
    case "projects": {
      const r = await db().project.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } });
      return r && { values: { ...r, ...seo(r), clientName: r.clientName ?? "", images: r.images.map((i) => i.mediaId) }, href: `/work/${r.slug}`, status: r.status };
    }
    case "posts": {
      const r = await db().blogPost.findUnique({ where: { id }, include: { category: true } });
      return r && { values: { ...r, ...seo(r), publishAt: r.publishAt?.toISOString() ?? "", category: r.category?.name ?? "", coverId: r.coverId ?? "" }, href: `/insights/${r.slug}`, status: r.status };
    }
    case "faqs": { const r = await db().faq.findUnique({ where: { id } }); return r && { values: { ...r } }; }
    case "testimonials": { const r = await db().testimonial.findUnique({ where: { id } }); return r && { values: { ...r, role: r.role ?? "", company: r.company ?? "" } }; }
  }
}

async function Editor({ params, searchParams }: { params: Promise<{ type: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const s = await requireAdmin("content.edit");
  const { type, id } = await params;
  if (!isContentType(type)) notFound();
  const isNew = id === "new";
  const saved = Boolean((await searchParams).saved);
  const row = isNew ? { values: EMPTY[type] } : await load(type, id);
  if (!row) notFound();

  const [svc, ind, cats, media] = await Promise.all([
    db().service.findMany({ select: { slug: true, title: true }, orderBy: { sortOrder: "asc" } }),
    db().industry.findMany({ select: { slug: true, title: true }, orderBy: { sortOrder: "asc" } }),
    db().blogCategory.findMany({ orderBy: { name: "asc" } }),
    db().mediaAsset.findMany({ where: { kind: "IMAGE" }, orderBy: { createdAt: "desc" }, take: 200, select: { id: true, filename: true, alt: true } }),
  ]);
  const services = svc.length ? svc : builtInServices;
  const industries = ind.length ? ind : builtInIndustries;
  const options: Record<OptionSource, Option[]> = {
    services: services.map((x) => ({ value: x.slug, label: x.title })),
    industries: industries.map((x) => ({ value: x.slug, label: x.title })),
    faqScopes: [{ value: "contact", label: "Contact page" }, ...services.map((x) => ({ value: `service:${x.slug}`, label: `Service: ${x.title}` }))],
    categories: cats.map((c) => ({ value: c.name, label: c.name })),
  };
  const cfg = CONTENT[type];
  const name = String(row.values.title ?? row.values.question ?? row.values.name ?? "");

  return (
    <>
      <p><Link className="link" href={`/admin/content/${type}`}>All {cfg.label.toLowerCase()}</Link></p>
      <div className="adm-titlebar">
        <h1 className="adm-h1">{isNew ? `New ${cfg.singular}` : name}</h1>
        {!isNew && can(s.user.role, "content.publish") && (
          <Confirm label="Delete" title={`Delete this ${cfg.singular}?`} body="It is removed for good. To hide it but keep it, set the status to Archived instead." confirm="Delete for good" action={deleteContent.bind(null, type, id)} />
        )}
      </div>
      <ContentEditor
        type={type} id={isNew ? null : id} fields={cfg.fields} initial={row.values} options={options}
        media={media.map((m) => ({ id: m.id, label: m.alt || m.filename, src: mediaUrl(m.id) }))}
        save={saveContent} saved={saved} key={String(saved)} publicHref={"href" in row && row.status === "PUBLISHED" ? row.href : null}
      />
    </>
  );
}

export default function EditPage(props: { params: Promise<{ type: string; id: string }>; searchParams: Promise<{ saved?: string }> }) {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Editor {...props} /></Suspense>;
}
