"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Project } from "@/content/misc";

type Opt = { slug: string; title: string };

export function WorkBrowser({ projects, industries, services }: { projects: Project[]; industries: Opt[]; services: Opt[] }) {
  const [q, setQ] = useState("");
  const [ind, setInd] = useState("");
  const [svc, setSvc] = useState("");
  const name = (list: Opt[], s: string) => list.find((x) => x.slug === s)?.title ?? s;

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return projects.filter((p) =>
      (!ind || p.industry === ind) &&
      (!svc || p.services.includes(svc)) &&
      (!t || [p.title, p.overview, p.problem, ...p.stack].join(" ").toLowerCase().includes(t)),
    );
  }, [projects, q, ind, svc]);

  return (
    <>
      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field" style={{ flex: "2 1 240px" }}>
          <label htmlFor="w-q">Search</label>
          <input id="w-q" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: mobile, clinic, PostgreSQL" />
        </div>
        <div className="field" style={{ flex: "1 1 200px" }}>
          <label htmlFor="w-i">Industry</label>
          <select id="w-i" className="select" value={ind} onChange={(e) => setInd(e.target.value)}>
            <option value="">All industries</option>
            {industries.map((i) => <option key={i.slug} value={i.slug}>{i.title}</option>)}
          </select>
        </div>
        <div className="field" style={{ flex: "1 1 200px" }}>
          <label htmlFor="w-s">Service</label>
          <select id="w-s" className="select" value={svc} onChange={(e) => setSvc(e.target.value)}>
            <option value="">All services</option>
            {services.map((i) => <option key={i.slug} value={i.slug}>{i.title}</option>)}
          </select>
        </div>
      </form>
      <p className="hint" aria-live="polite" style={{ marginBottom: 16 }}>{shown.length} of {projects.length} projects shown</p>
      {shown.length === 0 ? (
        <div className="notice">No projects match these filters. <button type="button" className="link" style={{ background: "none", border: 0, cursor: "pointer", font: "inherit" }} onClick={() => { setQ(""); setInd(""); setSvc(""); }}>Clear filters</button></div>
      ) : (
        <ul className="plist">
          {shown.map((p) => (
            <li key={p.slug} className="pitem">
              <div>
                {p.isDemo && <span className="demo-tag">Demonstration project</span>}
                <h2 className="row-title" style={{ marginTop: 16 }}><Link href={`/work/${p.slug}`} style={{ textDecoration: "none" }}>{p.title}</Link></h2>
                <p className="hint" style={{ marginTop: 8 }}>{name(industries, p.industry)} · {p.services.map((s) => name(services, s)).join(", ")}</p>
              </div>
              <div>
                <p className="muted" style={{ margin: 0 }}>{p.overview} {p.problem}</p>
                <ul className="tags" style={{ marginTop: 16 }}>{p.stack.map((t) => <li key={t}>{t}</li>)}</ul>
                <p style={{ marginTop: 20 }}><Link className="link" href={`/work/${p.slug}`}>View project</Link></p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
