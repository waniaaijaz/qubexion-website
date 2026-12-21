"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

type TurnstileApi = { render: (el: HTMLElement, opts: Record<string, unknown>) => string; remove: (id: string) => void };
declare global { interface Window { turnstile?: TurnstileApi } }

// Cloudflare Turnstile widget. Renders nothing when no site key is configured.
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef(onToken);
  useEffect(() => { cb.current = onToken; }, [onToken]);

  useEffect(() => {
    if (!key) return;
    let id: string | undefined;
    const mount = () => {
      if (!window.turnstile || !box.current || id) return false;
      id = window.turnstile.render(box.current, { sitekey: key, callback: (t: string) => cb.current(t), "expired-callback": () => cb.current("") });
      return true;
    };
    const t = setInterval(() => { if (mount()) clearInterval(t); }, 200);
    return () => { clearInterval(t); if (id) window.turnstile?.remove(id); };
  }, [key]);

  if (!key) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" />
      <div ref={box} style={{ marginTop: 16 }} />
    </>
  );
}
