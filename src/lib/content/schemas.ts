import { z } from "zod";

// Zod schemas for CMS content. The `data` JSON column of each content table is checked
// against these on every save, so the public pages always get the shape they expect.

const line = z.string().trim().min(1).max(400);
const para = z.string().trim().min(1).max(2000);
const lines = z.array(line).max(30);
const titleText = z.array(z.object({ title: line, text: para })).max(20);
export const slug = z.string().trim().toLowerCase().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes.");

export const seo = z.object({
  seoTitle: z.string().trim().max(70).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(170).optional().or(z.literal("")),
});

export const serviceData = z.object({
  short: para,
  headline: line,
  intro: para,
  problems: lines,
  solutions: titleText,
  deliverables: lines,
  technologies: z.array(z.string().trim().min(1).max(60)).max(30),
  related: z.array(slug).max(6),
  example: z.object({ title: line, rows: z.array(z.tuple([line, line])).max(10) }),
});

export const industryData = z.object({
  short: para,
  overview: para,
  challenges: lines,
  solutions: titleText,
  screen: z.object({ title: line, fields: lines }),
  considerations: lines,
  services: z.array(slug).max(10),
});

export const projectData = z.object({
  industry: slug,
  services: z.array(slug).max(10),
  overview: para,
  problem: para,
  solution: para,
  architecture: lines,
  stack: z.array(z.string().trim().min(1).max(60)).max(30),
  challenges: para,
  outcome: para,
  screen: z.object({ title: line, columns: z.array(line).max(8), rows: z.array(z.array(z.string().max(120))).max(12) }),
});

export const settingsSchema = z.object({
  email: z.email().max(200),
  phoneDisplay: z.string().trim().max(40),
  phoneHref: z.string().trim().max(60).regex(/^(tel:\+?[\d]+)?$/, "Use tel:+923001234567 or leave empty."),
  showPhone: z.boolean(),
  whatsapp: z.string().trim().max(200).regex(/^(https:\/\/wa\.me\/\d+)?$/, "Use https://wa.me/<number> or leave empty."),
  location: z.string().trim().max(200),
  hours: z.string().trim().max(200),
  foundedYear: z.number().int().min(1990).max(2100).nullable(),
  showFounded: z.boolean(),
  bookingUrl: z.string().trim().max(300).regex(/^(https:\/\/\S+)?$/, "Use an https:// link or leave empty."),
  legalName: z.string().trim().max(200),
  postalAddress: z.string().trim().max(400),
  social: z.array(z.object({ label: z.string().trim().min(1).max(40), href: z.url().max(300) })).max(8),
});
export type Settings = z.infer<typeof settingsSchema>;
