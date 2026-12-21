import type { Metadata } from "next";
import { Cta, PageHero } from "@/components/site/Bits";
import { ProcessExplorer } from "@/components/site/ProcessExplorer";
import { process } from "@/content/misc";

export const metadata: Metadata = { title: "How we work", description: "Our eight-stage software development process, from discovery to support.", alternates: { canonical: "/process" } };

export default function ProcessPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "How we work" }]} title="How a project moves from first call to running software" lede="Eight stages. Select one to see what happens, what you receive and who does what." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <ProcessExplorer stages={process} />
      </section>
      <Cta source="process" />
    </>
  );
}
