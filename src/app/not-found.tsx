import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";

export default function NotFound() {
  return (
    <>
    <SiteNav />
    <main id="main">
    <section className="wrap section">
      <p className="label">Error 404</p>
      <h1 className="h1" style={{ marginTop: 16 }}>This page does not exist</h1>
      <p className="lede" style={{ marginTop: 24 }}>The link may be old or mistyped. These pages might help.</p>
      <ul className="plain" style={{ marginTop: 32, maxWidth: 480 }}>
        <li><Link className="link" href="/">Home</Link></li>
        <li><Link className="link" href="/services">Services</Link></li>
        <li><Link className="link" href="/contact">Contact</Link></li>
      </ul>
    </section>
    </main>
    <Footer />
    </>
  );
}
