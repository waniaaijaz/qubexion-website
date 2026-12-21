"use client";

import { useId, useRef, useTransition } from "react";

// A button that asks first, in an accessible <dialog>, then runs a server action.
export function Confirm({ label, title, body, confirm, action, danger = true }: { label: string; title: string; body: string; confirm: string; action: () => Promise<unknown>; danger?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const tid = useId();
  return (
    <>
      <button type="button" className={`btn btn-line adm-sm ${danger ? "adm-danger" : ""}`} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="adm-dialog" aria-labelledby={tid}>
        <h2 className="adm-h2" id={tid} style={{ marginTop: 0 }}>{title}</h2>
        <p>{body}</p>
        <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
          <button type="button" className={`btn adm-sm ${danger ? "adm-danger-solid" : ""}`} disabled={pending} aria-busy={pending} onClick={() => start(async () => { await action(); ref.current?.close(); })}>{pending ? "Working..." : confirm}</button>
          <button type="button" className="btn btn-line adm-sm" onClick={() => ref.current?.close()} autoFocus>Cancel</button>
        </div>
      </dialog>
    </>
  );
}
