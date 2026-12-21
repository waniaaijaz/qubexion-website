import type { ReactNode } from "react";
import { PageHero } from "./Bits";

export function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageHero crumbs={[{ label: title }]} title={title}>
        <p className="notice warn" style={{ marginTop: 32, maxWidth: "72ch" }}>
          <b>Draft for legal review.</b> This text was prepared as a starting point and has not been reviewed by a lawyer. It must be checked by a qualified legal professional, including against Pakistani law and the laws of countries where Qubexion works, before the site goes live.
        </p>
        <p className="hint" style={{ marginTop: 16 }}>Last updated: {updated}</p>
      </PageHero>
      <section className="wrap" style={{ paddingBottom: "clamp(64px,10vw,144px)" }}>
        <div className="prose legal">{children}</div>
      </section>
    </>
  );
}
