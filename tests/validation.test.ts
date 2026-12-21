import { describe, expect, it } from "vitest";
import { leadSchema } from "@/lib/validation/lead";
import { csvCell } from "@/lib/csv";

const goodLead = {
  fullName: "Test Person", email: "test@example.com", phone: "", company: "", country: "Pakistan",
  service: "Web development", industry: "Healthcare", description: "We need a booking system for three clinics with reminders.",
  kind: "New project", budget: "Not sure yet", timeline: "Within 3 months", consent: true,
};

describe("lead schema", () => {
  it("accepts a complete inquiry", () => expect(leadSchema.safeParse(goodLead).success).toBe(true));
  it("rejects a short description", () => expect(leadSchema.safeParse({ ...goodLead, description: "too short" }).success).toBe(false));
  it("rejects a bad email", () => expect(leadSchema.safeParse({ ...goodLead, email: "nope" }).success).toBe(false));
  it("requires consent", () => expect(leadSchema.safeParse({ ...goodLead, consent: false }).success).toBe(false));
  it("rejects an unknown budget", () => expect(leadSchema.safeParse({ ...goodLead, budget: "A million" }).success).toBe(false));
});

describe("csv cells", () => {
  it("quotes and escapes", () => expect(csvCell('say "hi"')).toBe('"say ""hi"""'));
  it("neutralises formulas", () => expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`));
  it("handles empty values", () => expect(csvCell(null)).toBe('""'));
});
