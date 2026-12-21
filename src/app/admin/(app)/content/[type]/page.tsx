import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { CONTENT, isContentType, type ContentType } from "@/lib/content/fields";
import { ImportButton } from "@/components/admin/ImportButton";

type Row = { id: string; title: string; sub?: string; status: string; updatedAt: Date; href?: string };

async function rows(type: ContentType, q: string): Promise<Row[]> {
  const t = q ? { contains: q, mode: "insensitive" as const } : undefined;
  switch (type) {
    case "services": return (await db().service.findMany({ where: t && { title: t }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] })).map((r) => ({ ...r, sub: `/services/${r.slug}`, href: `/services/${r.slug}` }));
    case "industries": return (await db().industry.findMany({ where: t && { title: t }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] })).map((r) => ({ ...r, sub: `/industries/${r.slug}`, href: `/industries/${r.slug}` }));
    case "projects": return (await db().project.findMany({ where: t && { title: t }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] })).map((r) => ({ ...r, sub: r.isDemo ? "Demonstration" : r.clientName ?? "Client project", href: `/work/${r.slug}` }));
    case "posts": return (await db().blogPost.findMany({ where: t && { title: t }, orderBy: [{ publishAt: { sort: "desc", nulls: "first" } }], include: { category: true } })).map((r) => ({
      ...r, sub: `${r.category?.name ?? "General"} · ${r.publishAt ? (r.publishAt > new Date() ? `scheduled ${r.publishAt.toISOString().slice(0, 16).replace("T", " ")} UTC` : r.publishAt.toISOString().slice(0, 10)) : "no date"}`, href: `/insights/${r.slug}`,
    }));
    case "faqs": return (await db().faq.findMany({ where: t && { question: t }, orderBy: [{ scope: "asc" }, { sortOrder: "asc" }] })).map((r) => ({ id: r.id, title: r.question, sub: r.scope === "contact" ? "Contact page" : `Service: ${r.scope.slice(8)}`, status: r.status, updatedAt: r.updatedAt }));
    case "testimonials": return (await db().testimonial.findMany({ where: t && { name: t }, orderBy: { sortOrder: "asc" } })).map((r) => ({ id: r.id, title: r.name, sub: `${r.verified ? "Verified" : "Not verified, never shown"}${r.company ? ` · ${r.company}` : ""}`, status: r.status, updatedAt: r.updatedAt }));
  }
}

const usesBuiltIn: Partial<Record<ContentType, () => Promise<number>>> = {
  services: () => db().service.count(), industries: () => db().industry.count(), projects: () => db().project.count(), posts: () => db().blogPost.count(),
};

async function List({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("content.edit");
  const { type } = await params;
  if (!isContentType(type)) notFound();
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const cfg = CONTENT[type];
  const [list, builtIn] = await Promise.all([rows(type, q), usesBuiltIn[type] ? usesBuiltIn[type]!().then((n) => n === 0) : false]);
  return (
    <>
      <div className="adm-titlebar">
        <h1 className="adm-h1">{cfg.label}</h1>
        <Link className="btn adm-sm" href={`/admin/content/${type}/new`}>Add {cfg.singular}</Link>
      </div>
      {builtIn && !q && (
        <div className="notice" style={{ marginTop: 16 }}>
          <p style={{ margin: 0 }}>The website is showing its built-in {cfg.label.toLowerCase()}. Import them first to keep them. Once this list has anything in it, the website shows only what is here.</p>
          <div style={{ marginTop: 12 }}><ImportButton /></div>
        </div>
      )}
      <form className="adm-filter" role="search">
        <div className="field"><label htmlFor="q">Search</label><input id="q" name="q" className="input" defaultValue={q} /></div>
        <button className="btn" type="submit">Search</button>
      </form>
      {list.length === 0 ? <p className="muted">{q ? "Nothing matches." : `No ${cfg.label.toLowerCase()} yet.`}</p> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr><th scope="col">Title</th><th scope="col">Details</th><th scope="col">Status</th><th scope="col">Updated</th></tr></thead>
            <tbody>{list.map((r) => (
              <tr key={r.id}>
                <td><Link className="link" href={`/admin/content/${type}/${r.id}`}>{r.title}</Link></td>
                <td className="hint">{r.sub}</td>
                <td><span className={`adm-pill c-${r.status}`}>{r.status === "PUBLISHED" ? "Published" : r.status === "DRAFT" ? "Draft" : "Archived"}</span></td>
                <td>{r.updatedAt.toISOString().slice(0, 10)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function ContentList(props: { params: Promise<{ type: string }>; searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<p className="muted">Loading...</p>}><List {...props} /></Suspense>;
}
