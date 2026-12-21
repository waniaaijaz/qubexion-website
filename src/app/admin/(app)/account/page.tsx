import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/auth";
import { AccountPanel } from "@/components/admin/AccountPanel";

export const metadata = { title: "Account" };

async function Body() {
  const s = await requireAdmin();
  return (
    <>
      <h1 className="adm-h1">Your account</h1>
      <p className="muted">{s.user.name}, {s.user.email}, {s.user.role === "admin" ? "admin" : "editor"}.</p>
      <AccountPanel currentToken={s.session.token} />
    </>
  );
}

export default function AccountPage() {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Body /></Suspense>;
}
