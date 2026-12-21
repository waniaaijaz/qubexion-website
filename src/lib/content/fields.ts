// Field layouts for the CMS editor. Shared by the editor (browser) and the save action (server).
// `name` is a dotted path into the saved object, e.g. "data.example.title".

export type Option = { value: string; label: string };
export type Field =
  | { kind: "text" | "textarea" | "markdown" | "number" | "datetime"; name: string; label: string; hint?: string; required?: boolean; max?: number }
  | { kind: "checkbox"; name: string; label: string; hint?: string }
  | { kind: "select"; name: string; label: string; options: Option[] | OptionSource; hint?: string; empty?: string }
  | { kind: "multi"; name: string; label: string; options: Option[] | OptionSource; hint?: string }
  | { kind: "lines"; name: string; label: string; hint?: string }
  | { kind: "pairs"; name: string; label: string; hint?: string; a?: string; b?: string }
  | { kind: "table"; name: string; label: string; hint?: string; cols?: number }
  | { kind: "media"; name: string; label: string; hint?: string; multiple?: boolean };

export type OptionSource = "services" | "industries" | "faqScopes" | "categories";
export type ContentType = "services" | "industries" | "projects" | "posts" | "faqs" | "testimonials";

export const STATUS_OPTIONS: Option[] = [
  { value: "DRAFT", label: "Draft (hidden)" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived (hidden)" },
];

const head: Field[] = [
  { kind: "text", name: "title", label: "Title", required: true, max: 120 },
  { kind: "text", name: "slug", label: "URL slug", required: true, max: 80, hint: "Lowercase words joined by dashes. Changing it changes the page address." },
  { kind: "select", name: "status", label: "Status", options: STATUS_OPTIONS },
  { kind: "number", name: "sortOrder", label: "Order in lists", hint: "Lower numbers come first." },
];
const seoFields: Field[] = [
  { kind: "text", name: "seoTitle", label: "SEO title", max: 70, hint: "Optional. Up to 70 characters. Defaults to the title." },
  { kind: "textarea", name: "seoDescription", label: "SEO description", max: 170, hint: "Optional. Up to 170 characters. Defaults to the summary." },
];

export const CONTENT: Record<ContentType, { label: string; singular: string; publicPath?: string; fields: Field[] }> = {
  services: {
    label: "Services", singular: "service", publicPath: "/services/",
    fields: [
      ...head,
      { kind: "textarea", name: "data.short", label: "Summary", required: true, hint: "One sentence, shown in lists." },
      { kind: "text", name: "data.headline", label: "Page headline", required: true },
      { kind: "textarea", name: "data.intro", label: "Introduction", required: true },
      { kind: "lines", name: "data.problems", label: "Problems this solves", hint: "One per line." },
      { kind: "pairs", name: "data.solutions", label: "What we build", a: "Title", b: "Description" },
      { kind: "lines", name: "data.deliverables", label: "What you receive", hint: "One per line." },
      { kind: "lines", name: "data.technologies", label: "Technologies", hint: "One per line." },
      { kind: "multi", name: "data.related", label: "Related services", options: "services" },
      { kind: "text", name: "data.example.title", label: "Example screen title", required: true },
      { kind: "table", name: "data.example.rows", label: "Example screen rows", cols: 2, hint: "One row per line: Part | What it shows" },
      ...seoFields,
    ],
  },
  industries: {
    label: "Industries", singular: "industry", publicPath: "/industries/",
    fields: [
      ...head,
      { kind: "textarea", name: "data.short", label: "Summary", required: true },
      { kind: "textarea", name: "data.overview", label: "Overview", required: true },
      { kind: "lines", name: "data.challenges", label: "Common challenges", hint: "One per line." },
      { kind: "pairs", name: "data.solutions", label: "Software we build", a: "Title", b: "Description" },
      { kind: "text", name: "data.screen.title", label: "Example screen title", required: true },
      { kind: "lines", name: "data.screen.fields", label: "Example screen fields", hint: "One per line." },
      { kind: "lines", name: "data.considerations", label: "Technology considerations", hint: "One per line." },
      { kind: "multi", name: "data.services", label: "Relevant services", options: "services" },
      ...seoFields,
    ],
  },
  projects: {
    label: "Projects", singular: "project", publicPath: "/work/",
    fields: [
      ...head,
      { kind: "checkbox", name: "isDemo", label: "Demonstration project", hint: "Keep ticked unless this is real client work. The page then says it is a demonstration." },
      { kind: "checkbox", name: "featured", label: "Featured", hint: "Shown first." },
      { kind: "text", name: "clientName", label: "Client name", max: 120, hint: "Only with the client's written permission. Leave empty otherwise." },
      { kind: "select", name: "data.industry", label: "Industry", options: "industries" },
      { kind: "multi", name: "data.services", label: "Services", options: "services" },
      { kind: "textarea", name: "data.overview", label: "Overview", required: true },
      { kind: "textarea", name: "data.problem", label: "Business problem", required: true },
      { kind: "textarea", name: "data.solution", label: "Solution", required: true },
      { kind: "lines", name: "data.architecture", label: "Architecture", hint: "One part per line." },
      { kind: "lines", name: "data.stack", label: "Technology stack", hint: "One per line." },
      { kind: "textarea", name: "data.challenges", label: "Challenges", required: true },
      { kind: "textarea", name: "data.outcome", label: "Outcome", required: true, hint: "Only verified results. For demonstrations, say that no results are claimed." },
      { kind: "text", name: "data.screen.title", label: "Example table title", required: true },
      { kind: "lines", name: "data.screen.columns", label: "Example table columns", hint: "One per line." },
      { kind: "table", name: "data.screen.rows", label: "Example table rows", hint: "One row per line, cells separated by |. Use sample data only." },
      { kind: "media", name: "images", label: "Screenshots", multiple: true, hint: "Images from the media library, in the order shown." },
      ...seoFields,
    ],
  },
  posts: {
    label: "Blog", singular: "article", publicPath: "/insights/",
    fields: [
      ...head.filter((f) => f.name !== "sortOrder"),
      { kind: "datetime", name: "publishAt", label: "Publish date and time", hint: "With status Published, the article appears from this time (your local time). Empty means now." },
      { kind: "textarea", name: "excerpt", label: "Summary", required: true, max: 300 },
      { kind: "markdown", name: "body", label: "Article", required: true, hint: "Markdown: blank line between paragraphs, ## for headings, - for lists, [text](https://link) for links." },
      { kind: "text", name: "authorName", label: "Author", required: true, max: 120 },
      { kind: "text", name: "category", label: "Category", required: true, max: 60 },
      { kind: "lines", name: "tags", label: "Tags", hint: "One per line." },
      { kind: "media", name: "coverId", label: "Cover image", hint: "Optional." },
      ...seoFields,
    ],
  },
  faqs: {
    label: "FAQs", singular: "question",
    fields: [
      { kind: "text", name: "question", label: "Question", required: true, max: 300 },
      { kind: "textarea", name: "answer", label: "Answer", required: true, max: 2000 },
      { kind: "select", name: "scope", label: "Shown on", options: "faqScopes" },
      { kind: "select", name: "status", label: "Status", options: STATUS_OPTIONS },
      { kind: "number", name: "sortOrder", label: "Order" },
    ],
  },
  testimonials: {
    label: "Testimonials", singular: "testimonial",
    fields: [
      { kind: "textarea", name: "quote", label: "Quote", required: true, max: 1000 },
      { kind: "text", name: "name", label: "Name", required: true, max: 120 },
      { kind: "text", name: "role", label: "Role", max: 120 },
      { kind: "text", name: "company", label: "Company", max: 120 },
      { kind: "checkbox", name: "verified", label: "Verified", hint: "Tick only if the person approved this exact quote for the website. Unverified testimonials are never shown." },
      { kind: "select", name: "status", label: "Status", options: STATUS_OPTIONS },
      { kind: "number", name: "sortOrder", label: "Order" },
    ],
  },
};

export const isContentType = (v: string): v is ContentType => v in CONTENT;

// Dotted-path helpers for the editor and the save action.
export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}
export function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let o = obj;
  for (const k of keys.slice(0, -1)) o = (o[k] ??= {}) as Record<string, unknown>;
  o[keys[keys.length - 1]] = value;
}
