"use client";

import { useActionState } from "react";
import { createUser, type UserResult } from "@/app/admin/user-actions";

export function NewUserForm() {
  const [state, action, pending] = useActionState<UserResult | null, FormData>(createUser, null);
  return (
    <form action={action} className="adm-upload">
      <div className="field"><label htmlFor="nu-name">Name</label><input id="nu-name" name="name" className="input" required maxLength={120} /></div>
      <div className="field"><label htmlFor="nu-email">Email</label><input id="nu-email" name="email" type="email" className="input" required /></div>
      <div className="field"><label htmlFor="nu-role">Role</label><select id="nu-role" name="role" className="select" defaultValue="editor"><option value="editor">Editor: content and inquiries</option><option value="admin">Admin: everything</option></select></div>
      <div className="field"><label htmlFor="nu-pw">Temporary password</label><input id="nu-pw" name="password" type="password" className="input" required minLength={12} autoComplete="new-password" aria-describedby="nu-pw-h" /><p className="hint" id="nu-pw-h">At least 12 characters. Share it privately; they can change it under Account.</p></div>
      <button className="btn adm-sm" type="submit" disabled={pending} aria-busy={pending}>{pending ? "Adding..." : "Add user"}</button>
      {state && <p className={state.ok ? "hint" : "err"} role={state.ok ? "status" : "alert"}>{state.ok ? "User added." : state.error}</p>}
    </form>
  );
}
