import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/server/db";
import { STATUSES, STATUS_LABEL } from "@/lib/leads";

export const metadata = { title: "Overview" };

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000);

export default async function Overview() {
  await connection();
  const since = daysAgo(7);
  const [groups, week, latest] = await Promise.all([
    db().lead.groupBy({ by: ["status"], _count: { _all: true } }),
    db().lead.count({ where: { createdAt: { gte: since }, status: { not: "SPAM" } } }),
    db().lead.findMany({ where: { status: { not: "SPAM" } }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, fullName: true, company: true, service: true, createdAt: true, status: true } }),
  ]);
  const count = Object.fromEntries(groups.map((g) => [g.status, g._count._all]));
  return (
    <>
      <h1 className="adm-h1">Overview</h1>
      <p className="muted">{week} new {week === 1 ? "inquiry" : "inquiries"} in the last 7 days.</p>
      <ul className="adm-stats">
        {STATUSES.map((s) => (
          <li key={s}><Link href={`/admin/leads?status=${s}`}><span>{STATUS_LABEL[s]}</span><b>{count[s] ?? 0}</b></Link></li>
        ))}
      </ul>
      <h2 className="adm-h2">Latest inquiries</h2>
      {latest.length === 0 ? <p className="muted">No inquiries yet. They appear here when someone sends the contact form.</p> : (
        <ul className="adm-list">
          {latest.map((l) => (
            <li key={l.id}><Link href={`/admin/leads/${l.id}`}><b>{l.fullName}</b>{l.company ? `, ${l.company}` : ""}<span className="muted"> {l.service}</span><span className={`adm-pill s-${l.status}`}>{STATUS_LABEL[l.status]}</span></Link></li>
          ))}
        </ul>
      )}
    </>
  );
}
