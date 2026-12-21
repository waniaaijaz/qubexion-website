import "server-only";

// Reads stats from the Plausible Stats API (v2). Needs PLAUSIBLE_API_KEY and PLAUSIBLE_SITE_ID.
export const plausibleConfigured = () => Boolean(process.env.PLAUSIBLE_API_KEY && process.env.PLAUSIBLE_SITE_ID);

type Row = { dimensions: string[]; metrics: number[] };

async function query(body: Record<string, unknown>): Promise<Row[]> {
  const host = process.env.PLAUSIBLE_API_HOST || "https://plausible.io";
  const res = await fetch(`${host}/api/v2/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.PLAUSIBLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ site_id: process.env.PLAUSIBLE_SITE_ID, date_range: "30d", ...body }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Plausible ${res.status}`);
  return ((await res.json()) as { results: Row[] }).results;
}

export async function trafficSummary() {
  const [totals, pages, sources, devices] = await Promise.all([
    query({ metrics: ["visitors", "pageviews"] }),
    query({ metrics: ["pageviews"], dimensions: ["event:page"], order_by: [["pageviews", "desc"]], pagination: { limit: 10 } }),
    query({ metrics: ["visitors"], dimensions: ["visit:source"], order_by: [["visitors", "desc"]], pagination: { limit: 8 } }),
    query({ metrics: ["visitors"], dimensions: ["visit:device"], order_by: [["visitors", "desc"]] }),
  ]);
  return {
    visitors: totals[0]?.metrics[0] ?? 0, pageviews: totals[0]?.metrics[1] ?? 0,
    pages: pages.map((r) => ({ name: r.dimensions[0], n: r.metrics[0] })),
    sources: sources.map((r) => ({ name: r.dimensions[0], n: r.metrics[0] })),
    devices: devices.map((r) => ({ name: r.dimensions[0], n: r.metrics[0] })),
  };
}
