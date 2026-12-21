// Company facts shown on the site. Items marked `confirm` still need the owner's confirmation
// before launch. In Phase 3 these move into the SiteSetting table and become editable in /admin.
export const site = {
  name: "Qubexion Tech",
  shortName: "Qubexion",
  url: "https://qubexion.com",
  description:
    "Qubexion Tech is a software studio in Pakistan. We build custom software, web and mobile apps, AI tools and cloud systems shaped around how your business already works.",
  email: "info@qubexion.com",
  phone: { display: "+92 333 3948018", href: "tel:+923333948018", confirm: true },
  whatsapp: "https://wa.me/923333948018",
  location: "Pakistan, working with clients remotely",
  hours: "Monday to Friday, 10 am to 7 pm PKT",
  founded: { year: 2019, confirm: true },
  projectsDelivered: { value: "100+", confirm: true },
  bookingUrl: "", // Calendly link goes here in Phase 5. Empty means "not configured".
  legalName: "", // Needed for the privacy policy and terms.
  social: [] as { label: string; href: string }[],
};

export const nav = {
  services: "/services",
  industries: "/industries",
  work: "/work",
  about: "/about",
  insights: "/insights",
  contact: "/contact",
};
