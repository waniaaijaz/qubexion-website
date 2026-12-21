import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, ExampleTable, PageHero } from "@/components/site/Bits";
import { findBySlug, getIndustries, getProjects, getServices } from "@/lib/content/repo";

export async function generateStaticParams() {
  const list = await getProjects();
  return list.length ? list.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = findBySlug(await getProjects(), (await params).slug);
  if (!p) return {};
  return { title: p.seoTitle || p.title, description: p.seoDescription || p.overview, alternates: { canonical: `/work/${p.slug}` } };
}

async function ProjectPageBody({ params }: { params: Promise<{ slug: string }> }) {
  const [projects, industries, services] = await Promise.all([getProjects(), getIndustries(), getServices()]);
  const p = findBySlug(projects, (await params).slug);
  if (!p) notFound();
  const ind = findBySlug(industries, p.industry);
  const svc = p.services.map((x) => findBySlug(services, x)).filter((x) => !!x);

  return (
    <>
      <PageHero crumbs={[{ href: "/work", label: "Our work" }, { label: p.title }]} title={p.title} lede={p.overview}>
        {p.isDemo && <p className="notice" style={{ marginTop: 32, maxWidth: "68ch" }}><b>Demonstration project.</b> This is not client work. It shows how we would approach this kind of system. No client names or results are claimed.</p>}
      </PageHero>

      <section className="wrap section rule">
        <div className="split">
          <dl className="plain" style={{ margin: 0 }}>
            <div className="cell" style={{ paddingTop: 0, borderTop: 0 }}><dt className="label">Industry</dt><dd style={{ margin: "6px 0 0" }}>{ind ? <Link className="link" href={`/industries/${ind.slug}`}>{ind.title}</Link> : p.industry}</dd></div>
            <div className="cell"><dt className="label">Services</dt><dd style={{ margin: "6px 0 0" }}>{svc.map((s, i) => <span key={s.slug}>{i > 0 && ", "}<Link className="link" href={`/services/${s.slug}`}>{s.title}</Link></span>)}</dd></div>
            {p.clientName && <div className="cell"><dt className="label">Client</dt><dd style={{ margin: "6px 0 0" }}>{p.clientName}</dd></div>}
            <div className="cell"><dt className="label">Technology</dt><dd style={{ margin: "6px 0 0" }}>{p.stack.join(", ")}</dd></div>
          </dl>
          <div className="prose">
            <h2 className="h3">The problem</h2><p className="muted" style={{ marginTop: 8 }}>{p.problem}</p>
            <h2 className="h3" style={{ marginTop: 32 }}>The solution</h2><p className="muted" style={{ marginTop: 8 }}>{p.solution}</p>
            <h2 className="h3" style={{ marginTop: 32 }}>Challenge</h2><p className="muted" style={{ marginTop: 8 }}>{p.challenges}</p>
            <h2 className="h3" style={{ marginTop: 32 }}>Outcome</h2><p className="muted" style={{ marginTop: 8 }}>{p.outcome}</p>
          </div>
        </div>
      </section>

      <section className="dark">
        <div className="wrap section split">
          <div>
            <h2 className="h2">Architecture</h2>
            <ul className="plain" style={{ marginTop: 32 }}>{p.architecture.map((a) => <li key={a} style={{ borderColor: "rgba(242,244,246,.2)" }}>{a}</li>)}</ul>
          </div>
          <div>
            <ExampleTable title={p.screen.title} columns={p.screen.columns} rows={p.screen.rows} tag="Sample data" />
          </div>
        </div>
      </section>

      {p.images.length > 0 && (
        <section className="wrap section rule" aria-labelledby="shots">
          <h2 className="h2" id="shots">Screens</h2>
          <div className="shots">
            {p.images.map((im) => (
              <figure key={im.src}>
                {/* eslint-disable-next-line @next/next/no-img-element -- served from object storage through /media */}
                <img src={im.src} alt={im.alt} loading="lazy" decoding="async" />
                {im.caption && <figcaption className="hint">{im.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      <Cta title="Need something like this?" source={p.slug} />
    </>
  );
}

// params are read inside <Suspense> so the page can be regenerated after a CMS edit
// (and new slugs added in /admin get an instant shell, then the full page).
export default function ProjectPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<section className="wrap phero" aria-busy="true"><p className="muted">Loading...</p></section>}>
      <ProjectPageBody {...props} />
    </Suspense>
  );
}
