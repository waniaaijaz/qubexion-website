import type { Metadata } from "next";
import { Legal } from "@/components/site/Legal";

export const metadata: Metadata = { title: "Cookie policy", description: "Which cookies and storage qubexion.com uses.", alternates: { canonical: "/cookies" } };

export default function Cookies() {
  return (
    <Legal title="Cookie policy" updated="Draft, December 2026">
      <p>The public website does not use advertising or tracking cookies, so it does not show a cookie banner.</p>
      <h2>What the site stores</h2>
      <ul>
        <li><b>Session storage, &quot;qx-intro&quot;:</b> remembers that you have seen the opening animation in this browser tab. Deleted when the tab closes.</li>
        <li><b>Session storage, &quot;qx-inquiry-draft&quot;:</b> keeps your inquiry form answers so they are not lost if sending fails. Deleted when the tab closes or the inquiry is sent.</li>
        <li><b>Admin area only:</b> a secure session cookie for signed-in staff. Strictly necessary.</li>
      </ul>
      <h2>Analytics</h2>
      <p>We plan to use a cookie-free analytics tool. If a tool that needs consent is ever added, a preference control will be added here before it is switched on.</p>
      <h2>Third-party embeds</h2>
      <p>If online booking (for example Calendly) is embedded, that provider may set its own cookies when you open it. [Review once connected.]</p>
    </Legal>
  );
}
