"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

// Inner pages: smooth scroll, headline word reveals and sections that rise in.
// The home page has its own choreography (Reel), so this stays off there.
export function SiteMotion() {
  const path = usePathname();
  useEffect(() => {
    if (path === "/" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2")).filter((el) => !el.closest("form, [data-client]") && !el.querySelector("a") && !el.classList.contains("h3")).forEach((el, i) => {
        const s = SplitText.create(el, { type: "words", mask: "words" });
        splits.push(s);
        gsap.from(s.words, { yPercent: 100, duration: 0.9, ease: "expo.out", stagger: 0.05, delay: i === 0 ? 0.1 : 0, scrollTrigger: i === 0 ? undefined : { trigger: el, start: "top 85%" } });
      });
      document.querySelectorAll<HTMLElement>("main .phero .lede, main .phero .btn").forEach((el) => gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.8, delay: 0.35, ease: "power3.out" }));
      gsap.utils.toArray<HTMLElement>("main .rows > *, main .cell, main .plain li, main .pitem, main .faq details, main .ex-table, main .card-grid > *").forEach((el) => {
        gsap.from(el, { y: 28, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } });
      });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); splits.forEach((s) => s.revert()); gsap.ticker.remove(tick); lenis.destroy(); };
  }, [path]);
  return null;
}
