import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getIndustries, getPosts, getProjects, getServices } from "@/lib/content/repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, industries, projects, posts] = await Promise.all([getServices(), getIndustries(), getProjects(), getPosts()]);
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
