"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export type NavGroup = { title?: string; items: { href: string; label: string; badge?: number }[] };

export function NavLinks({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/"));
  return (
    <>
      <button type="button" className="adm-menu btn btn-line adm-sm" aria-expanded={open} aria-controls="adm-nav" onClick={() => setOpen(!open)}>Menu</button>
      <nav id="adm-nav" className={`adm-nav ${open ? "open" : ""}`} aria-label="Admin sections">
        {groups.filter((g) => g.items.length).map((g, i) => (
          <div key={i}>
            {g.title && <p className="adm-nav-h">{g.title}</p>}
            <ul>
              {g.items.map((it) => (
                <li key={it.href}>
                  <Link href={it.href} aria-current={active(it.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                    {it.label}{it.badge ? <span className="adm-badge" aria-label={`${it.badge} new`}>{it.badge}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
