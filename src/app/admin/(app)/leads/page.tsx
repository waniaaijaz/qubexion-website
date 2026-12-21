import Link from "next/link";
import { Suspense } from "react";
import { SORTS, STATUSES, STATUS_LABEL } from "@/lib/leads";
import { listLeads } from "@/lib/server/leads";
import { requireAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";

export const metadata = { title: "Inquiries" };
type SP = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Table({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const status = one(sp.status), q = one(sp.q).trim().slice(0, 100);
  const sess = await requireAdmin("leads.read");
  const { total, page, pages, rows, sort } = await listLeads({ status, q, sort: one(sp.sort), page: Number.parseInt(one(sp.page), 10) || 1 });
  const qs = (p: number) => `?${new URLSearchParams({ ...(status && { status }), ...(q && { q }), ...(sort !== "newest" && { sort }), page: String(p) })}`;
  const exportQs = new URLSearchParams({ ...(status && { status }), ...(q && { q }) }).toString();

  return (
    <>
      <form className="adm-filter" role="search">
        <div className="field"><label htmlFor="q">Search</label><input id="q" name="q" className="input" defaultValue={q} placeholder="Name, email, company or text" /></div>
        <div className="field"><label htmlFor="status">Status</label>
          <select id="status" name="status" className="select" defaultValue={status}>
            <option value="">Open (not spam or archived)</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="sort">Sort</label>
          <select id="sort" name="sort" className="select" defaultValue={sort}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
        <button className="btn" type="submit">Apply</button>
        {can(sess.user.role, "leads.export") && <a className="btn btn-line" href={`/admin/export${exportQs ? `?${exportQs}` : ""}`}>Export CSV</a>}
      </form>
      <p className="muted" aria-live="polite">{total} {total === 1 ? "inquiry" : "inquiries"}</p>
      {rows.length === 0 ? <p className="muted">Nothing matches this filter.</p> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr><th scope="col">Received</th><th scope="col">Name</th><th scope="col">Service</th><th scope="col">Budget</th><th scope="col">Assigned</th><th scope="col">Follow up</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id}>
                  <td>{l.createdAt.toISOString().slice(0, 10)}</td>
                  <td><Link className="link" href={`/admin/leads/${l.id}`}>{l.fullName}</Link><div className="hint">{l.company || l.email}</div></td>
                  <td>{l.service}</td><td>{l.budget}</td><td>{l.assignee?.name ?? <span className="hint">Nobody</span>}</td>
                  <td>{l.followUpAt ? l.followUpAt.toISOString().slice(0, 10) : <span className="hint">None</span>}</td>
                  <td><span className={`adm-pill s-${l.status}`}>{STATUS_LABEL[l.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="adm-pages" aria-label="Pages">
          {page > 1 ? <Link className="link" href={qs(page - 1)}>Previous</Link> : <span />}
          <span className="muted">Page {page} of {pages}</span>
          {page < pages ? <Link className="link" href={qs(page + 1)}>Next</Link> : <span />}
        </nav>
      )}
    </>
  );
}

export default function LeadsPage({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <h1 className="adm-h1">Inquiries</h1>
      <Suspense fallback={<p className="muted">Loading...</p>}><Table searchParams={searchParams} /></Suspense>
    </>
  );
}
