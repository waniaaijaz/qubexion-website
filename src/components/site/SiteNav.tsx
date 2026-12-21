import { Suspense } from "react";
import { Header, HeaderView } from "./Header";
import { getIndustries, getServices } from "@/lib/content/repo";

// Server wrapper: loads the menu items (from the CMS when it is in use) for the client header.
export async function SiteNav() {
  const [services, industries] = await Promise.all([getServices(), getIndustries()]);
  const items = { services: services.map(({ slug, title }) => ({ slug, title })), industries: industries.map(({ slug, title }) => ({ slug, title })) };
  return (
    <Suspense fallback={<HeaderView {...items} path={null} />}>
      <Header {...items} />
    </Suspense>
  );
}
