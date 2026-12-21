import { z } from "zod";

// Shared by the browser form and the API, so both validate the same way.
export const BUDGETS = ["Under $5,000", "$5,000 to $15,000", "$15,000 to $50,000", "Over $50,000", "Not sure yet"] as const;
export const TIMELINES = ["As soon as possible", "Within 3 months", "3 to 6 months", "Just exploring"] as const;
export const KINDS = ["New project", "Improve an existing system"] as const;

export const ATTACH = {
  maxFiles: 3,
  maxBytes: 10 * 1024 * 1024,
  ext: [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"],
};

export const contactStep = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.email("Please enter a valid email address.").max(200),
  phone: z.string().trim().max(30).regex(/^[+()\d\s-]*$/, "Use digits, spaces, + or - only.").optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  country: z.string().trim().min(2, "Please enter your country.").max(80),
});

export const projectStep = z.object({
  service: z.string().min(1, "Please choose a service."),
  industry: z.string().min(1, "Please choose an industry."),
  description: z.string().trim().min(30, "Please describe the project in at least 30 characters.").max(5000),
  kind: z.enum(KINDS, { error: "Please choose one." }),
  budget: z.enum(BUDGETS, { error: "Please choose a budget range." }),
  timeline: z.enum(TIMELINES, { error: "Please choose a timeline." }),
});

export const finalStep = z.object({
  consent: z.literal(true, { error: "Please agree so we can reply to your inquiry." }),
  website: z.string().max(0).optional(), // honeypot, must stay empty
});

export const leadSchema = contactStep.and(projectStep).and(finalStep);
export type LeadInput = z.infer<typeof leadSchema>;
