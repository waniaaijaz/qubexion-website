"use client";

import Link from "next/link";
import { useState } from "react";

type Item = { slug: string; title: string; short: string; fields: string[] };

// Expanding panels: hover, focus or click opens one industry and shows a wireframe of a typical screen.
export function IndustryAccordion({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="acc">
      {items.map((it, i) => (
        <div key={it.slug} className="acc-item" data-open={open === i} onMouseEnter={() => setOpen(i)}>
          <button type="button" className="acc-btn" aria-expanded={open === i} aria-controls={`acc-${it.slug}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>
            <span className="v">{it.title}</span>
          </button>
          <div className="open" id={`acc-${it.slug}`} hidden={open !== i}>
            <h3>{it.title}</h3>
            <p>{it.short}</p>
            <p style={{ marginTop: 16 }}><Link href={`/industries/${it.slug}`} className="link" style={{ color: "var(--on-dark)" }}>Explore {it.title.toLowerCase()}</Link></p>
            <div className="wire" aria-hidden="true">
              {it.fields.slice(0, 4).map((f) => <div key={f}>{f}<i /></div>)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
