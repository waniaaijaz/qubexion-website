import type { Metadata } from "next";
import { PageHero } from "@/components/site/Bits";
import { ContactForm } from "@/components/site/ContactForm";
import { getFaqs, getIndustries, getServices, getSettings } from "@/lib/content/repo";
import { Faq } from "@/components/site/Bits";

export const metadata: Metadata = { title: "Contact", description: "Start a project inquiry or book a call with a Qubexion engineer.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const [services, industries, site, faqs] = await Promise.all([getServices(), getIndustries(), getSettings(), getFaqs("contact")]);
  return (
    <>
      <PageHero crumbs={[{ label: "Contact" }]} title="Start a project inquiry" lede="Three short steps. An engineer reads every inquiry and replies within one working day." />
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <div className="split">
          <div style={{ order: 2 }}>
            <ContactForm services={services.map(({ slug, title }) => ({ slug, title }))} industries={industries.map(({ slug, title }) => ({ slug, title }))} email={site.email} uploads={process.env.NEXT_PUBLIC_UPLOADS_ENABLED === "true"} />
          </div>
          <aside style={{ order: 1 }} aria-label="Other ways to reach us">
            <div id="book" className="cell" style={{ paddingTop: 0, borderTop: 0, scrollMarginTop: 96 }}>
              <h2 className="h3">Book a call</h2>
              {site.bookingUrl ? (
                <p><a className="btn" href={site.bookingUrl} target="_blank" rel="noopener noreferrer" data-track="Booking click">Choose a time</a></p>
              ) : (
                <p>Online booking is not connected yet. Email us with two or three times that suit you and we will send an invite.</p>
              )}
            </div>
            <dl style={{ margin: 0 }}>
              <div className="cell"><dt className="label">Email</dt><dd style={{ margin: "6px 0 0" }}><a className="link" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
              {((site.showPhone && site.phoneHref) || site.whatsapp) && <div className="cell"><dt className="label">Phone and WhatsApp</dt><dd style={{ margin: "6px 0 0" }}>{site.showPhone && site.phoneHref && <a className="link" href={site.phoneHref}>{site.phoneDisplay}</a>}{site.showPhone && site.phoneHref && site.whatsapp && " · "}{site.whatsapp && <a className="link" href={site.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</dd></div>}
              <div className="cell"><dt className="label">Hours</dt><dd style={{ margin: "6px 0 0" }}>{site.hours}</dd></div>
              <div className="cell"><dt className="label">Location</dt><dd style={{ margin: "6px 0 0" }}>{site.location}</dd></div>
            </dl>
          </aside>
        </div>
      </section>
      {faqs.length > 0 && <Faq items={faqs} title="Common questions" />}
    </>
  );
}
