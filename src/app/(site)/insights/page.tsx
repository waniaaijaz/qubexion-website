import type { Metadata } from "next";
import { Cta, PageHero } from "@/components/site/Bits";
import { InsightsBrowser } from "@/components/site/InsightsBrowser";
import { getPosts } from "@/lib/content/repo";

export const metadata: Metadata = { title: "Insights", description: "Practical notes on planning, building and running business software.", alternates: { canonical: "/insights" } };

export default async function InsightsPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero crumbs={[{ label: "Insights" }]} title="Insights" lede="Short, practical notes on planning and building software for a business. Written by the people who do the work." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <InsightsBrowser posts={posts} />
      </section>
      <Cta source="insights" />
    </>
  );
}
