import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { STATUS_LABEL, type Status } from "@/lib/leads";

export const metadata = { title: "Overview" };

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000);
const when = (d: Date) => d.toISOString().replace("T", " ").slice(0, 16);

export default async function Overview() {
  await connection();
  const s = await requireAdmin();
  if (!can(s.user.role, "leads.read")) return <><h1 className="adm-h1">Welcome</h1><p className="muted">Use the menu to edit the website.</p></>;

  const [groups, week, latest, activity, weekly] = await Promise.all([
    db().lead.groupBy({ by: ["status"], _count: { _all: true } }),
    db().lead.count({ where: { createdAt: { gte: daysAgo(7) }, status: { not: "SPAM" } } }),
    db().lead.findMany({ where: { status: { notIn: ["SPAM", "ARCHIVED"] } }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, fullName: true, company: true, service: true, status: true, createdAt: true } }),
    db().leadEvent.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { lead: { select: { id: true, fullName: true } }, actor: { select: { name: true } } } }),
    db().$queryRaw<{ week: Date; n: bigint }[]>`SELECT date_trunc('week', "createdAt") AS week, count(*) AS n FROM lead WHERE status <> 'SPAM' AND "createdAt" >= now() - interval '8 weeks' GROUP BY 1 ORDER BY 1`,
  ]);
  const c = Object.fromEntries(groups.map((g) => [g.status, g._count._all])) as Partial<Record<Status, number>>;
  const total = groups.filter((g) => g.status !== "SPAM").reduce((a, g) => a + g._count._all, 0);
  const closed = (c.WON ?? 0) + (c.LOST ?? 0);
  const kpis: [string, string, string][] = [
    ["Total inquiries", String(total), "/admin/leads"], ["New", String(c.NEW ?? 0), "/admin/leads?status=NEW"], ["Contacted", String(c.CONTACTED ?? 0), "/admin/leads?status=CONTACTED"],
    ["Qualified", String(c.QUALIFIED ?? 0), "/admin/leads?status=QUALIFIED"], ["Won", String(c.WON ?? 0), "/admin/leads?status=WON"], ["Lost", String(c.LOST ?? 0), "/admin/leads?status=LOST"],
    ["Win rate", closed ? `${Math.round(((c.WON ?? 0) / closed) * 100)}%` : "No closed leads yet", "/admin/analytics"],
  ];
  const max = Math.max(1, ...weekly.map((w) => Number(w.n)));

  return (
    <>
      <h1 className="adm-h1">Overview</h1>
      <p className="muted">{week} new {week === 1 ? "inquiry" : "inquiries"} in the last 7 days.</p>
      <ul className="adm-stats">
        {kpis.map(([k, v, href]) => <li key={k}><Link href={href}><span>{k}</span><b>{v}</b></Link></li>)}
      </ul>

      <div className="adm-cols">
        <section>
          <h2 className="adm-h2">Recent inquiries</h2>
          {latest.length === 0 ? <p className="muted">No inquiries yet. They appear here when someone sends the contact form.</p> : (
            <ul className="adm-list">
              {latest.map((l) => (
                <li key={l.id}><Link href={`/admin/leads/${l.id}`}><b>{l.fullName}</b>{l.company ? `, ${l.company}` : ""}<span className="muted"> {l.service}</span><span className={`adm-pill s-${l.status}`}>{STATUS_LABEL[l.status as Status]}</span></Link></li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="adm-h2">Recent activity</h2>
          {activity.length === 0 ? <p className="muted">Nothing yet.</p> : (
            <ul className="adm-events">
              {activity.map((e) => (
                <li key={e.id}>
                  <span><Link className="link" href={`/admin/leads/${e.lead.id}`}>{e.lead.fullName}</Link>: {e.type === "created" ? "received" : e.type === "status" ? `moved to ${STATUS_LABEL[e.to as Status] ?? e.to}` : e.type === "assignee" ? "assignment changed" : e.type === "followup" ? "follow-up changed" : e.type}</span>
                  <span className="hint">{e.actor?.name ? `${e.actor.name}, ` : ""}{when(e.createdAt)} UTC</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <h2 className="adm-h2">Inquiries per week</h2>
      {weekly.length === 0 ? <p className="muted">No inquiries in the last 8 weeks.</p> : (
        <table className="adm-table adm-bars">
          <caption className="sr-only">Inquiries per week, last 8 weeks, spam excluded</caption>
          <thead><tr><th scope="col">Week of</th><th scope="col">Inquiries</th></tr></thead>
          <tbody>{weekly.map((w) => (
            <tr key={w.week.toISOString()}><td>{w.week.toISOString().slice(0, 10)}</td><td><span className="adm-bar" style={{ width: `${(Number(w.n) / max) * 100}%` }} aria-hidden="true" />{String(w.n)}</td></tr>
          ))}</tbody>
        </table>
      )}
    </>
  );
}
