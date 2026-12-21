"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { posts as P } from "@/content/misc";

type Post = (typeof P)[number];

export function InsightsBrowser({ posts }: { posts: Post[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tag, setTag] = useState("");
  const cats = [...new Set(posts.map((p) => p.category))];
  const tags = [...new Set(posts.flatMap((p) => p.tags))];
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return posts.filter((p) => (!cat || p.category === cat) && (!tag || p.tags.includes(tag)) && (!t || (p.title + " " + p.excerpt + " " + p.body.join(" ")).toLowerCase().includes(t)));
  }, [posts, q, cat, tag]);

  return (
    <>
      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field" style={{ flex: "2 1 240px" }}>
          <label htmlFor="i-q">Search articles</label>
          <input id="i-q" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="field" style={{ flex: "1 1 180px" }}>
          <label htmlFor="i-c">Category</label>
          <select id="i-c" className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="field" style={{ flex: "1 1 180px" }}>
          <label htmlFor="i-t">Tag</label>
          <select id="i-t" className="select" value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="">All tags</option>{tags.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </form>
      <p className="hint" aria-live="polite" style={{ marginBottom: 16 }}>{shown.length} article{shown.length === 1 ? "" : "s"}</p>
      {shown.length === 0 ? <div className="notice">No articles match. Try another word or clear the filters.</div> : (
        <ol className="rows">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/insights/${p.slug}`} className="row rowpost">
                <span className="hint">{p.category} · {p.minutes} min read</span>
                <span className="row-title">{p.title}</span>
                <span className="muted">{p.excerpt}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
