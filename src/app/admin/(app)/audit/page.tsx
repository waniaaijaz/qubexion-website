import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";

export const metadata = { title: "Audit log" };
const PER = 50;

async function Body({ searchParams }: { searchParams: Promise<{ action?: string; page?: string }> }) {
  await requireAdmin("audit.read");
  const sp = await searchParams;
  const action = (sp.action ?? "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const where = action ? { action: { startsWith: action } } : {};
  const [total, rows] = await Promise.all([db().auditLog.count({ where }), db().auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER })]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const qs = (p: number) => `?${new URLSearchParams({ ...(action && { action }), page: String(p) })}`;
  return (
    <>
      <h1 className="adm-h1">Audit log</h1>
      <p className="muted">Sign-ins, failed sign-ins, content, lead, user and settings changes. Passwords and inquiry contents are never recorded.</p>
      <form className="adm-filter" role="search">
        <div className="field"><label htmlFor="action">Action starts with</label>
          <select id="action" name="action" className="select" defaultValue={action}>
            <option value="">All</option><option value="login">Sign-ins (incl. failed)</option><option value="lead">Inquiries</option><option value="content">Content</option>
            <option value="media">Media</option><option value="user">Users</option><option value="settings">Settings</option><option value="password">Password resets</option>
          </select>
        </div>
        <button className="btn" type="submit">Filter</button>
      </form>
      <div className="adm-scroll">
        <table className="adm-table">
          <thead><tr><th scope="col">When (UTC)</th><th scope="col">Who</th><th scope="col">Action</th><th scope="col">Item</th><th scope="col">Details</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}>
              <td>{r.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
              <td>{r.actorEmail ?? <span className="hint">Not signed in</span>}</td>
              <td><code>{r.action}</code></td>
              <td>{r.entity === "lead" && r.entityId ? <Link className="link" href={`/admin/leads/${r.entityId}`}>{r.entity}</Link> : r.entity}</td>
              <td className="hint">{r.meta ? JSON.stringify(r.meta).slice(0, 160) : ""}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {pages > 1 && <nav className="adm-pages" aria-label="Pages">{page > 1 ? <Link className="link" href={qs(page - 1)}>Previous</Link> : <span />}<span className="muted">Page {page} of {pages}</span>{page < pages ? <Link className="link" href={qs(page + 1)}>Next</Link> : <span />}</nav>}
    </>
  );
}

export default function AuditPage(props: { searchParams: Promise<{ action?: string; page?: string }> }) {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Body {...props} /></Suspense>;
}
