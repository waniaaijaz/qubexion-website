import Link from "next/link";
import { Intro } from "@/components/site/Intro";
import { Globe } from "@/components/site/Globe";
import { Reel } from "@/components/site/Reel";
import { IconPaths, ICON_VIEWBOX } from "@/components/site/Logo";
import { getIndustries, getTestimonials } from "@/lib/content/repo";

// Home, built as a run of animated hero sections: each one is a short centred headline and one moving thing.

const stack = ["nextjs-icon", "react", "typescript-icon", "nodejs-icon", "python", "postgresql", "flutter", "kotlin-icon", "swift", "docker-icon", "aws", "google-cloud", "microsoft-azure", "openai-icon", "claude-icon", "redis", "firebase", "figma"];
const ring1 = ["whatsapp-icon", "stripe", "google-gmail", "slack-icon"];
const ring2 = ["shopify", "paypal", "google-drive", "google-maps", "firebase", "aws"];

function Icon({ n }: { n: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/icons/${n}.svg`} alt="" width={28} height={28} loading="lazy" />;
}
function Mark() {
  return <svg viewBox={ICON_VIEWBOX} aria-hidden="true" className="mk"><IconPaths /></svg>;
}

export default async function Home() {
  const [industries, testimonials] = await Promise.all([getIndustries(), getTestimonials()]);
  return (
    <div className="v7">
      <Intro />
      <Reel />

      {/* 1. Hero: headline, floating UI cards, logo marquee */}
      <section className="s s-light s-hero" data-hero>
        <div className="float fl1" data-float><b>New order #1048</b><span>Lahore, 12 items</span></div>
        <div className="float fl2" data-float><b>Invoice read</b><span>Total Rs 184,500</span></div>
        <div className="float fl3" data-float><b>Driver 4 delivered</b><span>Signature saved</span></div>
        <div className="float fl4" data-float><b>Fees paid</b><span>Class 7B, 32 of 35</span></div>
        <div className="in">
          <h1 className="t1" data-words>Software that runs your business</h1>
          <p className="sub" data-up>Web, mobile and AI, built in Pakistan.</p>
          <div className="acts" data-up><Link href="/contact" className="b b-dark" data-magnet>Start a project</Link><Link href="/work" className="b b-ghost">See our work</Link></div>
        </div>
        <div className="mq" aria-hidden="true">
          <div className="mq-t">{[...stack, ...stack].map((n, i) => <span key={i} className="mq-i" ><Icon n={n} /></span>)}</div>
        </div>
      </section>

      {/* 2. Dashboard rise with growing chart */}
      <section className="s s-dark" data-rise>
        <div className="in">
          <h2 className="t2" data-words>Your whole business on one screen</h2>
          <p className="sub" data-up>Orders, stock, staff and money, live.</p>
        </div>
        <div className="dash" data-dash aria-label="Example dashboard, sample data">
          <div className="d-top"><i /><i /><i /><span>Operations</span><em>Sample</em></div>
          <div className="d-body">
            <aside><b className="on">Overview</b><b>Orders</b><b>Customers</b><b>Inventory</b><b>Reports</b></aside>
            <div className="d-main">
              <div className="kpis"><div><span>Open orders</span><strong data-count="38">38</strong></div><div><span>Packed today</span><strong data-count="112">112</strong></div><div><span>Running late</span><strong data-count="3">3</strong></div></div>
              <div className="chart">{[34, 52, 41, 63, 58, 77, 92].map((h, i) => <i key={i} style={{ ["--h" as string]: `${h}%` }} />)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Orbiting icons */}
      <section className="s s-light">
        <div className="in">
          <h2 className="t2" data-words>Connects to the tools you already use</h2>
          <p className="sub" data-up>Payments, WhatsApp, email, maps.</p>
        </div>
        <div className="orb" aria-hidden="true">
          <div className="ring r1">{ring1.map((n, k) => <span key={n} className="oi" style={{ ["--a" as string]: `${k * 90}deg` }}><span><Icon n={n} /></span></span>)}</div>
          <div className="ring r2">{ring2.map((n, k) => <span key={n} className="oi" style={{ ["--a" as string]: `${k * 60 + 30}deg` }}><span><Icon n={n} /></span></span>)}</div>
          <div className="core"><Mark /></div>
        </div>
      </section>

      {/* 4. Notification stack: what the software does for you */}
      <section className="s s-ink s-split">
        <div className="in left">
          <h2 className="t2" data-words>What we build</h2>
          <p className="sub" data-up>Ten services, one team.</p>
          <div className="acts" data-up><Link href="/services" className="b b-light">All services</Link></div>
        </div>
        <div className="notes" aria-label="Example notifications, sample data">
          {[
            ["custom-software-development", "nextjs-icon", "Custom software", "New order logged, stock updated"],
            ["web-development", "react", "Web development", "Enquiry received from your website"],
            ["mobile-app-development", "flutter", "Mobile apps", "Driver 4 marked delivery done"],
            ["ai-solutions", "openai-icon", "AI solutions", "Invoice read, Rs 184,500"],
            ["api-integration", "whatsapp-icon", "API integration", "Customer updated on WhatsApp"],
            ["digital-transformation", "microsoft-icon", "Digital transformation", "Branch 3 moved off paper"],
            ["business-digitalization", "google-drive", "Process digitalization", "Form approved by manager"],
            ["data-engineering", "postgresql", "Data engineering", "Daily sales report ready"],
            ["cloud-solutions", "aws", "Cloud solutions", "Nightly backup done, encrypted"],
            ["security", "github-icon", "Security engineering", "Two-factor login turned on"],
          ].map(([slug, icon, t, d], i) => (
            <Link key={slug} href={`/services/${slug}`} className={`note g${i < 5 ? 0 : 1}`} data-note><span className="ni"><Icon n={icon} /></span><span><b>{t}</b><small>{d}</small></span><em>now</em></Link>
          ))}
        </div>
      </section>

      {/* 5. Floating phone */}
      <section className="s s-light s-split">
        <div className="in left">
          <h2 className="t2" data-words>Apps your team carries</h2>
          <p className="sub" data-up>Android and iOS, built to work offline.</p>
          <div className="acts" data-up><Link href="/services/mobile-app-development" className="b b-dark">Mobile apps</Link></div>
        </div>
        <div className="phone" data-phone aria-label="Example app screen, sample data">
          <div className="ph-notch" />
          <div className="ph-h">Today&apos;s route</div>
          {["Model Town", "Gulberg", "DHA Phase 5", "Johar Town"].map((s, i) => <div key={s} className={`ph-s ${i < 2 ? "done" : ""}`}><i />{`Stop ${i + 1}, ${s}`}</div>)}
          <div className="ph-b">Mark delivered</div>
        </div>
      </section>

      {/* 6. Scrolling card columns: industries */}
      <section className="s s-dark s-cols">
        <div className="in left">
          <h2 className="t2" data-words>Built for your industry</h2>
          <p className="sub" data-up>Clinics, lenders, schools, factories and more.</p>
          <div className="acts" data-up><Link href="/industries" className="b b-light">All industries</Link></div>
        </div>
        <div className="cols" aria-label="Industries">
          {[0, 1].map((c) => (
            <div key={c} className={`col ${c ? "down" : "up"}`}>
              {[...industries, ...industries].filter((_, i) => i % 2 === c).map((ind, i) => (
                <Link key={i} href={`/industries/${ind.slug}`} className={`ic ic${i % 4}`} tabIndex={i >= industries.length / 2 ? -1 : undefined}>
                  <b>{ind.title}</b>
                  {ind.screen.fields.slice(0, 2).map((f) => <span key={f}>{f}</span>)}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 7. Globe spin */}
      <section className="s s-ink s-globe">
        <div className="in">
          <h2 className="t2" data-words>From Pakistan, for the world</h2>
          <p className="sub" data-up>We overlap your hours for calls and demos.</p>
        </div>
        <div className="globe-box"><Globe label="Globe turning, with Pakistan marked" /></div>
      </section>

      {/* Verified testimonials only, shown once the team adds approved ones in /admin */}
      {testimonials.length > 0 && (
        <section className="s s-light">
          <div className="in">
            <h2 className="t2" data-words>What clients say</h2>
            <div className="quotes">
              {testimonials.map((t) => (
                <figure key={t.name + t.quote.slice(0, 20)}>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption><b>{t.name}</b>{t.role || t.company ? <span>{[t.role, t.company].filter(Boolean).join(", ")}</span> : null}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Circle reveal CTA */}
      <section className="s s-cta" data-circle>
        <div className="cta-bg" data-circle-bg />
        <div className="in">
          <h2 className="t1" data-words>Let&apos;s build yours</h2>
          <div className="acts" data-up><Link href="/contact" className="b b-light" data-magnet>Start a project</Link><Link href="/contact#book" className="b b-ghost-l">Book a call</Link></div>
        </div>
      </section>
    </div>
  );
}
