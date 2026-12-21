import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { STATUSES, STATUS_LABEL, canDelete, canTransition, type Status } from "@/lib/leads";
import { Confirm } from "@/components/admin/Confirm";
import { addNote, removeLead, resendConfirmation, setAssignee, setFollowUp, setStatus } from "../../../actions";

export const metadata = { title: "Inquiry" };

const when = (d: Date) => d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
const label = (v: string | null) => (v && v in STATUS_LABEL ? STATUS_LABEL[v as Status] : v ?? "");
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAdmin("leads.read");
  const { id } = await params;
  const [lead, users] = await Promise.all([
    db().lead.findUnique({
      where: { id },
      include: {
        notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        events: { orderBy: { createdAt: "desc" }, include: { actor: { select: { name: true } } } },
        attachments: { orderBy: { createdAt: "asc" } },
        emails: { orderBy: { createdAt: "desc" } },
      },
    }),
    db().user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  if (!lead) notFound();
  const edit = can(s.user.role, "leads.update");
  const names = Object.fromEntries(users.map((u) => [u.id, u.name]));
  const facts: [string, React.ReactNode][] = [
    ["Email", <a key="e" className="link" href={`mailto:${lead.email}`}>{lead.email}</a>],
    ["Phone", lead.phone ? <a key="p" className="link" href={`tel:${lead.phone}`}>{lead.phone}</a> : "Not given"],
    ["Company", lead.company || "Not given"], ["Country", lead.country], ["Service", lead.service], ["Industry", lead.industry],
    ["Type", lead.kind], ["Budget", lead.budget], ["Timeline", lead.timeline], ["Received", when(lead.createdAt)], ["Came from", lead.source || "Unknown"],
  ];
  const nextStatuses = STATUSES.filter((x) => x === lead.status || canTransition(lead.status as Status, x));
  const confirmFailed = lead.emails.some((e) => e.kind === "lead.confirmation" && e.status !== "SENT");

  return (
    <>
      <p><Link className="link" href="/admin/leads">All inquiries</Link></p>
      <div className="adm-titlebar">
        <h1 className="adm-h1">{lead.fullName}</h1>
        <span className={`adm-pill s-${lead.status}`}>{STATUS_LABEL[lead.status as Status]}</span>
      </div>
      <div className="adm-detail">
        <section aria-labelledby="h-project">
          <h2 className="adm-h2" id="h-project">Project</h2>
          <p className="adm-desc">{lead.description}</p>
          <dl className="adm-dl">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

          <h2 className="adm-h2">Files</h2>
          {lead.attachments.length === 0 ? <p className="muted">No files attached.</p> : (
            <ul className="adm-notes">{lead.attachments.map((f) => (
              <li key={f.id}><a className="link" href={`/admin/files/${f.id}`}>{f.filename}</a> <span className="hint">{kb(f.size)}, downloads as a file, link valid for 5 minutes</span></li>
            ))}</ul>
          )}

          <h2 className="adm-h2">Notes</h2>
          {edit && (
            <form action={addNote.bind(null, lead.id)} className="adm-form">
              <div className="field"><label htmlFor="body">Add a note</label><textarea id="body" name="body" className="textarea" rows={3} required maxLength={5000} /></div>
              <button className="btn adm-sm" type="submit">Save note</button>
            </form>
          )}
          {lead.notes.length === 0 ? <p className="muted">No notes yet.</p> : (
            <ul className="adm-notes">{lead.notes.map((n) => <li key={n.id}><p>{n.body}</p><span className="hint">{n.author?.name ?? "Deleted user"}, {when(n.createdAt)}</span></li>)}</ul>
          )}

          <h2 className="adm-h2">Emails</h2>
          {lead.emails.length === 0 ? <p className="muted">No emails recorded.</p> : (
            <ul className="adm-notes">{lead.emails.map((e) => (
              <li key={e.id}><p>{e.subject} <span className={`adm-pill ${e.status === "SENT" ? "s-WON" : e.status === "FAILED" ? "s-bad" : "s-LOST"}`}>{e.status === "SENT" ? "Sent" : e.status === "FAILED" ? "Failed" : "Not sent"}</span></p>
                <span className="hint">To {e.to}, {when(e.createdAt)}{e.error ? `. ${e.error}` : ""}</span></li>
            ))}</ul>
          )}
          {edit && confirmFailed && lead.status !== "SPAM" && <form action={resendConfirmation.bind(null, lead.id)}><button className="btn btn-line adm-sm" type="submit">Try sending the emails again</button></form>}
        </section>

        <aside aria-label="Manage">
          {edit ? (
            <>
              <form action={setStatus.bind(null, lead.id)} className="adm-form">
                <div className="field"><label htmlFor="st">Status</label>
                  <select id="st" name="status" className="select" defaultValue={lead.status}>{nextStatuses.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select>
                </div>
                <button className="btn adm-sm" type="submit">Update status</button>
              </form>
              <form action={setAssignee.bind(null, lead.id)} className="adm-form">
                <div className="field"><label htmlFor="as">Assigned to</label>
                  <select id="as" name="assigneeId" className="select" defaultValue={lead.assigneeId ?? ""}><option value="">Nobody</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
                </div>
                <button className="btn adm-sm" type="submit">Assign</button>
              </form>
              <form action={setFollowUp.bind(null, lead.id)} className="adm-form">
                <div className="field"><label htmlFor="fu">Follow up on</label>
                  <input id="fu" name="followUp" type="date" className="input" defaultValue={lead.followUpAt ? lead.followUpAt.toISOString().slice(0, 10) : ""} aria-describedby="fu-h" />
                  <p className="hint" id="fu-h">The assigned person gets an email that morning. Clear the date to remove it.</p>
                </div>
                <button className="btn adm-sm" type="submit">Save date</button>
              </form>
            </>
          ) : <p className="muted">You can view this inquiry but not change it.</p>}
          {can(s.user.role, "leads.delete") && (
            canDelete(lead.status as Status)
              ? <Confirm label="Delete inquiry" title="Delete this inquiry?" body="The inquiry, its notes, history and files are removed for good. This cannot be undone." confirm="Delete for good" action={removeLead.bind(null, lead.id)} />
              : <p className="hint">To delete, first mark it Lost, Archived or Spam.</p>
          )}
          <h2 className="adm-h2">History</h2>
          <ol className="adm-events">
            {lead.events.map((e) => (
              <li key={e.id}>
                {e.type === "created" ? "Inquiry received" : e.type === "status" ? `Status: ${label(e.from)} to ${label(e.to)}` : e.type === "assignee" ? `Assigned to ${e.to ? names[e.to] ?? "a removed user" : "nobody"}` : e.type === "followup" ? (e.to ? `Follow-up set for ${e.to.slice(0, 10)}` : "Follow-up removed") : e.type}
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
