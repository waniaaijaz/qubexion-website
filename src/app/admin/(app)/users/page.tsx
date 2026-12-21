import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { NewUserForm } from "@/components/admin/NewUserForm";
import { Confirm } from "@/components/admin/Confirm";
import { deleteUser, revokeSessions, setRole } from "@/app/admin/user-actions";

export const metadata = { title: "Users" };

async function Body() {
  const s = await requireAdmin("users.manage");
  const users = await db().user.findMany({ orderBy: { createdAt: "asc" }, include: { _count: { select: { sessions: true } } } });
  const admins = users.filter((u) => u.role === "admin").length;
  return (
    <>
      <h1 className="adm-h1">Users</h1>
      <p className="muted">Admins can do everything. Editors manage website content, media and inquiries, but cannot change settings, users or delete inquiries.</p>
      <h2 className="adm-h2">Add a user</h2>
      <NewUserForm />
      <h2 className="adm-h2">Everyone with access</h2>
      <div className="adm-scroll">
        <table className="adm-table">
          <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Signed in on</th><th scope="col">Actions</th></tr></thead>
          <tbody>{users.map((u) => {
            const lastAdmin = u.role === "admin" && admins <= 1;
            return (
              <tr key={u.id}>
                <td>{u.name}{u.id === s.user.id && <span className="hint"> (you)</span>}<div className="hint">{u.email}</div></td>
                <td>
                  <form action={setRole.bind(null, u.id)} className="adm-inline">
                    <label className="sr-only" htmlFor={`r-${u.id}`}>Role for {u.name}</label>
                    <select id={`r-${u.id}`} name="role" className="select" defaultValue={u.role} disabled={lastAdmin}><option value="admin">Admin</option><option value="editor">Editor</option></select>
                    {!lastAdmin && <button className="btn btn-line adm-sm" type="submit">Save</button>}
                  </form>
                  {lastAdmin && <p className="hint">The only admin.</p>}
                </td>
                <td>{u._count.sessions} {u._count.sessions === 1 ? "device" : "devices"}</td>
                <td className="adm-actions">
                  {u._count.sessions > 0 && <Confirm danger={false} label={`Sign out ${u.name}`} title={`Sign ${u.name} out everywhere?`} body="They will need to sign in again on every device." confirm="Sign out" action={revokeSessions.bind(null, u.id)} />}
                  {u.id !== s.user.id && !lastAdmin && <Confirm label={`Remove ${u.name}`} title={`Remove ${u.name}?`} body="Their account is deleted. Notes and history they wrote stay, marked as a deleted user." confirm="Remove" action={deleteUser.bind(null, u.id)} />}
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
    </>
  );
}

export default function UsersPage() {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Body /></Suspense>;
}
