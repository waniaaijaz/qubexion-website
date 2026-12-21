"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (!token || params.get("error")) return <p className="err" role="alert">This link is not valid or has expired. <Link className="link" href="/admin/forgot">Ask for a new one</Link>.</p>;
  if (msg?.ok) return <p role="status">{msg.text} <Link className="link" href="/admin/login">Sign in</Link></p>;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const pw = String(f.get("pw"));
    if (pw.length < 12) return setMsg({ ok: false, text: "Use at least 12 characters." });
    if (pw !== String(f.get("again"))) return setMsg({ ok: false, text: "The passwords do not match." });
    setBusy(true);
    const { error } = await authClient.resetPassword({ newPassword: pw, token });
    setBusy(false);
    setMsg(error ? { ok: false, text: "This link is not valid or has expired. Ask for a new one." } : { ok: true, text: "Your password is changed and other devices are signed out." });
  };
  return (
    <form onSubmit={submit} className="adm-form" noValidate>
      <div className="field"><label htmlFor="pw">New password</label><input id="pw" name="pw" type="password" className="input" autoComplete="new-password" minLength={12} required /></div>
      <div className="field"><label htmlFor="again">New password again</label><input id="again" name="again" type="password" className="input" autoComplete="new-password" minLength={12} required /></div>
      {msg && !msg.ok && <p className="err" role="alert">{msg.text}</p>}
      <button className="btn" type="submit" disabled={busy} aria-busy={busy}>{busy ? "Saving..." : "Save password"}</button>
    </form>
  );
}
