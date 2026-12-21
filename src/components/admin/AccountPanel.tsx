"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Sess = { id: string; token: string; createdAt: Date; userAgent?: string | null; ipAddress?: string | null };

export function AccountPanel({ currentToken }: { currentToken: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sessions, setSessions] = useState<Sess[] | null>(null);

  const load = async () => { const r = await authClient.listSessions(); setSessions((r.data as Sess[] | null) ?? []); };
  useEffect(() => {
    let live = true;
    authClient.listSessions().then((r) => { if (live) setSessions((r.data as Sess[] | null) ?? []); });
    return () => { live = false; };
  }, []);

  const change = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next = String(f.get("new"));
    if (next !== String(f.get("again"))) return setMsg({ ok: false, text: "The new passwords do not match." });
    if (next.length < 12) return setMsg({ ok: false, text: "Use at least 12 characters." });
    setBusy(true);
    const { error } = await authClient.changePassword({ currentPassword: String(f.get("current")), newPassword: next, revokeOtherSessions: true });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.status === 429 ? "Too many tries. Wait a minute." : "The current password is not correct." });
    e.currentTarget.reset();
    setMsg({ ok: true, text: "Password changed. Other devices were signed out." });
    void load();
  };

  return (
    <>
      <h2 className="adm-h2">Change password</h2>
      <form onSubmit={change} className="adm-form" style={{ maxWidth: 420 }}>
        <div className="field"><label htmlFor="cur">Current password</label><input id="cur" name="current" type="password" className="input" autoComplete="current-password" required /></div>
        <div className="field"><label htmlFor="new">New password</label><input id="new" name="new" type="password" className="input" autoComplete="new-password" minLength={12} required /></div>
        <div className="field"><label htmlFor="again">New password again</label><input id="again" name="again" type="password" className="input" autoComplete="new-password" minLength={12} required /></div>
        <button className="btn adm-sm" type="submit" disabled={busy} aria-busy={busy}>{busy ? "Saving..." : "Change password"}</button>
        {msg && <p className={msg.ok ? "hint" : "err"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
      </form>

      <h2 className="adm-h2">Where you are signed in</h2>
      {!sessions ? <p className="muted">Loading...</p> : (
        <ul className="adm-notes">
          {sessions.map((s) => (
            <li key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
              <span>{(s.userAgent ?? "Unknown device").slice(0, 90)}<span className="hint"> · since {new Date(s.createdAt).toLocaleString()}{s.token === currentToken ? " · this device" : ""}</span></span>
              {s.token !== currentToken && <button type="button" className="btn btn-line adm-sm" onClick={async () => { await authClient.revokeSession({ token: s.token }); void load(); }}>Sign out</button>}
            </li>
          ))}
        </ul>
      )}
      {sessions && sessions.length > 1 && <p><button type="button" className="btn btn-line adm-sm" onClick={async () => { await authClient.revokeOtherSessions(); void load(); }}>Sign out all other devices</button></p>}
    </>
  );
}
