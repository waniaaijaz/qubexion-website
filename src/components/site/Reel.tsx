"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

// Motion for the home page: smooth scroll, headline word reveals, dashboard rise, kinetic rows,
// floating cards, phone, circle reveal. Skipped entirely under prefers-reduced-motion.
export function Reel() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const intro = document.documentElement.classList.contains("intro") ? 2.2 : 0.1;
    const splits: SplitText[] = [];

    const ctx = gsap.context(() => {
      // Headlines: words rise and unblur
      document.querySelectorAll<HTMLElement>("[data-words]").forEach((el) => {
        const s = SplitText.create(el, { type: "words", mask: "words" });
        splits.push(s);
        const inHero = !!el.closest("[data-hero]");
        gsap.from(s.words, { yPercent: 100, filter: "blur(8px)", duration: 1, ease: "expo.out", stagger: 0.06, delay: inHero ? intro : 0, scrollTrigger: inHero ? undefined : { trigger: el, start: "top 80%" } });
      });
      document.querySelectorAll<HTMLElement>("[data-up]").forEach((el) => {
        const inHero = !!el.closest("[data-hero]");
        gsap.from(el, { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", delay: inHero ? intro + 0.4 : 0.15, scrollTrigger: inHero ? undefined : { trigger: el, start: "top 85%" } });
      });

      // Hero: cards drift in, bob, and spread as you scroll; the hero shrinks away
      gsap.from("[data-float]", { autoAlpha: 0, scale: 0.8, y: 40, duration: 1, ease: "back.out(1.6)", stagger: 0.12, delay: intro + 0.5 });
      gsap.utils.toArray<HTMLElement>("[data-float]").forEach((f, i) => {
        gsap.to(f, { y: i % 2 ? 14 : -14, duration: 2.6 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(f, { xPercent: i % 2 ? 40 : -40, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });
      });
      gsap.to("[data-hero] .in", { scale: 0.9, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });

      // Dashboard rises and flattens, bars grow, numbers count
      const dash = document.querySelector<HTMLElement>("[data-dash]");
      if (dash) {
        gsap.fromTo(dash, { rotateX: 32, y: 140, scale: 0.88 }, { rotateX: 0, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: dash, start: "top 95%", end: "top 30%", scrub: true } });
        gsap.from(dash.querySelectorAll(".chart i"), { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: dash, start: "top 55%" } });
        dash.querySelectorAll<HTMLElement>("[data-count]").forEach((n) => {
          const o = { v: 0 }, end = Number(n.dataset.count);
          gsap.to(o, { v: end, duration: 1.4, ease: "power2.out", onUpdate: () => { n.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: dash, start: "top 55%" } });
        });
      }

      // Notifications drop in one by one, then the stack keeps cycling
      const notes = gsap.utils.toArray<HTMLElement>("[data-note]");
      if (notes.length) {
        const g0 = notes.filter((n) => n.classList.contains("g0")), g1 = notes.filter((n) => n.classList.contains("g1"));
        gsap.set(g1, { autoAlpha: 0 });
        const tl = gsap.timeline({ repeat: -1, paused: true });
        [g0, g1].forEach((g) => {
          tl.set(g, { display: "grid" }).fromTo(g, { y: -40, autoAlpha: 0, scale: 0.94 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)", stagger: 0.7 });
          tl.to(g, { autoAlpha: 0, y: 20, duration: 0.45, stagger: 0.04 }, "+=2.4").set(g, { display: "none" });
        });
        ScrollTrigger.create({ trigger: notes[0].parentElement, start: "top 80%", end: "bottom top", onToggle: (st) => (st.isActive ? tl.play() : tl.pause()) });
      }

      // Phone floats and tilts in
      const ph = document.querySelector("[data-phone]");
      if (ph) {
        gsap.fromTo(ph, { y: 160, rotate: 8 }, { y: 0, rotate: -4, ease: "none", scrollTrigger: { trigger: ph, start: "top bottom", end: "center center", scrub: true } });
        gsap.to(ph, { y: "-=14", duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }

      // Closing: circle opens
      const bg = document.querySelector("[data-circle-bg]");
      if (bg) gsap.fromTo(bg, { clipPath: "circle(8% at 50% 55%)" }, { clipPath: "circle(85% at 50% 50%)", ease: "none", scrollTrigger: { trigger: "[data-circle]", start: "top 95%", end: "top 20%", scrub: true } });

      // Magnetic main buttons
      document.querySelectorAll<HTMLElement>("[data-magnet]").forEach((b) => {
        const xTo = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3.out" }), yTo = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3.out" });
        b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
        b.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
      });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { ctx.revert(); splits.forEach((s) => s.revert()); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}
