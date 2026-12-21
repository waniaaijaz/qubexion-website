import "server-only";
import { Resend } from "resend";
import { site } from "@/config/site";

type LeadMail = { id: string; fullName: string; email: string; company?: string | null; country: string; service: string; industry: string; budget: string; timeline: string; kind: string; description: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Sends the team notification and the customer confirmation. Does nothing (and says so in the log)
// when Resend is not configured. A mail failure never loses the lead: it is already saved.
export async function sendLeadEmails(lead: LeadMail): Promise<{ sent: boolean }> {
  const key = process.env.RESEND_API_KEY, to = process.env.LEADS_NOTIFY_EMAIL, from = process.env.MAIL_FROM;
  if (!key || !to || !from) {
    console.info("[mail] Resend not configured, skipping emails for lead", lead.id);
    return { sent: false };
  }
  const resend = new Resend(key);
  const admin = `${process.env.BETTER_AUTH_URL ?? site.url}/admin/leads/${lead.id}`;
  const rows: [string, string][] = [["Name", lead.fullName], ["Email", lead.email], ["Company", lead.company ?? ""], ["Country", lead.country], ["Service", lead.service], ["Industry", lead.industry], ["Type", lead.kind], ["Budget", lead.budget], ["Timeline", lead.timeline]];
  const table = rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4F5A63">${k}</td><td>${esc(v)}</td></tr>`).join("");
  try {
    await resend.emails.send({
      from, to, replyTo: lead.email,
      subject: `New inquiry: ${lead.fullName} (${lead.service})`,
      html: `<table>${table}</table><p style="white-space:pre-wrap">${esc(lead.description)}</p><p><a href="${admin}">Open in admin</a></p>`,
    });
    await resend.emails.send({
      from, to: lead.email, replyTo: to,
      subject: "We received your inquiry",
      html: `<p>Hi ${esc(lead.fullName.split(" ")[0])},</p><p>Thank you for writing to ${esc(site.name)}. An engineer will read your inquiry and reply within one working day.</p><p>${esc(site.name)}</p>`,
    });
    return { sent: true };
  } catch (e) {
    console.error("[mail] send failed for lead", lead.id, e);
    return { sent: false };
  }
}
