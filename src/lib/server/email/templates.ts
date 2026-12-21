import { site } from "@/config/site";

// Email templates. Each returns subject, HTML and plain text. All values are escaped.
export type Mail = { subject: string; html: string; text: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const wrap = (body: string) => `<!doctype html><html><body style="margin:0;padding:24px;background:#f2f4f6;font:16px/1.5 Arial,sans-serif;color:#0e0f11"><div style="max-width:560px;margin:0 auto;background:#fff;padding:28px;border:1px solid #c9cfd4">${body}<p style="margin-top:28px;color:#4f5a63;font-size:13px">${esc(site.name)} · ${esc(site.url.replace("https://", ""))}</p></div></body></html>`;
const table = (rows: [string, string][]) => `<table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#4f5a63;vertical-align:top">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>`;
const btn = (href: string, label: string) => `<p style="margin-top:24px"><a href="${esc(href)}" style="display:inline-block;background:#273445;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">${esc(label)}</a></p>`;

export type LeadForMail = { id: string; fullName: string; email: string; phone?: string | null; company?: string | null; country: string; service: string; industry: string; kind: string; budget: string; timeline: string; description: string; attachments?: number };

const leadRows = (l: LeadForMail): [string, string][] => [["Name", l.fullName], ["Email", l.email], ["Phone", l.phone || "Not given"], ["Company", l.company || "Not given"], ["Country", l.country], ["Service", l.service], ["Industry", l.industry], ["Type", l.kind], ["Budget", l.budget], ["Timeline", l.timeline], ["Files", String(l.attachments ?? 0)]];

export function adminNewLead(l: LeadForMail, adminUrl: string): Mail {
  return {
    subject: `New inquiry: ${l.fullName} (${l.service})`,
    html: wrap(`<h1 style="font-size:20px;margin:0 0 16px">New project inquiry</h1>${table(leadRows(l))}<p style="white-space:pre-wrap;margin-top:16px">${esc(l.description)}</p>${btn(adminUrl, "Open in admin")}`),
    text: `New project inquiry\n\n${leadRows(l).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${l.description}\n\nOpen in admin: ${adminUrl}`,
  };
}

export function clientConfirmation(l: LeadForMail): Mail {
  const first = l.fullName.split(" ")[0];
  return {
    subject: "We received your inquiry",
    html: wrap(`<p>Hi ${esc(first)},</p><p>Thank you for writing to ${esc(site.name)}. An engineer will read your inquiry about <b>${esc(l.service.toLowerCase())}</b> and reply within one working day.</p><p>If you have a brief or reference files, reply to this email and attach them.</p><p>${esc(site.name)}</p>`),
    text: `Hi ${first},\n\nThank you for writing to ${site.name}. An engineer will read your inquiry about ${l.service.toLowerCase()} and reply within one working day.\n\nIf you have a brief or reference files, reply to this email and attach them.\n\n${site.name}`,
  };
}

export function assigneeFollowUp(l: { fullName: string; service: string; status: string }, reason: "assigned" | "due", adminUrl: string): Mail {
  const why = reason === "assigned" ? "An inquiry has been assigned to you." : "A follow-up you scheduled is due today.";
  return {
    subject: reason === "assigned" ? `Assigned to you: ${l.fullName}` : `Follow up: ${l.fullName}`,
    html: wrap(`<p>${esc(why)}</p>${table([["Inquiry", l.fullName], ["Service", l.service], ["Status", l.status]])}${btn(adminUrl, "Open inquiry")}`),
    text: `${why}\n\nInquiry: ${l.fullName}\nService: ${l.service}\nStatus: ${l.status}\n\nOpen: ${adminUrl}`,
  };
}

export function passwordReset(name: string, url: string): Mail {
  return {
    subject: "Reset your admin password",
    html: wrap(`<p>Hi ${esc(name)},</p><p>Someone asked to reset the password for your ${esc(site.name)} admin account. The link works for one hour.</p>${btn(url, "Choose a new password")}<p style="color:#4f5a63">If this was not you, ignore this email. Your password stays the same.</p>`),
    text: `Hi ${name},\n\nSomeone asked to reset the password for your ${site.name} admin account. The link works for one hour:\n${url}\n\nIf this was not you, ignore this email.`,
  };
}
