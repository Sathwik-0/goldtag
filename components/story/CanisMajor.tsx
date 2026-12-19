// Canis Major for scene 18, drawn up and to the right of the Herald's fingertip.
// Positions are real (x = 112 minus right ascension, y = minus declination, in degrees); size follows brightness.
// Sirius is the brightest star and brightens when the audit form sends (class is-bright, set by AuditForm).
const STARS: Record<string, [number, number, number]> = {
  sirius: [10.7, 16.7, 0.448],
  mirzam: [16.3, 17.96, 0.241],
  muliphein: [6.1, 15.6, 0.114],
  wezen: [4.9, 26.4, 0.25],
  adhara: [7.3, 28.97, 0.27],
  aludra: [1.0, 29.3, 0.213],
  furud: [16.9, 30.06, 0.18],
  omicron2: [6.2, 23.8, 0.18],
  iota: [8.0, 17.05, 0.096],
  theta: [8.5, 12.04, 0.114],
};

const LINES: [string, string][] = [
  ["theta", "iota"],
  ["iota", "sirius"],
  ["sirius", "mirzam"],
  ["sirius", "muliphein"],
  ["sirius", "omicron2"],
  ["omicron2", "wezen"],
  ["wezen", "aludra"],
  ["wezen", "adhara"],
  ["adhara", "furud"],
];

export default function CanisMajor() {
  return (
    <svg className="cm" viewBox="-0.5 10.5 19 21" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="cm-glow">
          <stop offset="0" stopColor="#f4efe3" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#e3c47c" stopOpacity="0.35" />
          <stop offset="1" stopColor="#e3c47c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="cm__lines">
        {LINES.map(([a, b]) => (
          <line
            key={a + b}
            className="cm__line"
            pathLength={1}
            x1={STARS[a][0]}
            y1={STARS[a][1]}
            x2={STARS[b][0]}
            y2={STARS[b][1]}
          />
        ))}
      </g>
      <circle id="sirius-glow" className="cm__glow" cx={STARS.sirius[0]} cy={STARS.sirius[1]} r={2.2} fill="url(#cm-glow)" />
      {Object.entries(STARS).map(([name, [x, y, r]]) => (
        <circle key={name} id={name === "sirius" ? "sirius" : undefined} className="cm__star" cx={x} cy={y} r={r} />
      ))}
    </svg>
  );
}
