import type { Metadata } from "next";
import { Cta, PageHero, Rows } from "@/components/site/Bits";
import { getServices } from "@/lib/content/repo";

export const metadata: Metadata = {
  title: "Services",
  description: "Custom software, web and mobile apps, AI, cloud, integrations, data engineering and security from Qubexion Tech.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageHero crumbs={[{ label: "Services" }]} title="What we build, and how it helps" lede="Each service starts the same way: we learn how the work is done today. Pick one to see the problems it solves and what you receive." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <Rows items={services} base="/services" />
      </section>
      <Cta source="services" />
    </>
  );
}
