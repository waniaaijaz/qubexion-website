import type { Metadata } from "next";
import { lowerTitle } from "@/lib/text";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, ExampleTable, Faq, PageHero } from "@/components/site/Bits";
import { getService, services } from "@/content/services";
import { projects } from "@/content/misc";
import { site } from "@/config/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return { title: s.title, description: s.short, alternates: { canonical: `/services/${s.slug}` }, openGraph: { title: s.title, description: s.short } };
}

const approach = [
  { t: "Understand", d: "Interviews and a process map with the people involved." },
  { t: "Design", d: "Screens and data model agreed before code." },
  { t: "Build", d: "Two-week sprints with a working demo each time." },
  { t: "Run", d: "Launch, training and support afterwards." },
];

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const related = s.related.map(getService).filter((x) => !!x);
  const examples = projects.filter((p) => p.services.includes(s.slug));
  const ld = { "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.short, provider: { "@id": `${site.url}/#org` }, areaServed: "Worldwide", url: `${site.url}/services/${s.slug}` };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero crumbs={[{ href: "/services", label: "Services" }, { label: s.title }]} title={s.headline} lede={s.intro}>
        <p style={{ marginTop: 32 }}><Link href={`/contact?service=${s.slug}`} className="btn">Discuss your project</Link></p>
      </PageHero>

      <section className="wrap section rule">
        <div className="split">
          <h2 className="h2">Problems this solves</h2>
          <ul className="plain">{s.problems.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </section>

      <section className="dark">
        <div className="wrap section">
          <div className="sechead"><h2 className="h2">What we build</h2><p className="lede">{s.short}</p></div>
          <div className="grid2">
            {s.solutions.map((x) => <div key={x.title} className="cell" style={{ borderColor: "rgba(242,244,246,.2)" }}><span className="h3">{x.title}</span><p>{x.text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="split">
          <div>
            <h2 className="h2">What you receive</h2>
            <ul className="plain" style={{ marginTop: 32 }}>{s.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
          <div>
            <ExampleTable title={s.example.title.replace(/^Example: /, "")} columns={["Part", "What it shows"]} rows={s.example.rows} />
            <p className="hint" style={{ marginTop: 12 }}>A simplified example of the kind of screen this service produces. Not a client system.</p>
          </div>
        </div>
      </section>

      <section className="wrap section rule">
        <div className="sechead"><h2 className="h2">How we approach it</h2><p className="lede">The same four steps on every project, sized to the work.</p></div>
        <ol className="rows">
          {approach.map((a, i) => (
            <li key={a.t} className="row row3">
              <span className="row-n">{String(i + 1).padStart(2, "0")}</span><span className="row-title">{a.t}</span><span className="muted">{a.d}</span>
            </li>
          ))}
        </ol>
        <p style={{ marginTop: 24 }}><Link href="/process" className="link">Our full process</Link></p>
      </section>

      <section className="wrap section rule">
        <div className="split">
          <h2 className="h2">Technologies we use</h2>
          <div>
            <ul className="tags">{s.technologies.map((t) => <li key={t}>{t}</li>)}</ul>
            {examples.length > 0 && (
              <div style={{ marginTop: 48 }}>
                <p className="label">Related work</p>
                <ul className="plain" style={{ marginTop: 12 }}>
                  {examples.map((p) => <li key={p.slug}><Link className="link" href={`/work/${p.slug}`}>{p.title}</Link> <span className="demo-tag" style={{ marginLeft: 8 }}>Demonstration</span></li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <Faq items={s.faqs} title={`Questions about ${lowerTitle(s.title)}`} />

      <section className="wrap section-tight rule">
        <p className="label">Related services</p>
        <ul className="plain" style={{ marginTop: 12 }}>
          {related.map((r) => <li key={r.slug}><Link href={`/services/${r.slug}`} className="link">{r.title}</Link> <span className="muted">{r.short}</span></li>)}
        </ul>
      </section>

      <Cta title={`Planning ${lowerTitle(s.title)}?`} source={s.slug} />
    </>
  );
}
