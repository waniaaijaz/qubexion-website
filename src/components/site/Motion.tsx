"use client";

import { useEffect } from "react";

// One small client island for the home page motion:
// - .rv elements fade up when they enter the view
// - .rot cycles its words
// - .appframe flattens from a tilt as you scroll (dashboard rise)
// - .statement words light up with scroll
// - .track fills with scroll progress
export function Motion() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll(".rv").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));

    const timers: number[] = [];
    document.querySelectorAll<HTMLElement>(".rot").forEach((rot) => {
      const words = Array.from(rot.children) as HTMLElement[];
      let i = 0;
      words[0]?.classList.add("on");
      const fit = (w: HTMLElement) => { rot.style.width = w.getBoundingClientRect().width + "px"; };
      if (words[0]) fit(words[0]);
      if (reduce || words.length < 2) return;
      timers.push(window.setInterval(() => {
        words[i].classList.remove("on"); words[i].classList.add("out");
        const prev = words[i];
        setTimeout(() => prev.classList.remove("out"), 600);
        i = (i + 1) % words.length;
        words[i].classList.add("on");
        fit(words[i]);
      }, 2400));
    });

    const frame = document.querySelector<HTMLElement>(".appframe");
    const statement = document.querySelectorAll<HTMLElement>(".statement:not(.stmt) span[aria-hidden]");
    const st = document.querySelector<HTMLElement>(".statement:not(.stmt)");
    const tracks = document.querySelectorAll<HTMLElement>(".track");
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = innerHeight;
        if (frame && !reduce) {
          const r = frame.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
          frame.style.setProperty("--tilt", `${14 * (1 - p)}deg`);
        }
        if (st && statement.length) {
          const r = st.getBoundingClientRect();
          const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
          const n = Math.round(p * statement.length);
          statement.forEach((s, k) => s.classList.toggle("lit", k < n));
        }
        tracks.forEach((t) => {
          const r = t.getBoundingClientRect();
          const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.6)));
          t.style.setProperty("--p", String(p));
        });
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { io.disconnect(); timers.forEach(clearInterval); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
