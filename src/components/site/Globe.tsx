"use client";

import { useEffect, useRef } from "react";
import dots from "@/content/globe-dots.json";

const PK: [number, number] = [69.3, 30.4]; // Pakistan

// Dotted globe that turns slowly, with Pakistan marked. Canvas 2D, pauses when off screen.
export function Globe({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rot = -PK[0] + 25, raf = 0, visible = true;
    const t0 = performance.now();
    const css = getComputedStyle(document.documentElement);
    const dotCol = "rgba(242,244,246,0.55)", backCol = "rgba(242,244,246,0.08)", mark = css.getPropertyValue("--teal").trim() || "#448494";

    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      c.width = r.width * d; c.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const tilt = -0.32;
    const project = (lon: number, lat: number, R: number, cx: number, cy: number) => {
      const l = ((lon + rot) * Math.PI) / 180, p = (lat * Math.PI) / 180;
      const x = Math.cos(p) * Math.sin(l), y0 = Math.sin(p), z0 = Math.cos(p) * Math.cos(l);
      const y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
      return { x: cx + x * R, y: cy - y * R, z };
    };
    const draw = (now: number) => {
      const w = c.clientWidth, h = c.clientHeight, R = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = "rgba(242,244,246,0.14)"; ctx.lineWidth = 1; ctx.stroke();
      for (const [lon, lat] of dots as [number, number][]) {
        const p = project(lon, lat, R, cx, cy);
        ctx.fillStyle = p.z > 0 ? dotCol : backCol;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.z > 0 ? 1.6 : 1.1, 0, Math.PI * 2); ctx.fill();
      }
      const m = project(PK[0], PK[1], R, cx, cy);
      if (m.z > 0) {
        const pulse = ((now - t0) % 2000) / 2000;
        ctx.beginPath(); ctx.arc(m.x, m.y, 6 + pulse * 18, 0, Math.PI * 2); ctx.strokeStyle = `rgba(68,132,148,${1 - pulse})`; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, Math.PI * 2); ctx.fillStyle = mark; ctx.fill();
        ctx.beginPath(); ctx.arc(m.x, m.y, 2.5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      }
    };
    const loop = (now: number) => {
      if (visible) { if (!reduce) rot += 0.08; draw(now); }
      raf = requestAnimationFrame(loop);
    };
    size(); draw(performance.now());
    if (!reduce) raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);
    const onR = () => { size(); draw(performance.now()); };
    addEventListener("resize", onR);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", onR); };
  }, []);

  return <canvas ref={ref} className="globe" role="img" aria-label={label} />;
}
