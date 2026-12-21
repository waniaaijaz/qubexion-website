import { Suspense } from "react";
import type { Metadata } from "next";
import { lowerTitle } from "@/lib/text";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, ExampleForm, PageHero } from "@/components/site/Bits";
import { findBySlug, getIndustries, getProjects, getServices } from "@/lib/content/repo";

export async function generateStaticParams() {
  const list = await getIndustries();
  return list.length ? list.map((s) => ({ slug: s.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = findBySlug(await getIndustries(), (await params).slug);
  if (!s) return {};
  return { title: s.seoTitle || `Software for ${lowerTitle(s.title)}`, description: s.seoDescription || s.short, alternates: { canonical: `/industries/${s.slug}` } };
}

async function IndustryPageBody({ params }: { params: Promise<{ slug: string }> }) {
  const [industries, services, projects] = await Promise.all([getIndustries(), getServices(), getProjects()]);
  const s = findBySlug(industries, (await params).slug);
  if (!s) notFound();
  const svc = s.services.map((x) => findBySlug(services, x)).filter((x) => !!x);
  const cases = projects.filter((p) => p.industry === s.slug);

  return (
    <>
      <PageHero crumbs={[{ href: "/industries", label: "Industries" }, { label: s.title }]} title={`Software for ${lowerTitle(s.title)}`} lede={s.overview} />

      <section className="wrap section rule">
        <div className="split">
          <h2 className="h2">Common challenges</h2>
          <ul className="plain">{s.challenges.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </section>

      <section className="dark">
        <div className="wrap section split">
          <div>
            <h2 className="h2">What we can build</h2>
            <div style={{ marginTop: 32 }}>
              {s.solutions.map((x) => <div key={x.title} className="cell" style={{ borderColor: "rgba(242,244,246,.2)" }}><span className="h3">{x.title}</span><p>{x.text}</p></div>)}
            </div>
          </div>
          <div>
            <ExampleForm title={s.screen.title} fields={s.screen.fields} />
            <p className="muted" style={{ marginTop: 12, fontSize: 14 }}>Wireframe of a typical screen. Every system is designed around the client&apos;s own process.</p>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="split">
          <div>
            <h2 className="h2">Technology considerations</h2>
            <ul className="plain" style={{ marginTop: 32 }}>{s.considerations.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          <div>
            <p className="label">Relevant services</p>
            <ul className="plain" style={{ marginTop: 12 }}>
              {svc.map((r) => <li key={r.slug}><Link href={`/services/${r.slug}`} className="link">{r.title}</Link></li>)}
            </ul>
            <p className="label" style={{ marginTop: 40 }}>Related work</p>
            {cases.length ? (
              <ul className="plain" style={{ marginTop: 12 }}>
                {cases.map((p) => <li key={p.slug}><Link className="link" href={`/work/${p.slug}`}>{p.title}</Link> <span className="demo-tag" style={{ marginLeft: 8 }}>Demonstration</span></li>)}
              </ul>
            ) : (
              <p className="muted" style={{ marginTop: 12 }}>Case studies for this industry will be published once clients approve them.</p>
            )}
          </div>
        </div>
      </section>

      <Cta title={`Working in ${lowerTitle(s.title)}?`} text="Tell us how your operation runs today and where it slows down. We will tell you honestly whether software will help." source={s.slug} />
    </>
  );
}

// params are read inside <Suspense> so the page can be regenerated after a CMS edit
// (and new slugs added in /admin get an instant shell, then the full page).
export default function IndustryPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<section className="wrap phero" aria-busy="true"><p className="muted">Loading...</p></section>}>
      <IndustryPageBody {...props} />
    </Suspense>
  );
}
