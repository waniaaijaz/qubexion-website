"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Checks for new inquiries every minute while the admin is open and shows a notice when one arrives.
export function NewLeadNotifier({ initial }: { initial: number }) {
  const router = useRouter();
  const seen = useRef(initial);
  const [arrived, setArrived] = useState(0);

  useEffect(() => {
    const tick = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/admin/leads/count", { cache: "no-store" });
        if (!r.ok) return;
        const { new: n } = (await r.json()) as { new: number };
        if (n > seen.current) { setArrived((a) => a + (n - seen.current)); router.refresh(); }
        seen.current = n;
      } catch {}
    };
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [router]);

  if (!arrived) return null;
  return (
    <div className="adm-toast" role="status">
      <span>{arrived === 1 ? "A new inquiry arrived." : `${arrived} new inquiries arrived.`}</span>
      <Link className="link" href="/admin/leads?status=NEW" onClick={() => setArrived(0)}>View</Link>
      <button type="button" className="link" style={{ background: "none", border: 0, cursor: "pointer", font: "inherit" }} onClick={() => setArrived(0)}>Dismiss</button>
    </div>
  );
}
