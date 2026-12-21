import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { mailConfigured } from "@/lib/server/email/send";

export const metadata = { title: "Email log" };

async function Body() {
  await requireAdmin("audit.read");
  const rows = await db().emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <h1 className="adm-h1">Email log</h1>
      {!mailConfigured() && <div className="notice warn" style={{ marginTop: 12 }}>Email is not configured, so nothing is being sent. Set RESEND_API_KEY, MAIL_FROM and LEADS_NOTIFY_EMAIL.</div>}
      <p className="muted">The last 100 emails. Failed ones were tried 3 times; you can retry from the inquiry page.</p>
      {rows.length === 0 ? <p className="muted">No emails yet.</p> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr><th scope="col">When (UTC)</th><th scope="col">Type</th><th scope="col">To</th><th scope="col">Result</th><th scope="col">Inquiry</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}>
                <td>{r.createdAt.toISOString().replace("T", " ").slice(0, 16)}</td>
                <td><code>{r.kind}</code></td><td>{r.to}</td>
                <td>{r.status === "SENT" ? "Sent" : r.status === "FAILED" ? <span className="err" style={{ margin: 0 }}>Failed: {r.error}</span> : "Not sent (not configured)"}</td>
                <td>{r.leadId ? <Link className="link" href={`/admin/leads/${r.leadId}`}>Open</Link> : ""}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function EmailsPage() {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Body /></Suspense>;
}
