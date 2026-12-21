import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, Crumbs } from "@/components/site/Bits";
import Markdown from "react-markdown";
import { findBySlug, getPosts } from "@/lib/content/repo";
import { site } from "@/config/site";

export async function generateStaticParams() {
  const list = await getPosts();
  return list.length ? list.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = findBySlug(await getPosts(), (await params).slug);
  if (!p) return {};
  return { title: p.seoTitle || p.title, description: p.seoDescription || p.excerpt, alternates: { canonical: `/insights/${p.slug}` }, openGraph: { type: "article", title: p.title, description: p.excerpt, publishedTime: p.date } };
}

async function PostPageBody({ params }: { params: Promise<{ slug: string }> }) {
  const posts = await getPosts();
  const p = findBySlug(posts, (await params).slug);
  if (!p) notFound();
  const url = `${site.url}/insights/${p.slug}`;
  const related = posts.filter((x) => x.slug !== p.slug && (x.category === p.category || x.tags.some((t) => p.tags.includes(t)))).slice(0, 3);
  const others = related.length ? related : posts.filter((x) => x.slug !== p.slug).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.excerpt, datePublished: p.date, author: { "@type": "Organization", name: site.name }, publisher: { "@id": `${site.url}/#org` }, mainEntityOfPage: url };
  const date = new Date(p.date + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="wrap phero">
        <Crumbs items={[{ href: "/insights", label: "Insights" }, { label: p.title }]} />
        <h1 className="h1" style={{ marginTop: 24, maxWidth: "20ch" }}>{p.title}</h1>
        <p className="hint" style={{ marginTop: 20 }}>{p.author} · <time dateTime={p.date}>{date}</time> · {p.minutes} min read · {p.category}</p>
        {p.cover && (
          // eslint-disable-next-line @next/next/no-img-element -- served from object storage through /media
          <img src={p.cover.src} alt={p.cover.alt} style={{ marginTop: 40, width: "100%", height: "auto", borderRadius: "var(--r-sm)" }} />
        )}
        <div className="prose" style={{ marginTop: 48, fontSize: 19 }}>
          {/* Markdown is rendered without raw HTML, so article text cannot inject scripts. */}
          <Markdown skipHtml allowedElements={["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "blockquote", "code", "pre"]} components={{ a: ({ href, children }) => <a className="link" href={href} rel={href?.startsWith("/") ? undefined : "noopener noreferrer"}>{children}</a> }}>{p.body}</Markdown>
        </div>
        <div style={{ marginTop: 48, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <span className="label">Share</span>
          <a className="link" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="link" href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}`} target="_blank" rel="noopener noreferrer">X</a>
          <a className="link" href={`https://wa.me/?text=${encodeURIComponent(p.title + " " + url)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
        <ul className="tags" style={{ marginTop: 24 }}>{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      </article>
      {others.length > 0 && (
        <section className="wrap section-tight rule">
          <p className="label">Related articles</p>
          <ul className="plain" style={{ marginTop: 12 }}>{others.map((o) => <li key={o.slug}><Link href={`/insights/${o.slug}`} className="link">{o.title}</Link></li>)}</ul>
        </section>
      )}
      <Cta source={`insight:${p.slug}`} />
    </>
  );
}

// params are read inside <Suspense> so the page can be regenerated after a CMS edit
// (and new slugs added in /admin get an instant shell, then the full page).
export default function PostPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<section className="wrap phero" aria-busy="true"><p className="muted">Loading...</p></section>}>
      <PostPageBody {...props} />
    </Suspense>
  );
}
