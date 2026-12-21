"use client";
import { useEffect, useRef } from "react";
import * as H from "@lucasmarkes/hairline";

type Name = "exploded" | "laptop" | "phone" | "settle" | "format" | "relay" | "plot" | "cabinet" | "vault" | "query" | "hub" | "stack" | "rebuild";
type Fig = { update: (o: Record<string, unknown>) => void; destroy: () => void };

// An isometric line drawing (hairline, MIT) drawn straight on the page. It answers the pointer.
export function Figure({ name, label, play = true, intensity = 0.6 }: { name: Name; label: string; play?: boolean; intensity?: number }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const make = (H as unknown as Record<string, (e: HTMLElement, o: object) => Fig>)[name];
    const f = make(el, { play, intensity, label });
    return () => f.destroy();
  }, [name, play, intensity, label]);
  return <div className="fig" ref={host} />;
}
