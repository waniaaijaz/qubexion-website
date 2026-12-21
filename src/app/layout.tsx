import type { Metadata, Viewport } from "next";
import { Newsreader, Hanken_Grotesk, Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SiteMotion } from "@/components/site/SiteMotion";
import { site } from "@/config/site";

const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", weight: ["400", "500"], style: ["normal", "italic"] });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Qubexion Tech | Custom software built around how you work", template: "%s | Qubexion Tech" },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, url: site.url, title: "Qubexion Tech", description: site.description, locale: "en_US" },
  twitter: { card: "summary_large_image", title: "Qubexion Tech", description: site.description },
  icons: { icon: "/brand/icon.svg", apple: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: "#f2f4f6" };

const orgLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url, logo: `${site.url}/brand/icon.png`, email: site.email, address: { "@type": "PostalAddress", addressCountry: "PK" } },
    { "@type": "WebSite", "@id": `${site.url}/#site`, url: site.url, name: site.name, publisher: { "@id": `${site.url}/#org` } },
  ],
};

// Runs before paint: decides whether the home intro plays (first visit this session, motion allowed).
const introScript = `try{if(location.pathname==="/"&&!sessionStorage.getItem("qx-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${hanken.variable} ${geist.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <SiteMotion />
      </body>
    </html>
  );
}
