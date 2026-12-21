import Link from "next/link";
import { Logo } from "./Logo";
import { site } from "@/config/site";
import { getIndustries, getServices, getSettings } from "@/lib/content/repo";

export async function Footer() {
  const [services, industries, s] = await Promise.all([getServices(), getIndustries(), getSettings()]);
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-top">
          <div>
            <Link href="/" aria-label="Qubexion Tech, home" style={{ display: "block", width: 160 }}><Logo /></Link>
            <p style={{ marginTop: 24, maxWidth: "36ch", color: "var(--on-dark-mute)" }}>
              Custom software, mobile apps and AI systems for growing businesses. Designed and built in Pakistan.
            </p>
            <ul style={{ marginTop: 24 }}>
              <li><a href={`mailto:${s.email}`}>{s.email}</a></li>
              {s.showPhone && s.phoneHref && <li><a href={s.phoneHref}>{s.phoneDisplay}</a></li>}
              {s.hours && <li style={{ color: "var(--on-dark-mute)" }}>{s.hours}</li>}
              {s.social.map((l) => <li key={l.href}><a href={l.href} rel="noopener noreferrer">{l.label}</a></li>)}
            </ul>
          </div>
          <div>
            <h2>Services</h2>
            <ul>{services.slice(0, 6).map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}<li><Link href="/services">All services</Link></li></ul>
          </div>
          <div>
            <h2>Industries</h2>
            <ul>{industries.slice(0, 6).map((s) => <li key={s.slug}><Link href={`/industries/${s.slug}`}>{s.title}</Link></li>)}<li><Link href="/industries">All industries</Link></li></ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/process">How we work</Link></li>
              <li><Link href="/technology">Technology</Link></li>
              <li><Link href="/work">Our work</Link></li>
              <li><Link href="/insights">Insights</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
        </div>
        <div className="ftr-bottom">
          <p style={{ margin: 0 }}>&copy; <Year /> {site.name}. Product names and logos are trademarks of their owners.</p>
          <ul style={{ display: "flex", gap: 20 }}>
            <li><Link href="/privacy">Privacy policy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/cookies">Cookies</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

// Cached at build time, refreshed whenever the site is rebuilt.
async function Year() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
