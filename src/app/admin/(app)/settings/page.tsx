import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { defaultSettings } from "@/lib/content/repo";
import type { Settings } from "@/lib/content/schemas";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

async function Body() {
  await requireAdmin("settings.edit");
  const row = await db().siteSetting.findUnique({ where: { key: "company" } });
  const initial = { ...defaultSettings, ...((row?.value as Partial<Settings>) ?? {}) };
  return (
    <>
      <h1 className="adm-h1">Settings</h1>
      <p className="muted">Company details shown in the footer, contact page, about page and legal pages.</p>
      <SettingsForm initial={initial} />
    </>
  );
}

export default function SettingsPage() {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Body /></Suspense>;
}
