"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

// Counts email, phone, WhatsApp and booking clicks as analytics events (only when Plausible is configured).
export function TrackClicks() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (a.dataset.track) track(a.dataset.track);
      else if (href.startsWith("mailto:")) track("Email click");
      else if (href.startsWith("tel:")) track("Phone click");
      else if (href.includes("wa.me/")) track("WhatsApp click");
      else if (href.startsWith("/contact#book")) track("Booking click");
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  return null;
}
