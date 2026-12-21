"use client";

import { useEffect, useRef } from "react";
import { IconPaths, WordPaths, ICON_VIEWBOX, WORD_VIEWBOX } from "./Logo";

const EASE_IO = "cubic-bezier(.76,0,.24,1)";
const EASE_OUT = "cubic-bezier(.16,1,.3,1)";

// Curtain intro for the home page. Plays once per browser session, never with reduced motion.
// A tiny inline script in the layout adds `html.intro` before paint, so there is no flash.
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const curtain = ref.current;
    if (!curtain || !root.classList.contains("intro")) return;
    const anims: Animation[] = [];
    const add = (a: Animation) => (anims.push(a), a);
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      anims.forEach((a) => a.finish());
      root.classList.remove("intro");
      try { sessionStorage.setItem("qx-intro", "1"); } catch {}
    };

    const lock = curtain.querySelector<HTMLElement>(".curtain-lock")!;
    const word = curtain.querySelector<SVGElement>(".curtain-word svg")!;
    const icon = curtain.querySelectorAll<SVGPathElement>(".curtain-icon path");
    const off = [[-120, -90], [120, -60], [-80, 90], [80, 60], [0, 120]];
    icon.forEach((p, i) =>
      add(p.animate([{ transform: `translate(${off[i % 5][0]}px,${off[i % 5][1]}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 900, delay: i * 80, easing: EASE_OUT, fill: "both" })),
    );
    const shift = (word.getBoundingClientRect().width + parseFloat(getComputedStyle(lock).columnGap || "0")) / 2;
    add(lock.animate([{ transform: `translateX(${shift}px)` }, { transform: `translateX(${shift}px)`, offset: 0.45 }, { transform: "none" }], { duration: 1800, easing: EASE_IO, fill: "both" }));
    add(word.animate([{ transform: "translateX(-105%)" }, { transform: "translateX(-105%)", offset: 0.45 }, { transform: "none" }], { duration: 1800, easing: EASE_IO, fill: "both" }));
    add(curtain.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 1000, delay: 2100, easing: EASE_IO, fill: "both" }));
    document.querySelectorAll<HTMLElement>(".rise > span").forEach((s, i) =>
      add(s.animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 900, delay: 2600 + i * 45, easing: EASE_OUT, fill: "both" })),
    );
    document.querySelectorAll<HTMLElement>(".fadein").forEach((s, i) =>
      add(s.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 3000 + i * 120, easing: EASE_OUT, fill: "both" })),
    );
    const t = setTimeout(finish, 4200);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); };
  }, []);

  const skip = () => {
    document.getAnimations().forEach((a) => a.finish());
    document.documentElement.classList.remove("intro");
    try { sessionStorage.setItem("qx-intro", "1"); } catch {}
  };

  return (
    <div className="curtain" ref={ref} aria-hidden="true">
      <div className="curtain-lock" style={{ columnGap: "clamp(14px, 2.2vw, 32px)" }}>
        <svg className="curtain-icon" viewBox={ICON_VIEWBOX}><IconPaths /></svg>
        <div className="curtain-word"><svg viewBox={WORD_VIEWBOX}><WordPaths /></svg></div>
      </div>
      <button type="button" className="curtain-skip" tabIndex={-1} onClick={skip}>Skip intro</button>
    </div>
  );
}
