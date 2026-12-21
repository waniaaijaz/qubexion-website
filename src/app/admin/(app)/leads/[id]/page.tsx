import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { STATUSES, STATUS_LABEL } from "@/lib/leads";
import { addNote, setAssignee, setStatus } from "../../../actions";

export const metadata = { title: "Inquiry" };

const when = (d: Date) => d.toISOString().replace("T", " ").slice(0, 16) + " UTC";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [lead, users] = await Promise.all([
    db().lead.findUnique({
      where: { id },
      include: {
        notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        events: { orderBy: { createdAt: "desc" }, include: { actor: { select: { name: true } } } },
      },
    }),
    db().user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  if (!lead) notFound();
  const names = Object.fromEntries(users.map((u) => [u.id, u.name]));
  const facts: [string, React.ReactNode][] = [
    ["Email", <a key="e" className="link" href={`mailto:${lead.email}`}>{lead.email}</a>],
    ["Phone", lead.phone ? <a key="p" className="link" href={`tel:${lead.phone}`}>{lead.phone}</a> : "Not given"],
    ["Company", lead.company || "Not given"], ["Country", lead.country], ["Service", lead.service], ["Industry", lead.industry],
    ["Type", lead.kind], ["Budget", lead.budget], ["Timeline", lead.timeline], ["Received", when(lead.createdAt)], ["Came from", lead.source || "Unknown"],
  ];

  return (
    <>
      <p><Link className="link" href="/admin/leads">All inquiries</Link></p>
      <h1 className="adm-h1">{lead.fullName}</h1>
      <div className="adm-detail">
        <section aria-labelledby="h-project">
          <h2 className="adm-h2" id="h-project">Project</h2>
          <p className="adm-desc">{lead.description}</p>
          <dl className="adm-dl">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

          <h2 className="adm-h2">Notes</h2>
          <form action={addNote.bind(null, lead.id)} className="adm-form">
            <div className="field"><label htmlFor="body">Add a note</label><textarea id="body" name="body" className="textarea" rows={3} required maxLength={5000} /></div>
            <button className="btn adm-sm" type="submit">Save note</button>
          </form>
          {lead.notes.length === 0 ? <p className="muted">No notes yet.</p> : (
            <ul className="adm-notes">{lead.notes.map((n) => <li key={n.id}><p>{n.body}</p><span className="hint">{n.author?.name ?? "Deleted user"}, {when(n.createdAt)}</span></li>)}</ul>
          )}
        </section>

        <aside aria-label="Manage">
          <form action={setStatus.bind(null, lead.id)} className="adm-form">
            <div className="field"><label htmlFor="st">Status</label>
              <select id="st" name="status" className="select" defaultValue={lead.status}>{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
            </div>
            <button className="btn adm-sm" type="submit">Update status</button>
          </form>
          <form action={setAssignee.bind(null, lead.id)} className="adm-form">
            <div className="field"><label htmlFor="as">Assigned to</label>
              <select id="as" name="assigneeId" className="select" defaultValue={lead.assigneeId ?? ""}><option value="">Nobody</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
            </div>
            <button className="btn adm-sm" type="submit">Assign</button>
          </form>
          <h2 className="adm-h2">History</h2>
          <ol className="adm-events">
            {lead.events.map((e) => (
              <li key={e.id}>
                {e.type === "created" ? "Inquiry received" : e.type === "status" ? `Status: ${STATUS_LABEL[e.from as keyof typeof STATUS_LABEL] ?? e.from} to ${STATUS_LABEL[e.to as keyof typeof STATUS_LABEL] ?? e.to}` : e.type === "assignee" ? `Assigned to ${e.to ? names[e.to] ?? "a removed user" : "nobody"}` : e.type}
                <span className="hint">{e.actor?.name ? `${e.actor.name}, ` : ""}{when(e.createdAt)}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}

export default function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Detail params={params} /></Suspense>;
}
