"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
type NavItem = { slug: string; title: string };

type Menu = "services" | "industries" | null;

const links = [
  { href: "/work", label: "Our work" },
  { href: "/about", label: "About" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
];

export function HeaderView({ services, industries, path: rawPath }: { services: NavItem[]; industries: NavItem[]; path: string | null }) {
  // null while the page shell is prerendered: nothing is marked active until the real path is known.
  const path = rawPath ?? "";
  const [open, setOpen] = useState<Menu>(null);
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // close menus when the route changes
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(null);
    setDrawer(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDrawer(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  const dropdown = (key: "services" | "industries", label: string, items: { slug: string; title: string; navTitle?: string }[]) => (
    <div className="dd">
      <button
        type="button"
        aria-expanded={open === key}
        aria-controls={`dd-${key}`}
        className={isActive("/" + key) ? "active" : undefined}
        onClick={() => setOpen(open === key ? null : key)}
      >
        {label}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </button>
      {open === key && (
        <div className={`dd-panel${items.length > 6 ? " wide" : ""}`} id={`dd-${key}`}>
          {items.map((i) => (
            <Link key={i.slug} href={`/${key}/${i.slug}`}>{i.navTitle ?? i.title}</Link>
          ))}
          <Link className="dd-all" href={`/${key}`}>All {label.toLowerCase()}</Link>
        </div>
      )}
    </div>
  );

  return (
    <header className={`hdr${scrolled ? " scrolled" : ""}`}>
      <div className="wrap hdr-in">
        <Link href="/" className="hdr-logo" aria-label="Qubexion Tech, home">
          <Logo />
        </Link>
        <nav className="hdr-nav" aria-label="Main" ref={navRef}>
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>Home</Link>
          {dropdown("services", "Services", services)}
          {dropdown("industries", "Industries", industries)}
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>{l.label}</Link>
          ))}
          <Link href="/contact#book" className="btn hdr-cta">Book a call</Link>
        </nav>
        <button type="button" className="burger" aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(!drawer)}>
          {drawer ? "Close" : "Menu"}
        </button>
      </div>
      {drawer && (
        <nav className="drawer" id="drawer" aria-label="Mobile">
          <Link href="/">Home</Link>
          <details>
            <summary>Services</summary>
            {services.map((s) => <Link key={s.slug} href={`/services/${s.slug}`}>{s.title}</Link>)}
            <Link href="/services">All services</Link>
          </details>
          <details>
            <summary>Industries</summary>
            {industries.map((s) => <Link key={s.slug} href={`/industries/${s.slug}`}>{s.title}</Link>)}
            <Link href="/industries">All industries</Link>
          </details>
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href="/process">Process</Link>
          <Link href="/technology">Technology</Link>
          <p style={{ marginTop: 24 }}><Link href="/contact#book" className="btn" style={{ border: 0, color: "var(--on-dark)" }}>Book a call</Link></p>
        </nav>
      )}
    </header>
  );
}

// Reads the current path. Rendered inside <Suspense> (see SiteNav) so cached pages can be
// regenerated after an admin edit; the fallback is the same header without an active item.
export function Header(props: { services: NavItem[]; industries: NavItem[] }) {
  return <HeaderView {...props} path={usePathname()} />;
}
