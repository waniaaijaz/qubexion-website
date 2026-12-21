"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/server/db";
import { actorOf, requireAdmin } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { settingsSchema } from "@/lib/content/schemas";
import { TAGS } from "@/lib/content/repo";

export type SettingsResult = { ok: boolean; error?: string; fields?: Record<string, string> };

export async function saveSettings(_prev: SettingsResult | null, f: FormData): Promise<SettingsResult> {
  const s = await requireAdmin("settings.edit");
  const social = String(f.get("social") ?? "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [label, href] = l.split("|").map((x) => x.trim());
    return { label, href };
  });
  const year = String(f.get("foundedYear") ?? "").trim();
  const parsed = settingsSchema.safeParse({
    email: f.get("email"), phoneDisplay: f.get("phoneDisplay"), phoneHref: f.get("phoneHref"), showPhone: f.get("showPhone") === "on",
    whatsapp: f.get("whatsapp"), location: f.get("location"), hours: f.get("hours"),
    foundedYear: year ? Number(year) : null, showFounded: f.get("showFounded") === "on",
    bookingUrl: f.get("bookingUrl"), legalName: f.get("legalName"), postalAddress: f.get("postalAddress"), social,
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Some fields need checking.", fields };
  }
  await db().siteSetting.upsert({ where: { key: "company" }, create: { key: "company", value: parsed.data }, update: { value: parsed.data } });
  await audit(actorOf(s), "settings.update", "settings", "company");
  updateTag(TAGS.settings);
  return { ok: true };
}
