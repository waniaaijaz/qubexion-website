"use client";

import { useActionState } from "react";
import type { Settings } from "@/lib/content/schemas";
import { saveSettings, type SettingsResult } from "@/app/admin/settings-actions";

export function SettingsForm({ initial }: { initial: Settings }) {
  const [state, action, pending] = useActionState<SettingsResult | null, FormData>(saveSettings, null);
  const e = (n: string) => state?.fields?.[n] ? <p className="err" role="alert" id={`${n}-err`}>{state.fields[n]}</p> : null;
  const inv = (n: string) => (state?.fields?.[n] ? { "aria-invalid": true, "aria-describedby": `${n}-err` } : {});
  const text = (name: keyof Settings, label: string, hint?: string, type = "text") => (
    <div className="field"><label htmlFor={name}>{label}</label>{hint && <p className="hint">{hint}</p>}<input id={name} name={name} type={type} className="input" defaultValue={String(initial[name] ?? "")} {...inv(name)} />{e(name)}</div>
  );
  return (
    <form action={action} className="adm-editor">
      {state && <div className={`notice ${state.ok ? "" : "bad"}`} role={state.ok ? "status" : "alert"}>{state.ok ? "Saved. The website is updated." : state.error}</div>}
      <h2 className="adm-h2">Contact details</h2>
      {text("email", "Email", undefined, "email")}
      {text("phoneDisplay", "Phone (as shown)", "For example +92 333 3948018")}
      {text("phoneHref", "Phone link", "tel: followed by the full number without spaces, e.g. tel:+923333948018")}
      <label className="adm-check"><input type="checkbox" name="showPhone" defaultChecked={initial.showPhone} />Show the phone number on the site</label>
      {text("whatsapp", "WhatsApp link", "https://wa.me/ followed by the number. Leave empty to hide.")}
      {text("hours", "Working hours")}
      {text("location", "Location")}
      {text("bookingUrl", "Booking link (Calendly or similar)", "Leave empty to show the 'email us to book' text instead.")}
      <h2 className="adm-h2">Company</h2>
      {text("legalName", "Registered company name", "Used in the privacy policy and terms.")}
      <div className="field"><label htmlFor="postalAddress">Postal address</label><textarea id="postalAddress" name="postalAddress" className="textarea" rows={2} defaultValue={initial.postalAddress} /></div>
      {text("foundedYear", "Year founded", "Only shown when ticked below and confirmed.", "number")}
      <label className="adm-check"><input type="checkbox" name="showFounded" defaultChecked={initial.showFounded} />Show the year founded on the About page</label>
      <div className="field"><label htmlFor="social">Social links</label><p className="hint">One per line: Label | https://link</p>
        <textarea id="social" name="social" className="textarea" rows={4} defaultValue={initial.social.map((x) => `${x.label} | ${x.href}`).join("\n")} {...inv("social")} />{e("social")}</div>
      <div className="adm-savebar"><button className="btn" type="submit" disabled={pending} aria-busy={pending}>{pending ? "Saving..." : "Save settings"}</button></div>
    </form>
  );
}
