"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function ForgotForm() {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "limited">("idle");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState("busy");
    const { error } = await authClient.requestPasswordReset({ email: String(new FormData(e.currentTarget).get("email")), redirectTo: "/admin/reset" });
    // The same answer whether or not the email exists, so accounts cannot be discovered here.
    setState(error?.status === 429 ? "limited" : "sent");
  };
  if (state === "sent") return <p role="status" style={{ marginTop: 20 }}>If that email has an admin account, a reset link is on its way. <Link className="link" href="/admin/login">Back to sign in</Link></p>;
  return (
    <form onSubmit={submit} className="adm-form" noValidate>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="username" required /></div>
      {state === "limited" && <p className="err" role="alert">Too many requests. Please wait a few minutes.</p>}
      <button className="btn" type="submit" disabled={state === "busy"} aria-busy={state === "busy"}>{state === "busy" ? "Sending..." : "Send reset link"}</button>
      <p><Link className="link" href="/admin/login">Back to sign in</Link></p>
    </form>
  );
}
