import { describe, expect, it } from "vitest";
import { can } from "@/lib/permissions";
import { canDelete, canTransition } from "@/lib/leads";
import { FILE_RULES, ruleFor, safeFilename } from "@/lib/files";
import { checkEnv } from "@/lib/server/env";
import { industryData, projectData, serviceData, settingsSchema } from "@/lib/content/schemas";
import { services } from "@/content/services";
import { industries } from "@/content/industries";
import { projects } from "@/content/misc";
import { adminNewLead, clientConfirmation } from "@/lib/server/email/templates";

describe("permissions", () => {
  it("admins can do everything", () => expect(can("admin", "users.manage")).toBe(true));
  it("editors manage content and leads but not users, settings or deletes", () => {
    expect(can("editor", "content.edit")).toBe(true);
    expect(can("editor", "leads.update")).toBe(true);
    expect(can("editor", "leads.delete")).toBe(false);
    expect(can("editor", "users.manage")).toBe(false);
    expect(can("editor", "settings.edit")).toBe(false);
    expect(can("editor", "audit.read")).toBe(false);
  });
  it("unknown roles get nothing", () => expect(can("guest", "leads.read")).toBe(false));
});

describe("lead status rules", () => {
  it("allows normal pipeline moves", () => expect(canTransition("NEW", "CONTACTED")).toBe(true));
  it("does not allow a no-op", () => expect(canTransition("WON", "WON")).toBe(false));
  it("spam can only be restored or archived", () => {
    expect(canTransition("SPAM", "NEW")).toBe(true);
    expect(canTransition("SPAM", "ARCHIVED")).toBe(true);
    expect(canTransition("SPAM", "WON")).toBe(false);
  });
  it("only closed leads can be deleted", () => {
    expect(canDelete("NEW")).toBe(false);
    expect(canDelete("LOST")).toBe(true);
    expect(canDelete("SPAM")).toBe(true);
  });
});

describe("file checks", () => {
  const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);
  it("recognises real signatures", () => {
    expect(ruleFor("a.pdf")!.magic(new TextEncoder().encode("%PDF-1.7 ..."))).toBe(true);
    expect(ruleFor("a.png")!.magic(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe(true);
    expect(ruleFor("a.jpg")!.magic(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe(true);
  });
  it("rejects a file whose content does not match its name", () => {
    expect(ruleFor("a.pdf")!.magic(new TextEncoder().encode("<script>alert(1)</script>"))).toBe(false);
    expect(ruleFor("a.png")!.magic(bytes(0xff, 0xd8, 0xff))).toBe(false);
  });
  it("has no rule for risky types", () => {
    for (const n of ["a.exe", "a.svg", "a.html", "a.js", "a"]) expect(ruleFor(n)).toBeUndefined();
    expect(FILE_RULES.some((r) => r.ext === ".svg")).toBe(false);
  });
  it("makes filenames safe", () => {
    expect(safeFilename("../../etc/passwd.pdf")).toBe("etc-passwd.pdf");
    expect(safeFilename("Brief (final) v2.PDF")).toBe("Brief-final-v2.pdf");
    expect(safeFilename(".pdf")).toBe("file.pdf");
  });
});

describe("environment check", () => {
  it("passes with nothing configured", () => expect(checkEnv({})).toEqual([]));
  it("needs the auth secret with a database", () => expect(checkEnv({ DATABASE_URL: "postgres://x" }).join()).toMatch(/BETTER_AUTH_SECRET/));
  it("flags half-configured groups", () => expect(checkEnv({ RESEND_API_KEY: "k" }).join()).toMatch(/MAIL_FROM/));
  it("flags secrets in public variables", () => expect(checkEnv({ NEXT_PUBLIC_STRIPE_SECRET: "x" }).join()).toMatch(/NEXT_PUBLIC_STRIPE_SECRET/));
});

describe("content schemas", () => {
  it("accept all built-in content (so import never fails)", () => {
    /* eslint-disable @typescript-eslint/no-unused-vars */
    for (const { slug: _s, title: _t, faqs: _f, ...d } of services) expect(serviceData.safeParse(d).success).toBe(true);
    for (const { slug: _s, title: _t, ...d } of industries) expect(industryData.safeParse(d).success).toBe(true);
    for (const { slug: _s, title: _t, isDemo: _i, featured: _f, ...d } of projects) expect(projectData.safeParse(d).success).toBe(true);
    /* eslint-enable @typescript-eslint/no-unused-vars */
  });
  it("rejects unsafe settings links", () => {
    const base = { email: "a@b.co", phoneDisplay: "", phoneHref: "", showPhone: false, whatsapp: "", location: "", hours: "", foundedYear: null, showFounded: false, bookingUrl: "", legalName: "", postalAddress: "", social: [] };
    expect(settingsSchema.safeParse(base).success).toBe(true);
    expect(settingsSchema.safeParse({ ...base, bookingUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...base, whatsapp: "https://evil.example" }).success).toBe(false);
  });
});

describe("email templates", () => {
  const lead = { id: "1", fullName: "<b>Ali</b> Khan", email: "a@example.com", country: "PK", service: "Web", industry: "Health", kind: "New", budget: "x", timeline: "y", description: "<script>x</script>" };
  it("escape user input in HTML and include a plain-text version", () => {
    const m = adminNewLead(lead, "https://qubexion.com/admin/leads/1");
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.text).toContain("<script>x</script>");
    expect(clientConfirmation(lead).html).not.toContain("<b>Ali</b>");
  });
});
