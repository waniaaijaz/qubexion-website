import type { Metadata } from "next";
import { Cta, PageHero } from "@/components/site/Bits";
import { WorkBrowser } from "@/components/site/WorkBrowser";
import { projects } from "@/content/misc";
import { industries } from "@/content/industries";
import { services } from "@/content/services";

export const metadata: Metadata = { title: "Our work", description: "Projects and demonstration systems by Qubexion Tech.", alternates: { canonical: "/work" } };

export default function WorkPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Our work" }]} title="Our work" lede="Client case studies are published only with the client's permission. The projects below are clearly marked demonstrations of systems we build." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <WorkBrowser projects={projects} industries={industries.map(({ slug, title }) => ({ slug, title }))} services={services.map(({ slug, title }) => ({ slug, title }))} />
      </section>
      <Cta source="work" />
    </>
  );
}
