import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { services } from "@/content/services";
import { industries } from "@/content/industries";
import { posts, projects } from "@/content/misc";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  const pages = ["", "/services", "/industries", "/work", "/about", "/process", "/technology", "/insights", "/contact", "/privacy", "/terms", "/cookies"];
  return [
    ...pages.map((p) => ({ url: u(p) })),
    ...services.map((s) => ({ url: u(`/services/${s.slug}`) })),
    ...industries.map((s) => ({ url: u(`/industries/${s.slug}`) })),
    ...projects.map((s) => ({ url: u(`/work/${s.slug}`) })),
    ...posts.map((s) => ({ url: u(`/insights/${s.slug}`), lastModified: s.date })),
  ];
}
