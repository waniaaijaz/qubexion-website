import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import { getSettings } from "@/lib/content/repo";

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  const all = [{ href: "/", label: "Home" }, ...items];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: site.url + c.href } : {}) })),
  };
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {all.map((c, i) => (
          <li key={i}>{c.href && i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </nav>
  );
}

export function PageHero({ crumbs, title, lede, children }: { crumbs: { href?: string; label: string }[]; title: string; lede?: string; children?: ReactNode }) {
  return (
    <section className="wrap phero">
      <Crumbs items={crumbs} />
      <h1 className="h1">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </section>
  );
}

export function Faq({ items, title = "Questions we are often asked" }: { items: { q: string; a: string }[]; title?: string }) {
  return (
    <section className="wrap section rule" aria-labelledby="faq-h">
      <div className="split">
        <h2 className="h2" id="faq-h">{title}</h2>
        <div className="faq">
          {items.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function Cta({ title = "Let's build yours", text = "One call with an engineer. You leave with a plan and a cost range.", source }: { title?: string; text?: string; source?: string }) {
  const q = source ? `?from=${encodeURIComponent(source)}` : "";
  const { email } = await getSettings();
  return (
    <section className="teal">
      <div className="wrap section-tight cta">
        <div>
          <h2 className="h2">{title}</h2>
          <p className="lede" style={{ marginTop: 20 }}>{text}</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link href={`/contact${q}`} className="btn btn-light">Start a project</Link>
          <a href={`mailto:${email}`} className="btn btn-line" style={{ color: "var(--on-dark)", borderColor: "var(--on-dark)" }}>{email}</a>
        </div>
      </div>
    </section>
  );
}

export function ExampleTable({ title, columns, rows, tag = "Example interface" }: { title: string; columns: string[]; rows: string[][]; tag?: string }) {
  return (
    <figure className="ui" style={{ margin: 0 }}>
      <div className="ui-bar"><b>{title}</b><span className="ui-tag">{tag}</span></div>
      <table>
        <thead><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}

export function ExampleForm({ title, fields }: { title: string; fields: string[] }) {
  return (
    <figure className="ui" style={{ margin: 0 }} aria-label={title}>
      <div className="ui-bar"><b>{title.replace(/^Example interface: /, "")}</b><span className="ui-tag">Wireframe</span></div>
      {fields.map((f) => <div className="ui-field" key={f}><span>{f}</span><i aria-hidden="true" /></div>)}
    </figure>
  );
}

export function Rows({ items, base }: { items: { slug: string; title: string; short: string }[]; base: string }) {
  return (
    <ol className="rows">
      {items.map((s, i) => (
        <li key={s.slug}>
          <Link href={`${base}/${s.slug}`} className="row">
            <span className="row-n">{String(i + 1).padStart(2, "0")}</span>
            <span className="row-title">{s.title}</span>
            <span className="muted">{s.short}</span>
            <span className="row-go" aria-hidden="true">&rarr;</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
