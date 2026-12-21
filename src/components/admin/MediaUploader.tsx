"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MEDIA_UPLOADS, extOf } from "@/lib/files";
import { completeMedia } from "@/app/admin/media-actions";

export function MediaUploader() {
  const router = useRouter();
  const [alt, setAlt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<{ kind: "idle" | "busy" | "ok" | "bad"; text?: string }>({ kind: "idle" });

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setState({ kind: "bad", text: "Choose a file." });
    if (!MEDIA_UPLOADS.exts.includes(extOf(file.name))) return setState({ kind: "bad", text: `Allowed: ${MEDIA_UPLOADS.exts.join(", ")}` });
    if (file.size > MEDIA_UPLOADS.maxBytes) return setState({ kind: "bad", text: "The file is larger than 15 MB." });
    const image = [".png", ".jpg", ".jpeg", ".webp"].includes(extOf(file.name));
    if (image && !alt.trim()) return setState({ kind: "bad", text: "Describe the image for people who cannot see it (alt text)." });
    setState({ kind: "busy" });
    try {
      const r = await fetch("/api/admin/media/presign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: file.name, size: file.size }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error === "not_configured" ? "File storage is not configured. See the README (S3 / R2 settings)." : j.error === "quota" ? "The media library is full. Delete unused files first." : "The upload was refused.");
      const put = await fetch(j.url, { method: "PUT", headers: { "Content-Type": j.mime }, body: file });
      if (!put.ok) throw new Error("The upload failed. Please try again.");
      const done = await completeMedia({ key: j.key, name: file.name, alt });
      if (!done.ok) throw new Error(done.error);
      setState({ kind: "ok", text: "Uploaded." });
      setFile(null); setAlt("");
      (e.target as HTMLFormElement).reset();
      router.refresh();
    } catch (err) {
      setState({ kind: "bad", text: err instanceof Error ? err.message : "Upload failed." });
    }
  };

  return (
    <form className="adm-upload" onSubmit={upload}>
      <div className="field"><label htmlFor="mfile">File</label><input id="mfile" type="file" accept={MEDIA_UPLOADS.exts.join(",")} onChange={(e) => setFile(e.target.files?.[0] ?? null)} aria-describedby="mfile-h" /><p className="hint" id="mfile-h">PNG, JPG, WebP, PDF or Word, up to 15 MB.</p></div>
      <div className="field"><label htmlFor="malt">Alt text</label><input id="malt" className="input" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} aria-describedby="malt-h" /><p className="hint" id="malt-h">Required for images. Say what the image shows.</p></div>
      <button className="btn adm-sm" type="submit" disabled={state.kind === "busy"} aria-busy={state.kind === "busy"}>{state.kind === "busy" ? "Uploading..." : "Upload"}</button>
      {state.text && <p className={state.kind === "bad" ? "err" : "hint"} role={state.kind === "bad" ? "alert" : "status"}>{state.text}</p>}
    </form>
  );
}
