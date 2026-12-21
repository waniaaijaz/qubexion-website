import type { Metadata } from "next";
import Link from "next/link";
import { Cta, PageHero } from "@/components/site/Bits";
import { getSettings } from "@/lib/content/repo";

export const metadata: Metadata = { title: "About", description: "Qubexion Tech is a software studio in Pakistan that builds systems around how businesses actually work.", alternates: { canonical: "/about" } };

const values = [
  { t: "Understand before building", d: "We do not write code until we can explain your process back to you." },
  { t: "Say what we know", d: "If we have not done something before, we say so. If a project will not help, we say that too." },
  { t: "Show the work", d: "Working software every two weeks, on a link your team can open." },
  { t: "Leave you in control", d: "Your code, your data, your accounts, documented and handed over." },
];

export default async function AboutPage() {
  const site = await getSettings();
  return (
    <>
      <PageHero crumbs={[{ label: "About" }]} title="A software studio that starts with how you work" lede="Qubexion Tech builds custom software, apps and AI systems for businesses in Pakistan and abroad. We are a small team of engineers, designers and analysts who stay with a project from the first conversation to support after launch." />

      <section className="wrap section rule">
        <div className="grid2">
          <div className="cell"><h2 className="h3">Mission</h2><p>To give growing businesses software that fits the way their people work, so they can spend their time on customers instead of paperwork.</p></div>
          <div className="cell"><h2 className="h3">Vision</h2><p>A Pakistani engineering studio trusted for honest advice and systems that are still in use years after launch.</p></div>
        </div>
      </section>

      <section className="dark">
        <div className="wrap section split">
          <h2 className="h2">What we hold ourselves to</h2>
          <div>{values.map((v) => <div key={v.t} className="cell" style={{ borderColor: "rgba(242,244,246,.2)" }}><span className="h3">{v.t}</span><p>{v.d}</p></div>)}</div>
        </div>
      </section>

      <section className="wrap section">
        <div className="split">
          <h2 className="h2">How we like to work</h2>
          <div className="prose">
            <p>We prefer long relationships to one-off projects. Most of our work begins with a short discovery phase, which gives you a clear plan whether or not you continue with us.</p>
            <p>We work in English and Urdu, overlap with client time zones for calls, and keep everything in writing so decisions are never lost.</p>
            <p><Link href="/process" className="link">See our process</Link></p>
          </div>
        </div>
      </section>

      {/* Team and timeline sections appear once verified information is added in /admin. */}
      {site.showFounded && site.foundedYear && (
        <section className="wrap section-tight rule"><p className="lede">Building software since {site.foundedYear}.</p></section>
      )}

      <Cta source="about" />
    </>
  );
}
