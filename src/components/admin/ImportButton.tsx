"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { importContent } from "@/app/admin/content-actions";

export function ImportButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [done, setDone] = useState("");
  return (
    <>
      <button type="button" className="btn adm-sm" disabled={pending} aria-busy={pending} onClick={() => start(async () => {
        const r = await importContent();
        setDone(`Imported ${r.services} services, ${r.industries} industries, ${r.projects} projects, ${r.posts} articles and ${r.faqs} FAQs.`);
        router.refresh();
      })}>{pending ? "Importing..." : "Import built-in content"}</button>
      {done && <p role="status" className="hint">{done}</p>}
    </>
  );
}
