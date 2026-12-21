import type { Metadata } from "next";
import { Cta, PageHero, Rows } from "@/components/site/Bits";
import { getIndustries } from "@/lib/content/repo";

export const metadata: Metadata = {
  title: "Industries",
  description: "Software for healthcare, finance, retail, manufacturing, logistics, education, real estate and the public sector.",
  alternates: { canonical: "/industries" },
};

export default async function IndustriesPage() {
  const industries = await getIndustries();
  return (
    <>
      <PageHero crumbs={[{ label: "Industries" }]} title="Industries we build for" lede="Each sector has its own rules, records and rhythms. These pages describe the problems we see and the systems we can build. They do not list clients." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <Rows items={industries} base="/industries" />
      </section>
      <Cta source="industries" />
    </>
  );
}
