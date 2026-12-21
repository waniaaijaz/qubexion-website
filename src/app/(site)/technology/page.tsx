import type { Metadata } from "next";
import { Cta, PageHero } from "@/components/site/Bits";
import { technology } from "@/content/misc";

export const metadata: Metadata = { title: "Technology", description: "The languages, frameworks, databases and cloud platforms Qubexion Tech works with.", alternates: { canonical: "/technology" } };

export default function TechnologyPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Technology" }]} title="Technology we work with" lede="We pick proven tools that your future team can maintain. This list shows what we use in production today." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <div className="grid2">
          {technology.map((g) => (
            <div key={g.group} className="cell">
              <h2 className="h3">{g.group}</h2>
              <ul className="tags" style={{ marginTop: 12 }}>{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 32 }}>Not listed? Ask us. We will tell you plainly whether we have production experience with it.</p>
      </section>
      <Cta source="technology" />
    </>
  );
}
