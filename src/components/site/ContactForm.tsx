"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ATTACH, BUDGETS, KINDS, TIMELINES, leadSchema } from "@/lib/validation/lead";

type In = z.input<typeof leadSchema>;
type Out = z.output<typeof leadSchema>;
type Opt = { slug: string; title: string };

const STEPS = ["Contact", "Project", "Files and send"] as const;
const STEP_FIELDS: (keyof In)[][] = [
  ["fullName", "email", "phone", "company", "country"],
  ["service", "industry", "description", "kind", "budget", "timeline"],
  ["consent"],
];
const DRAFT_KEY = "qx-inquiry-draft";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string };

export function ContactForm({ services, industries, email }: { services: Opt[]; industries: Opt[]; email: string }) {
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const headRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  const { register, handleSubmit, trigger, reset, subscribe, setValue, getFieldState, formState: { errors } } = useForm<In, unknown, Out>({
    resolver: zodResolver(leadSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", phone: "", company: "", country: "", service: "", industry: "", description: "", website: "" },
  });

  // Restore a draft and preselect a service from ?service=slug
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) reset({ ...JSON.parse(saved), consent: undefined, website: "" });
    } catch {}
    const s = new URLSearchParams(window.location.search).get("service");
    if (s && services.some((x) => x.slug === s)) setValue("service", s);
  }, [reset, setValue, services]);

  // Keep a draft so nothing is lost if sending fails or the tab reloads
  useEffect(() => {
    return subscribe({ formState: { values: true }, callback: ({ values: v }) => {
      if (!started.current) started.current = true; // analytics "form start" hook goes here in Phase 5
      try {
        const { consent: _c, website: _w, ...rest } = v;
        void _c; void _w;
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
      } catch {}
    } });
  }, [subscribe]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    headRef.current?.focus();
  }, [step]);

  // After a failed step check, fix errors as the user types (not only on blur), so nothing shifts under the cursor.
  const reg = (name: keyof In) => register(name, { onChange: () => { if (getFieldState(name).error) void trigger(name); } });

  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep((s) => s + 1);
  };

  const onFiles = (list: FileList | null) => {
    setFileError("");
    const picked = Array.from(list ?? []);
    const all = [...files, ...picked];
    if (all.length > ATTACH.maxFiles) return setFileError(`You can attach up to ${ATTACH.maxFiles} files.`);
    for (const f of picked) {
      const ext = f.name.slice(f.name.lastIndexOf(".")).toLowerCase();
      if (!ATTACH.ext.includes(ext)) return setFileError(`${f.name}: only ${ATTACH.ext.join(", ")} files are accepted.`);
      if (f.size > ATTACH.maxBytes) return setFileError(`${f.name} is larger than 10 MB.`);
    }
    setFiles(all);
  };

  const onSubmit = async (data: Out) => {
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        sessionStorage.removeItem(DRAFT_KEY);
        setStatus({ kind: "done" });
        return;
      }
      const message = json.error === "not_configured"
        ? "Online inquiries are not connected yet, so your message was not sent. Your answers are saved on this page. Please email us in the meantime."
        : json.error === "validation" ? "Some answers need checking. Please review the steps and try again."
        : "We could not send your inquiry. Your answers are saved. Please try again or email us.";
      setStatus({ kind: "error", message });
    } catch {
      setStatus({ kind: "error", message: "The connection failed. Your answers are saved. Please try again or email us." });
    }
  };

  const err = (name: keyof In) => {
    const e = errors[name];
    return e?.message ? <p className="err" id={`${name}-err`} role="alert">{String(e.message)}</p> : null;
  };
  const a11y = (name: keyof In) => ({ "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-err` : undefined });

  if (status.kind === "done") {
    return (
      <div className="notice" role="status">
        <h2 className="h3">Thank you. Your inquiry has been received.</h2>
        <p className="muted" style={{ margin: "8px 0 0" }}>An engineer will reply within one working day. A confirmation has been sent to your email.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby="form-step-h">
      <ol className="tags" aria-label="Progress" style={{ marginBottom: 24 }}>
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} style={i === step ? { borderColor: "var(--ink)", fontWeight: 600 } : i < step ? { color: "var(--teal-deep)" } : undefined}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      <h2 className="h3" id="form-step-h" tabIndex={-1} ref={headRef} style={{ marginBottom: 24 }}>Step {step + 1} of 3: {STEPS[step]}</h2>

      {/* honeypot: hidden from people, bots fill it */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div style={{ display: step === 0 ? "grid" : "none", gap: 20 }}>
        <div className="field"><label htmlFor="fullName">Full name</label><input id="fullName" className="input" autoComplete="name" {...reg("fullName")} {...a11y("fullName")} />{err("fullName")}</div>
        <div className="field"><label htmlFor="email">Work email</label><input id="email" type="email" className="input" autoComplete="email" {...reg("email")} {...a11y("email")} />{err("email")}</div>
        <div className="field"><label htmlFor="phone">Phone number <span className="hint">(optional)</span></label><input id="phone" type="tel" className="input" autoComplete="tel" {...reg("phone")} {...a11y("phone")} />{err("phone")}</div>
        <div className="field"><label htmlFor="company">Company name <span className="hint">(optional)</span></label><input id="company" className="input" autoComplete="organization" {...reg("company")} {...a11y("company")} />{err("company")}</div>
        <div className="field"><label htmlFor="country">Country</label><input id="country" className="input" autoComplete="country-name" {...reg("country")} {...a11y("country")} />{err("country")}</div>
      </div>

      <div style={{ display: step === 1 ? "grid" : "none", gap: 20 }}>
        <div className="field"><label htmlFor="service">Service you need</label>
          <select id="service" className="select" {...reg("service")} {...a11y("service")}><option value="">Choose a service</option>{services.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}<option value="not-sure">Not sure yet</option></select>{err("service")}</div>
        <div className="field"><label htmlFor="industry">Industry</label>
          <select id="industry" className="select" {...reg("industry")} {...a11y("industry")}><option value="">Choose an industry</option>{industries.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}<option value="other">Other</option></select>{err("industry")}</div>
        <div className="field"><label htmlFor="description">What should the software do?</label>
          <p className="hint" id="description-hint">Describe how the work is done today and what you would like to change.</p>
          <textarea id="description" className="textarea" {...reg("description")} aria-invalid={errors.description ? true : undefined} aria-describedby={`description-hint${errors.description ? " description-err" : ""}`} />{err("description")}</div>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Is this new or an existing system?</legend>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 6 }}>
            {KINDS.map((k) => <label key={k} style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44, fontWeight: 400 }}><input type="radio" value={k} {...reg("kind")} />{k}</label>)}
          </div>{err("kind")}
        </fieldset>
        <div className="field"><label htmlFor="budget">Estimated budget</label>
          <select id="budget" className="select" {...reg("budget")} {...a11y("budget")}><option value="">Choose a range</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select>{err("budget")}</div>
        <div className="field"><label htmlFor="timeline">Expected timeline</label>
          <select id="timeline" className="select" {...reg("timeline")} {...a11y("timeline")}><option value="">Choose a timeline</option>{TIMELINES.map((b) => <option key={b}>{b}</option>)}</select>{err("timeline")}</div>
      </div>

      <div style={{ display: step === 2 ? "grid" : "none", gap: 20 }}>
        <div className="field">
          <label htmlFor="files">Project brief, requirements or reference files <span className="hint">(optional)</span></label>
          <p className="hint" id="files-hint">Up to 3 files, 10 MB each. PDF, Word, PNG or JPG.</p>
          <input id="files" type="file" multiple accept={ATTACH.ext.join(",")} aria-describedby="files-hint" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} style={{ minHeight: 44 }} />
          {fileError && <p className="err" role="alert">{fileError}</p>}
          {files.length > 0 && (
            <ul className="plain" style={{ marginTop: 8 }}>
              {files.map((f, i) => (
                <li key={f.name + i} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <span>{f.name} <span className="hint">({(f.size / 1024 / 1024).toFixed(1)} MB)</span></span>
                  <button type="button" className="link" style={{ background: "none", border: 0, cursor: "pointer", font: "inherit", minHeight: 44 }} onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          <p className="hint">File upload is connected in the backend phase. Files are listed here but not sent yet.</p>
        </div>
        <label style={{ display: "flex", gap: 12, alignItems: "flex-start", fontWeight: 400 }}>
          <input type="checkbox" style={{ marginTop: 6, width: 18, height: 18 }} {...reg("consent")} {...a11y("consent")} />
          <span>I agree that Qubexion Tech may store these details to reply to my inquiry, as described in the <Link className="link" href="/privacy">privacy policy</Link>.</span>
        </label>
        {err("consent")}
        <p className="hint">Spam protection (Cloudflare Turnstile) is added in the integrations phase.</p>
      </div>

      {status.kind === "error" && (
        <div className="notice bad" role="alert" style={{ marginTop: 24 }}>
          <p style={{ margin: 0 }}>{status.message}</p>
          <p style={{ margin: "8px 0 0" }}><a className="link" href={`mailto:${email}`}>{email}</a></p>
        </div>
      )}

      <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
        {step > 0 && <button type="button" className="btn btn-line" onClick={() => setStep(step - 1)}>Back</button>}
        {step < 2 && <button type="button" className="btn" onClick={next}>Continue</button>}
        {step === 2 && <button type="submit" className="btn" disabled={status.kind === "sending"} aria-busy={status.kind === "sending"}>{status.kind === "sending" ? "Sending..." : "Send inquiry"}</button>}
      </div>
    </form>
  );
}
