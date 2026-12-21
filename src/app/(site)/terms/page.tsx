import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";
import { getSettings } from "@/lib/content/repo";

export const metadata: Metadata = { title: "Terms and conditions", description: "Terms for using the Qubexion Tech website.", alternates: { canonical: "/terms" } };

export default async function Terms() {
  const site = await getSettings();
  const who = site.legalName || "[Company legal name]";
  return (
    <Legal title="Terms and conditions" updated="Draft, December 2026">
      <p>These terms cover your use of qubexion.com, operated by {who}. Work we do for clients is governed by a separate signed agreement.</p>
      <h2>Use of the website</h2>
      <p>You may browse the site and contact us for business purposes. Do not try to break, overload or gain unauthorised access to the site or its systems.</p>
      <h2>Content</h2>
      <p>Text, design and the Qubexion name and logo belong to Qubexion. Demonstration projects on this site are examples and do not describe client work.</p>
      <h2>No professional advice</h2>
      <p>Articles on this site are general information. They are not advice for your specific situation.</p>
      <h2>Inquiries</h2>
      <p>Sending an inquiry does not create a contract. Estimates are not binding until agreed in writing.</p>
      <h2>Liability</h2>
      <p>[To be drafted by legal counsel.]</p>
      <h2>Governing law</h2>
      <p>[To be confirmed by legal counsel, for example the laws of Pakistan and the courts of a named city.]</p>
      <h2>Contact</h2>
      <p><a className="link" href={`mailto:${site.email}`}>{site.email}</a></p>
    </Legal>
  );
}
