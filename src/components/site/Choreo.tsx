"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

// Page choreography: smooth scroll (Lenis) + scroll-driven timelines (GSAP ScrollTrigger, SplitText).
// Everything is skipped under prefers-reduced-motion; the page reads fully without it.
export function Choreo() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("choreo");

    const splits: SplitText[] = [];
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // Headings: each line rises out of a mask
      document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
        const s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "sl" });
        splits.push(s);
        gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: el, start: "top 85%" } });
      });

      // Groups: children arrive one after another
      document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.from(el.children, { y: 36, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: el, start: "top 85%" } });
      });

      // Statement: words fill in with the scroll
      document.querySelectorAll<HTMLElement>("[data-scrub-words]").forEach((el) => {
        const words = el.querySelectorAll("span[aria-hidden]");
        gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 40%", scrub: true } });
      });

      // Services: list items slide in
      gsap.utils.toArray<HTMLElement>(".atlas-list li").forEach((li) => {
        gsap.from(li, { x: -24, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: li, start: "top 90%" } });
      });

      mm.add("(min-width: 901px)", () => {
        // Hero: copy lifts away while the drawing grows and drifts to the centre
        const hero = document.querySelector<HTMLElement>("[data-hero]");
        if (hero) {
          gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "+=70%", scrub: 0.6, pin: true } })
            .fromTo("[data-hero-copy]", { yPercent: 0, y: 0, autoAlpha: 1 }, { yPercent: -30, autoAlpha: 0, ease: "power2.in", immediateRender: false }, 0)
            .fromTo("[data-hero-art]", { xPercent: 0, y: 0, scale: 1, autoAlpha: 1 }, { xPercent: -45, scale: 1.35, ease: "power2.inOut", immediateRender: false }, 0)
            .to("[data-hero-art]", { autoAlpha: 0, scale: 1.6, ease: "power2.in" }, 0.6);
        }

        // Services: pin the list; scroll steps through the services one by one
        const atlas = document.querySelector<HTMLElement>("[data-atlas]");
        if (atlas) {
          const n = atlas.querySelectorAll(".atlas-list li").length;
          let last = -1;
          ScrollTrigger.create({ trigger: atlas, start: "center center", end: "+=" + n * 28 + "%", pin: atlas.closest("section") ?? atlas, onUpdate: (st) => {
            const i = Math.min(n - 1, Math.floor(st.progress * n));
            if (i !== last) { last = i; window.dispatchEvent(new CustomEvent("atlas:pick", { detail: i })); }
          } });
        }

        // Industries: pin and move the track sideways
        const sec = document.querySelector<HTMLElement>("[data-htrack]");
        const track = document.querySelector<HTMLElement>("[data-htrack-inner]");
        if (sec && track) {
          const dist = () => track.scrollWidth - innerWidth + 64;
          gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), scrub: 0.8, pin: true, invalidateOnRefresh: true } });
        }
      });

      // Closing: a navy circle opens from the centre
      const circle = document.querySelector<HTMLElement>("[data-circle-bg]");
      if (circle) {
        gsap.fromTo(circle, { clipPath: "circle(6% at 50% 60%)" }, { clipPath: "circle(80% at 50% 50%)", ease: "none", scrollTrigger: { trigger: "[data-circle]", start: "top 90%", end: "top 15%", scrub: true } });
      }

      // Magnetic primary buttons (two on the page, nothing else)
      document.querySelectorAll<HTMLElement>("[data-magnet]").forEach((b) => {
        const xTo = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3.out" });
        const yTo = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3.out" });
        b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
        b.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
      });
    });

    // Fonts change line breaks: refresh once they are ready
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ctx.revert(); mm.revert(); splits.forEach((s) => s.revert());
      gsap.ticker.remove(tick); lenis.destroy();
      document.documentElement.classList.remove("choreo");
    };
  }, []);
  return null;
}
