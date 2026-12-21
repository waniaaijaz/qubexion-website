"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="wrap section">
      <p className="label">Error 500</p>
      <h1 className="h1" style={{ marginTop: 16 }}>Something went wrong on our side</h1>
      <p className="lede" style={{ marginTop: 24 }}>The problem has been noted. You can try again, or go back to the home page.</p>
      <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
        <button type="button" className="btn" onClick={() => reset()}>Try again</button>
        <Link className="btn btn-line" href="/">Home</Link>
      </div>
    </section>
  );
}
