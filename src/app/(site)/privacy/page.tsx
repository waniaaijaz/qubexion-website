import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";
import { getSettings } from "@/lib/content/repo";

export const metadata: Metadata = { title: "Privacy policy", description: "How Qubexion Tech collects and uses information.", alternates: { canonical: "/privacy" } };

export default async function Privacy() {
  const site = await getSettings();
  const who = site.legalName || "[Company legal name]";
  return (
    <Legal title="Privacy policy" updated="Draft, December 2026">
      <p>This policy explains what information {who} (&quot;Qubexion&quot;, &quot;we&quot;) collects through qubexion.com, why, and what you can ask us to do with it.</p>
      <h2>Information we collect</h2>
      <ul>
        <li>Details you send in the project inquiry form: name, work email, phone number, company, country, project description, budget range, timeline and any files you attach.</li>
        <li>Messages you send us by email or WhatsApp.</li>
        <li>Basic, anonymous usage statistics (pages viewed, referrer, device type) through a privacy-focused analytics tool that does not use cookies. [Confirm the tool once chosen.]</li>
      </ul>
      <h2>Why we collect it</h2>
      <p>We use inquiry details only to reply to you, prepare a proposal and manage our working relationship. We do not sell your information or use it for unrelated marketing.</p>
      <h2>How inquiries are handled</h2>
      <p>Inquiries are stored in our database and visible only to authorised staff. Each access and change is logged.</p>
      <h2>Email communications</h2>
      <p>When you submit an inquiry we send you one confirmation email. Further emails relate to your inquiry. You can ask us to stop at any time.</p>
      <h2>File uploads</h2>
      <p>Files you attach are stored in private storage, checked for type and size, and available only to authorised staff through short-lived links.</p>
      <h2>Data retention</h2>
      <p>[Set a period, for example: inquiries that do not become projects are deleted after 24 months.] Project records are kept for as long as the contract and law require.</p>
      <h2>Third-party services</h2>
      <p>[List the providers actually used, for example: hosting, database, email delivery (Resend), file storage, spam protection (Cloudflare Turnstile), analytics (Plausible) and booking (Calendly), with the country where each processes data.]</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete the information we hold about you, or object to how we use it. We will respond within 30 days.</p>
      <h2>Contact for privacy questions</h2>
      <p>Email <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.{site.postalAddress ? ` Post: ${site.postalAddress}.` : " [Add postal address.]"}</p>
    </Legal>
  );
}
