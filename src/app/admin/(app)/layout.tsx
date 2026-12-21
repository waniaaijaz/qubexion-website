import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { can } from "@/lib/permissions";
import { SignOut } from "./SignOut";
import { NavLinks, type NavGroup } from "@/components/admin/NavLinks";
import { NewLeadNotifier } from "@/components/admin/NewLeadNotifier";

// Sidebar built from the user's permissions. Every page under here also checks the session
// on the server (the proxy check is only a fast path).
async function Sidebar() {
  const s = await requireAdmin();
  const role = s.user.role;
  const fresh = can(role, "leads.read") ? await db().lead.count({ where: { status: "NEW" } }) : 0;
  const groups: NavGroup[] = [
    { items: [{ href: "/admin", label: "Overview" }, ...(can(role, "leads.read") ? [{ href: "/admin/leads", label: "Inquiries", badge: fresh || undefined }] : [])] },
    ...(can(role, "content.edit") ? [{ title: "Website", items: [
      { href: "/admin/content/services", label: "Services" }, { href: "/admin/content/industries", label: "Industries" },
      { href: "/admin/content/projects", label: "Projects" }, { href: "/admin/content/posts", label: "Blog" },
      { href: "/admin/content/faqs", label: "FAQs" }, { href: "/admin/content/testimonials", label: "Testimonials" },
      { href: "/admin/media", label: "Media library" },
    ] }] : []),
    { title: "Company", items: [
      ...(can(role, "analytics.read") ? [{ href: "/admin/analytics", label: "Analytics" }] : []),
      ...(can(role, "settings.edit") ? [{ href: "/admin/settings", label: "Settings" }] : []),
      ...(can(role, "users.manage") ? [{ href: "/admin/users", label: "Users" }] : []),
      ...(can(role, "audit.read") ? [{ href: "/admin/audit", label: "Audit log" }, { href: "/admin/emails", label: "Email log" }] : []),
    ] },
  ];
  return (
    <>
      <NavLinks groups={groups} />
      <div className="adm-me">
        <Link href="/admin/account" className="adm-me-name">{s.user.name}<span className="hint">{role === "admin" ? "Admin" : "Editor"}</span></Link>
        <SignOut />
      </div>
      {can(role, "leads.read") && <NewLeadNotifier initial={fresh} />}
    </>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm-shell">
      <a href="#main" className="skip">Skip to content</a>
      <aside className="adm-side" aria-label="Admin">
        <Link href="/admin" className="adm-brand"><Image src="/brand/icon.svg" alt="" width={24} height={24} />Qubexion admin</Link>
        <Suspense fallback={null}><Sidebar /></Suspense>
        <a className="adm-site" href="/" target="_blank" rel="noopener noreferrer">View website</a>
      </aside>
      <main id="main" className="adm-main">
        <Suspense fallback={<p className="muted">Loading...</p>}><Gate>{children}</Gate></Suspense>
      </main>
    </div>
  );
}
