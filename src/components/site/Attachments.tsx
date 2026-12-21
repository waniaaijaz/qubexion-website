"use client";

import { useState } from "react";
import { INQUIRY_UPLOADS, extOf } from "@/lib/files";

export type Uploaded = { key: string; name: string; size: number };
type Item = Uploaded & { state: "uploading" | "done" | "error"; error?: string };

// Optional inquiry attachments. Each file goes straight to private storage through a signed URL;
// the server checks it again when the inquiry is sent.
export function Attachments({ onChange }: { onChange: (files: Uploaded[]) => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");

  const update = (next: Item[]) => {
    setItems(next);
    onChange(next.filter((i) => i.state === "done").map(({ key, name, size }) => ({ key, name, size })));
  };

  const add = async (list: FileList | null) => {
    setError("");
    const picked = Array.from(list ?? []);
    if (items.length + picked.length > INQUIRY_UPLOADS.maxFiles) return setError(`You can attach up to ${INQUIRY_UPLOADS.maxFiles} files.`);
    for (const f of picked) {
      if (!INQUIRY_UPLOADS.exts.includes(extOf(f.name))) return setError(`${f.name}: only ${INQUIRY_UPLOADS.exts.join(", ")} files are accepted.`);
      if (f.size > INQUIRY_UPLOADS.maxBytes) return setError(`${f.name} is larger than 10 MB.`);
    }
    let current = [...items];
    for (const f of picked) {
      const temp: Item = { key: `tmp-${f.name}-${f.size}-${current.length}`, name: f.name, size: f.size, state: "uploading" };
      current = [...current, temp];
      update(current);
      try {
        const res = await fetch("/api/uploads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.name, size: f.size }) });
        const j = await res.json();
        if (!res.ok || !j.ok) throw new Error(j.error === "rate_limited" ? "Too many uploads. Please wait a few minutes." : j.error === "not_configured" ? "File upload is not available right now. Please email the file instead." : "This file could not be uploaded.");
        const put = await fetch(j.url, { method: "PUT", headers: { "Content-Type": j.mime }, body: f });
        if (!put.ok) throw new Error("The upload failed. Please try again.");
        current = current.map((i) => (i === temp ? { ...i, key: j.key, state: "done" } : i));
      } catch (e) {
        current = current.map((i) => (i === temp ? { ...i, state: "error", error: e instanceof Error ? e.message : "Upload failed." } : i));
      }
      update(current);
    }
  };

  return (
    <div className="field">
      <label htmlFor="files">Project brief, requirements or reference files <span className="hint">(optional)</span></label>
      <p className="hint" id="files-hint">Up to 3 files, 10 MB each. PDF, Word, PNG or JPG.</p>
      <input id="files" type="file" multiple accept={INQUIRY_UPLOADS.exts.join(",")} aria-describedby="files-hint" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} style={{ minHeight: 44 }} disabled={items.some((i) => i.state === "uploading")} />
      {error && <p className="err" role="alert">{error}</p>}
      {items.length > 0 && (
        <ul className="plain" style={{ marginTop: 8 }} aria-live="polite">
          {items.map((f) => (
            <li key={f.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <span>{f.name} <span className="hint">({(f.size / 1024 / 1024).toFixed(1)} MB) {f.state === "uploading" ? "Uploading..." : f.state === "error" ? f.error : "Ready"}</span></span>
              {f.state !== "uploading" && <button type="button" className="link" style={{ background: "none", border: 0, cursor: "pointer", font: "inherit", minHeight: 44 }} onClick={() => update(items.filter((x) => x !== f))}>Remove</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
