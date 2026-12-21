import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { plausibleConfigured, trafficSummary } from "@/lib/server/plausible";

export const metadata = { title: "Analytics" };

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000);

// "?from=" on the contact link, or the page the form was sent from.
function sourceOf(ref: string | null): string {
  if (!ref) return "Unknown";
  try {
    const u = new URL(ref);
    return u.searchParams.get("from") ? `From ${u.searchParams.get("from")}` : u.pathname === "/contact" ? "Contact page" : u.pathname;
  } catch { return "Unknown"; }
}

function List({ rows }: { rows: { name: string; n: number }[] }) {
  if (!rows.length) return <p className="muted">No data yet.</p>;
  return <table className="adm-table"><tbody>{rows.map((r) => <tr key={r.name}><td>{r.name}</td><td style={{ textAlign: "right" }}>{r.n}</td></tr>)}</tbody></table>;
}

async function Traffic() {
  if (!plausibleConfigured()) return <div className="notice warn">Website traffic is not connected. Add PLAUSIBLE_API_KEY and PLAUSIBLE_SITE_ID to see visitors, top pages, sources and devices here.</div>;
  const t = await trafficSummary().catch((e) => { console.error("[analytics]", e); return null; });
  if (!t) return <div className="notice bad">Could not load stats from Plausible. Check the API key and site id.</div>;
  {
    return (
      <>
        <ul className="adm-stats"><li><div><span>Visitors, 30 days</span><b>{t.visitors}</b></div></li><li><div><span>Page views, 30 days</span><b>{t.pageviews}</b></div></li></ul>
        <div className="adm-cols3">
          <section><h3 className="adm-h3">Top pages</h3><List rows={t.pages} /></section>
          <section><h3 className="adm-h3">Traffic sources</h3><List rows={t.sources} /></section>
          <section><h3 className="adm-h3">Devices</h3><List rows={t.devices} /></section>
        </div>
      </>
    );
  }
}

async function Body() {
  await connection();
  await requireAdmin("analytics.read");
  const since = daysAgo(90);
  const leads = await db().lead.findMany({ where: { createdAt: { gte: since }, status: { not: "SPAM" } }, select: { status: true, service: true, source: true } });
  const count = (key: (l: (typeof leads)[number]) => string) => Object.entries(leads.reduce<Record<string, number>>((a, l) => ((a[key(l)] = (a[key(l)] ?? 0) + 1), a), {})).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
  const won = leads.filter((l) => l.status === "WON").length;
  const qualified = leads.filter((l) => ["QUALIFIED", "PROPOSAL", "WON"].includes(l.status)).length;
  return (
    <>
      <h1 className="adm-h1">Analytics</h1>
      <h2 className="adm-h2">Inquiries, last 90 days</h2>
      <ul className="adm-stats">
        <li><div><span>Inquiries</span><b>{leads.length}</b></div></li>
        <li><div><span>Qualified or better</span><b>{leads.length ? `${Math.round((qualified / leads.length) * 100)}%` : "None yet"}</b></div></li>
        <li><div><span>Won</span><b>{won}</b></div></li>
      </ul>
      <div className="adm-cols">
        <section><h3 className="adm-h3">By service</h3><List rows={count((l) => l.service)} /></section>
        <section><h3 className="adm-h3">Lead sources</h3><List rows={count((l) => sourceOf(l.source))} /></section>
      </div>
      <h2 className="adm-h2">Website traffic</h2>
      <Traffic />
    </>
  );
}

export default function AnalyticsPage() {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Body /></Suspense>;
}
