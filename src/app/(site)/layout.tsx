import { Suspense } from "react";
import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";
import { SiteMotion } from "@/components/site/SiteMotion";
import { TrackClicks } from "@/components/site/TrackClicks";

// Public website chrome. The admin area has its own layout.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <SiteNav />
      <main id="main">{children}</main>
      <Footer />
      <Suspense fallback={null}><SiteMotion /></Suspense>
      <TrackClicks />
    </>
  );
}
