import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/auth";
import { SignOut } from "./SignOut";

async function Who() {
  const s = await requireAdmin();
  return <span className="muted">{s.user.name} <span className="hint">({s.user.email})</span></span>;
}

// Every page under here re-checks the session on the server (the proxy check is only a fast path).
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminApp({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="adm-top">
        <Link href="/admin" className="adm-brand"><Image src="/brand/icon.svg" alt="" width={24} height={24} />Admin</Link>
        <nav aria-label="Admin"><Link href="/admin">Overview</Link><Link href="/admin/leads">Inquiries</Link><Link href="/">View site</Link></nav>
        <div className="adm-who"><Suspense><Who /></Suspense><SignOut /></div>
      </header>
      <main id="main" className="adm-main">
        <Suspense fallback={<p className="muted">Loading...</p>}><Gate>{children}</Gate></Suspense>
      </main>
    </>
  );
}
