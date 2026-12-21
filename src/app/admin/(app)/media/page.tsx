import { Suspense } from "react";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { can } from "@/lib/permissions";
import { storageConfigured } from "@/lib/server/storage";
import { mediaQuotaBytes } from "@/lib/files";
import { mediaUrl } from "@/lib/content/repo";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { Confirm } from "@/components/admin/Confirm";
import { deleteMedia, updateAlt } from "@/app/admin/media-actions";

export const metadata = { title: "Media library" };
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

async function Library({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string }> }) {
  const s = await requireAdmin("media.upload");
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const kind = sp.kind === "IMAGE" || sp.kind === "DOCUMENT" ? sp.kind : undefined;
  const [items, used] = await Promise.all([
    db().mediaAsset.findMany({
      where: { ...(kind && { kind }), ...(q && { OR: [{ filename: { contains: q, mode: "insensitive" } }, { alt: { contains: q, mode: "insensitive" } }] }) },
      orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { projects: true, posts: true } } },
    }),
    db().mediaAsset.aggregate({ _sum: { size: true } }),
  ]);
  const total = used._sum.size ?? 0;
  return (
    <>
      <h1 className="adm-h1">Media library</h1>
      <p className="muted">{mb(total)} of {mb(mediaQuotaBytes())} used. Files are stored privately and shown on the site through short-lived links.</p>
      {storageConfigured() ? <MediaUploader /> : <div className="notice warn" style={{ marginTop: 16 }}>File storage is not configured, so uploads are off. Set the S3 or R2 values from <code>.env.example</code>.</div>}
      <form className="adm-filter" role="search">
        <div className="field"><label htmlFor="q">Search</label><input id="q" name="q" className="input" defaultValue={q} /></div>
        <div className="field"><label htmlFor="kind">Type</label><select id="kind" name="kind" className="select" defaultValue={kind ?? ""}><option value="">All</option><option value="IMAGE">Images</option><option value="DOCUMENT">Documents</option></select></div>
        <button className="btn" type="submit">Search</button>
      </form>
      {items.length === 0 ? <p className="muted">No files yet.</p> : (
        <ul className="adm-media">
          {items.map((m) => {
            const uses = m._count.projects + m._count.posts;
            return (
              <li key={m.id}>
                {m.kind === "IMAGE"
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={mediaUrl(m.id)} alt={m.alt} loading="lazy" />
                  : <a className="adm-doc link" href={mediaUrl(m.id)}>{m.filename}</a>}
                <p className="hint">{m.filename} · {mb(m.size)} · {uses ? `used ${uses} time${uses > 1 ? "s" : ""}` : "not used"}</p>
                <p className="hint">Link: <code>{mediaUrl(m.id)}</code></p>
                <form action={updateAlt.bind(null, m.id)} className="adm-inline">
                  <label className="sr-only" htmlFor={`alt-${m.id}`}>Alt text for {m.filename}</label>
                  <input id={`alt-${m.id}`} name="alt" className="input" defaultValue={m.alt} maxLength={300} placeholder="Alt text" />
                  <button className="btn btn-line adm-sm" type="submit">Save</button>
                </form>
                {can(s.user.role, "media.delete") && <Confirm label={`Delete ${m.filename}`} title="Delete this file?" body={uses ? `It is used ${uses} time(s) on the site and will disappear from those pages.` : "It is not used anywhere."} confirm="Delete" action={deleteMedia.bind(null, m.id)} />}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function MediaPage(props: { searchParams: Promise<{ q?: string; kind?: string }> }) {
  return <Suspense fallback={<p className="muted">Loading...</p>}><Library {...props} /></Suspense>;
}
