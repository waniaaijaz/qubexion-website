"use client";

import { useRef, useState } from "react";
import type { process as P } from "@/content/misc";

type Stage = (typeof P)[number];

// Tabs pattern: arrow keys move between stages, the panel shows the selected stage.
export function ProcessExplorer({ stages }: { stages: Stage[] }) {
  const [i, setI] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const s = stages[i];

  const onKey = (e: React.KeyboardEvent, idx: number) => {
    let n = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (idx + 1) % stages.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (idx - 1 + stages.length) % stages.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = stages.length - 1;
    else return;
    e.preventDefault();
    setI(n);
    btns.current[n]?.focus();
  };

  return (
    <div className="steps">
      <ol className="steps-list" role="tablist" aria-label="Project stages" aria-orientation="vertical">
        {stages.map((st, idx) => (
          <li key={st.key} role="presentation">
            <button
              ref={(el) => { btns.current[idx] = el; }}
              role="tab"
              id={`tab-${st.key}`}
              aria-selected={idx === i}
              aria-controls={`panel-${st.key}`}
              tabIndex={idx === i ? 0 : -1}
              onClick={() => setI(idx)}
              onKeyDown={(e) => onKey(e, idx)}
            >
              {st.title}
            </button>
          </li>
        ))}
      </ol>
      <div className="steps-panel" role="tabpanel" id={`panel-${s.key}`} aria-labelledby={`tab-${s.key}`} tabIndex={0}>
        <p className="label">Stage {i + 1} of {stages.length}</p>
        <h2 className="h2" style={{ marginTop: 12 }}>{s.title}</h2>
        <p className="lede" style={{ marginTop: 16 }}>{s.summary}</p>
        <div className="grid2">
          <div className="cell"><span className="h3">Activities</span><ul className="muted" style={{ paddingLeft: 18, margin: "8px 0 0" }}>{s.activities.map((a) => <li key={a}>{a}</li>)}</ul></div>
          <div className="cell"><span className="h3">Deliverables</span><ul className="muted" style={{ paddingLeft: 18, margin: "8px 0 0" }}>{s.deliverables.map((a) => <li key={a}>{a}</li>)}</ul></div>
          <div className="cell"><span className="h3">Your part</span><p>{s.you}</p></div>
          <div className="cell"><span className="h3">Our part</span><p>{s.us}</p></div>
        </div>
        <div className="notice" style={{ marginTop: 24 }}><b>Expected outcome:</b> {s.outcome}</div>
      </div>
    </div>
  );
}
