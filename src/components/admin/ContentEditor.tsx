"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { getPath, setPath, type ContentType, type Field, type Option, type OptionSource } from "@/lib/content/fields";

export type MediaOption = { id: string; label: string; src: string };
export type SaveResult = { ok: true; id: string } | { ok: false; error: string; fields?: Record<string, string> };

type Props = {
  saved?: boolean;
  type: ContentType;
  id: string | null;
  fields: Field[];
  initial: Record<string, unknown>;
  options: Record<OptionSource, Option[]>;
  media: MediaOption[];
  save: (type: ContentType, id: string | null, values: Record<string, unknown>) => Promise<SaveResult>;
  publicHref?: string | null;
};

const toLines = (v: unknown) => (Array.isArray(v) ? v.join("\n") : "");
const fromLines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const toTable = (v: unknown) => (Array.isArray(v) ? v.map((r) => (Array.isArray(r) ? r.join(" | ") : "")).join("\n") : "");
const fromTable = (s: string) => fromLines(s).map((l) => l.split("|").map((c) => c.trim()));

// Generic form for every CMS content type, laid out from the field list in src/lib/content/fields.ts.
export function ContentEditor({ type, id, fields, initial, options, media, save, publicHref, saved }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const v = structuredClone(initial);
    // Show stored UTC times in the editor's local time.
    for (const f of fields) {
      const t = f.kind === "datetime" ? getPath(v, f.name) : null;
      if (typeof t === "string" && t.endsWith("Z")) {
        const d = new Date(t);
        setPath(v, f.name, new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16));
      }
    }
    return v;
  });
  // Line-based fields keep their raw text while typing, so blank lines are not swallowed mid-edit.
  const [raw, setRaw] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.filter((f) => f.kind === "lines" || f.kind === "table").map((f) => [f.name, f.kind === "table" ? toTable(getPath(initial, f.name)) : toLines(getPath(initial, f.name))])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: "ok" | "bad"; text: string } | null>(saved ? { kind: "ok", text: "Saved." } : null);
  const [pending, start] = useTransition();

  const set = (name: string, v: unknown) => setValues((prev) => { const next = structuredClone(prev); setPath(next, name, v); return next; });
  const opts = (o: Option[] | OptionSource) => (Array.isArray(o) ? o : options[o] ?? []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const out = structuredClone(values);
    for (const f of fields) {
      if (f.kind === "lines") setPath(out, f.name, fromLines(raw[f.name] ?? ""));
      if (f.kind === "table") setPath(out, f.name, fromTable(raw[f.name] ?? ""));
    }
    if (fields.some((f) => f.kind === "datetime")) out.tzOffset = new Date().getTimezoneOffset();
    setMessage(null);
    start(async () => {
      const r = await save(type, id, out);
      if (r.ok) {
        setErrors({});
        setMessage({ kind: "ok", text: "Saved." });
        // The page re-renders after a save (the site cache is refreshed), so the notice travels in the URL.
        router.replace(`/admin/content/${type}/${r.id}?saved=${Date.now()}`, { scroll: false });
      } else {
        setErrors(r.fields ?? {});
        setMessage({ kind: "bad", text: r.error });
      }
    });
  };

  const err = (name: string) => errors[name] ? <p className="err" id={`${cssId(name)}-err`} role="alert">{errors[name]}</p> : null;
  const aria = (name: string, hint?: string) => ({
    id: cssId(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": [errors[name] && `${cssId(name)}-err`, hint && `${cssId(name)}-hint`].filter(Boolean).join(" ") || undefined,
  });
  const hint = (f: Field) => f.hint ? <p className="hint" id={`${cssId(f.name)}-hint`}>{f.hint}</p> : null;

  return (
    <form onSubmit={submit} className="adm-editor" noValidate>
      {message && <div className={`notice ${message.kind === "bad" ? "bad" : ""}`} role={message.kind === "bad" ? "alert" : "status"}>{message.text}</div>}
      {fields.map((f) => {
        const v = getPath(values, f.name);
        switch (f.kind) {
          case "text": case "number": case "datetime":
            return (
              <div className="field" key={f.name}>
                <label htmlFor={cssId(f.name)}>{f.label}{f.required && <span aria-hidden="true"> *</span>}</label>{hint(f)}
                <input className="input" type={f.kind === "number" ? "number" : f.kind === "datetime" ? "datetime-local" : "text"} maxLength={f.kind === "text" ? f.max : undefined} required={f.required}
                  value={v == null ? "" : String(v)} onChange={(e) => set(f.name, f.kind === "number" ? (e.target.value === "" ? 0 : Number(e.target.value)) : e.target.value)} {...aria(f.name, f.hint)} />
                {err(f.name)}
              </div>
            );
          case "textarea": case "markdown":
            return (
              <div className="field" key={f.name}>
                <label htmlFor={cssId(f.name)}>{f.label}{f.required && <span aria-hidden="true"> *</span>}</label>{hint(f)}
                <textarea className="textarea" rows={f.kind === "markdown" ? 18 : 3} maxLength={f.max} required={f.required} value={v == null ? "" : String(v)} onChange={(e) => set(f.name, e.target.value)} {...aria(f.name, f.hint)} />
                {err(f.name)}
              </div>
            );
          case "checkbox":
            return (
              <div className="field" key={f.name}>
                <label className="adm-check"><input type="checkbox" checked={Boolean(v)} onChange={(e) => set(f.name, e.target.checked)} {...aria(f.name, f.hint)} />{f.label}</label>{hint(f)}
              </div>
            );
          case "select":
            return (
              <div className="field" key={f.name}>
                <label htmlFor={cssId(f.name)}>{f.label}</label>{hint(f)}
                <select className="select" value={v == null ? "" : String(v)} onChange={(e) => set(f.name, e.target.value)} {...aria(f.name, f.hint)}>
                  {f.empty !== undefined && <option value="">{f.empty}</option>}
                  {opts(f.options).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>{err(f.name)}
              </div>
            );
          case "multi": {
            const sel = Array.isArray(v) ? (v as string[]) : [];
            return (
              <fieldset className="field adm-multi" key={f.name}>
                <legend>{f.label}</legend>{hint(f)}
                <div>{opts(f.options).map((o) => (
                  <label key={o.value} className="adm-check"><input type="checkbox" checked={sel.includes(o.value)} onChange={(e) => set(f.name, e.target.checked ? [...sel, o.value] : sel.filter((x) => x !== o.value))} />{o.label}</label>
                ))}</div>{err(f.name)}
              </fieldset>
            );
          }
          case "lines": case "table":
            return (
              <div className="field" key={f.name}>
                <label htmlFor={cssId(f.name)}>{f.label}</label>{hint(f)}
                <textarea className="textarea" rows={5} value={raw[f.name] ?? ""} onChange={(e) => setRaw({ ...raw, [f.name]: e.target.value })} {...aria(f.name, f.hint)} />
                {err(f.name)}
              </div>
            );
          case "pairs": {
            const rows = Array.isArray(v) ? (v as { title: string; text: string }[]) : [];
            return (
              <fieldset className="field adm-pairs" key={f.name}>
                <legend>{f.label}</legend>{hint(f)}
                {rows.map((r, i) => (
                  <div key={i} className="adm-pair">
                    <input className="input" aria-label={`${f.a ?? "Title"} ${i + 1}`} value={r.title} onChange={(e) => set(f.name, rows.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                    <textarea className="textarea" rows={2} aria-label={`${f.b ?? "Text"} ${i + 1}`} value={r.text} onChange={(e) => set(f.name, rows.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                    <button type="button" className="btn btn-line adm-sm" onClick={() => set(f.name, rows.filter((_, j) => j !== i))}>Remove</button>
                  </div>
                ))}
                <p><button type="button" className="btn btn-line adm-sm" onClick={() => set(f.name, [...rows, { title: "", text: "" }])}>Add row</button></p>
                {err(f.name)}
              </fieldset>
            );
          }
          case "media": {
            if (!f.multiple) {
              return (
                <div className="field" key={f.name}>
                  <label htmlFor={cssId(f.name)}>{f.label}</label>{hint(f)}
                  <select className="select" value={v == null ? "" : String(v)} onChange={(e) => set(f.name, e.target.value || null)} {...aria(f.name, f.hint)}>
                    <option value="">None</option>
                    {media.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                  {media.length === 0 && <p className="hint">No images yet. <Link className="link" href="/admin/media">Upload in the media library</Link>.</p>}
                  {err(f.name)}
                </div>
              );
            }
            const sel = Array.isArray(v) ? (v as string[]) : [];
            return (
              <fieldset className="field" key={f.name}>
                <legend>{f.label}</legend>{hint(f)}
                {media.length === 0 ? <p className="hint">No images yet. <Link className="link" href="/admin/media">Upload in the media library</Link>.</p> : (
                  <div className="adm-media-pick">{media.map((m) => {
                    const n = sel.indexOf(m.id);
                    return (
                      <label key={m.id} className={n >= 0 ? "on" : ""}>
                        <input type="checkbox" checked={n >= 0} onChange={(e) => set(f.name, e.target.checked ? [...sel, m.id] : sel.filter((x) => x !== m.id))} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={m.src} alt="" loading="lazy" />
                        <span>{n >= 0 ? `${n + 1}. ` : ""}{m.label}</span>
                      </label>
                    );
                  })}</div>
                )}
                {err(f.name)}
              </fieldset>
            );
          }
        }
      })}
      <div className="adm-savebar">
        <button className="btn" type="submit" disabled={pending} aria-busy={pending}>{pending ? "Saving..." : "Save"}</button>
        {publicHref && <a className="link" href={publicHref} target="_blank" rel="noopener noreferrer">View on site</a>}
      </div>
    </form>
  );
}

const cssId = (name: string) => `f-${name.replace(/\./g, "-")}`;
