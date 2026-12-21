// "How it fits together" diagram for the home hero: the tools a business uses today on the left,
// one system in the middle, what people get on the right. A labelled diagram, not a product demo.
const inputs = [
  { y: 30, t: "Paper forms", s: "registers, files" },
  { y: 165, t: "Spreadsheets", s: "one per department" },
  { y: 300, t: "WhatsApp and calls", s: "status updates" },
];
const outputs = [
  { y: 30, t: "Team dashboard", s: "what needs attention" },
  { y: 165, t: "Mobile app", s: "for staff in the field" },
  { y: 300, t: "Reports", s: "numbers you can trust" },
];
const coreY = 150;

export function SystemMap() {
  const inPaths = inputs.map((n) => `M150 ${n.y + 35} C185 ${n.y + 35} 180 ${coreY + 60} 210 ${coreY + 60}`);
  const outPaths = outputs.map((n) => `M350 ${coreY + 60} C380 ${coreY + 60} 375 ${n.y + 35} 410 ${n.y + 35}`);
  return (
    <figure className="map fadein" style={{ margin: 0 }}>
      <div className="map-cap"><span>How it fits together</span><span>Diagram</span></div>
      <svg viewBox="0 0 560 370" role="img" aria-labelledby="map-t map-d">
        <title id="map-t">From scattered tools to one system</title>
        <desc id="map-d">Paper forms, spreadsheets and WhatsApp updates feed into one system built around your process, which gives your team a dashboard, a mobile app and reports.</desc>
        {[...inPaths, ...outPaths].map((d, i) => <path key={i} className="wire" d={d} />)}
        {[...inPaths, ...outPaths].map((d, i) => (
          <circle key={"p" + i} r="3.5" className="pulse" style={{ offsetPath: `path("${d}")`, animation: `travel 2.6s ${(i % 3) * 0.5 + (i > 2 ? 1.3 : 0)}s linear infinite` }} />
        ))}
        {inputs.map((n) => (
          <g key={n.t} className="node"><rect x="0.5" y={n.y + 0.5} width="149" height="69" /><text x="14" y={n.y + 30}>{n.t}</text><text className="sub" x="14" y={n.y + 50}>{n.s}</text></g>
        ))}
        <g className="node core"><rect x="210" y={coreY} width="140" height="120" /><text x="226" y={coreY + 54}>Your system</text><text className="sub" x="226" y={coreY + 76}>built around</text><text className="sub" x="226" y={coreY + 92}>your process</text></g>
        {outputs.map((n) => (
          <g key={n.t} className="node"><rect x="410.5" y={n.y + 0.5} width="149" height="69" /><text x="424" y={n.y + 30}>{n.t}</text><text className="sub" x="424" y={n.y + 50}>{n.s}</text></g>
        ))}
      </svg>
      <div className="map-legend"><span>Left: how work is tracked today</span><span>Right: what your team gets</span></div>
    </figure>
  );
}
