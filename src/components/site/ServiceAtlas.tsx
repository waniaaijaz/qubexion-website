"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Figure } from "./Figure";

export type AtlasItem = { slug: string; title: string; fig: Parameters<typeof Figure>[0]["name"] };

// Services: big names; the drawing swaps to the service in view or under the pointer.
export function ServiceAtlas({ items }: { items: AtlasItem[] }) {
  const [on, setOn] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -50% 0px" });
    if (matchMedia("(max-width: 900px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) refs.current.forEach((r) => r && io.observe(r));
    // When the section is pinned (desktop), the scroll progress picks the service instead
    const onPick = (e: Event) => setOn((e as CustomEvent<number>).detail);
    window.addEventListener("atlas:pick", onPick);
    return () => { io.disconnect(); window.removeEventListener("atlas:pick", onPick); };
  }, []);
  const cur = items[on];
  return (
    <div className="atlas" data-atlas>
      <ol className="atlas-list">
        {items.map((s, i) => (
          <li key={s.slug} data-i={i} ref={(el) => { refs.current[i] = el; }} className={i === on ? "on" : ""} onMouseEnter={() => setOn(i)}>
            <h3><Link href={`/services/${s.slug}`}>{s.title}</Link></h3>
          </li>
        ))}
      </ol>
      <div className="atlas-stage" aria-hidden="true">
        <div className="atlas-sticky">
          <Figure key={cur.slug} name={cur.fig} label={`Line drawing for ${cur.title}`} intensity={0.7} />
        </div>
      </div>
    </div>
  );
}
