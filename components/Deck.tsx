// The record, drawn twice: the small engraved turntable that is the music button, and the one on the open player.
const at = (cx: number, cy: number, r: number, deg: number) => `${(cx + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(cy + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
/** grooves show only where the light falls: one arc for each radius, between two angles */
const grooves = (cx: number, cy: number, radii: number[], from: number, to: number) =>
  radii.map((r, i) => {
    const a = from + (i % 2) * 5, b = to - (i % 3) * 4;
    return `M${at(cx, cy, r, a)}A${r} ${r} 0 0 1 ${at(cx, cy, r, b)}`;
  }).join("");

/** The logo: a turntable cut in ink, its shadow in hatched lines like the plates of the old books. */
export function Turntable() {
  return (
    <svg className="tt" viewBox="0 0 74 64" aria-hidden="true">
      <path className="tt__hatch" d={[0, 1, 2, 3, 4].map((i) => `M${6 + i * 1.6} ${54 + i * 2}H${63 + i * 1.8}M${62 + i * 2} ${6 + i * 1.6}V${54 + i * 1.8}`).join("")} />
      <rect className="tt__box" x="2" y="2" width="59" height="51" rx="1.500" />
      <circle className="tt__ink" cx="26" cy="27.500" r="21.500" />
      <path className="tt__groove" d={grooves(26, 27.5, [11, 13.5, 16, 18.5], -158, -100) + grooves(26, 27.5, [11, 13.5, 16, 18.5], 22, 80)} />
      <g className="tt__spin"><circle className="tt__paper" cx="26" cy="27.500" r="7.600" /><path className="tt__ink" d="M26 27.500L20 22.800A7.600 7.600 0 0 1 28.500 20.300Z" /><circle className="tt__ink" cx="26" cy="27.500" r="1.700" /></g>
      <circle className="tt__ink" cx="53" cy="38" r="2.600" /><circle className="tt__ink" cx="53" cy="46" r="2.600" />
      <g className="tt__arm"><path className="tt__edge" d="M52.500 11.500L47.500 29L36.500 38.500" /><path className="tt__line" d="M52.500 11.500L47.500 29L36.500 38.500" /><path className="tt__head" d="M39.800 33.900L32.800 40L35.600 43.200L42.600 37.100Z" /><circle className="tt__ink" cx="52.500" cy="11.500" r="6" /><circle className="tt__paper" cx="52.500" cy="11.500" r="2.500" /></g>
    </svg>
  );
}

/** The record and its needle on the open player. */
export function Record({ words }: { words: string }) {
  return (
    <svg className="rec" viewBox="0 0 124 112" aria-hidden="true">
      <defs>
        <linearGradient id="rec-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f1ea" /><stop offset=".5" stopColor="#aaa397" /><stop offset="1" stopColor="#6d675d" /></linearGradient>
        <radialGradient id="rec-well" cx=".5" cy=".5" r=".5"><stop offset=".93" stopColor="#6d5528" stopOpacity=".7" /><stop offset="1" stopColor="#6d5528" stopOpacity="0" /></radialGradient>
        <path id="rec-ring" d="M54 40.500a15.500 15.500 0 1 1-.01 0" />
      </defs>
      <circle cx="54" cy="56" r="50" fill="url(#rec-well)" />
      <circle cx="54" cy="56" r="46" fill="#17140f" />
      <g fill="none" stroke="#fff" strokeWidth=".5" strokeOpacity=".13">{[26, 29, 32, 35, 38, 41, 44].map((r) => <circle key={r} cx="54" cy="56" r={r} />)}</g>
      <path d={grooves(54, 56, [25, 27.5, 30, 32.5, 35, 37.5, 40, 42.5], -158, -108) + grooves(54, 56, [25, 27.5, 30, 32.5, 35, 37.5, 40, 42.5], 22, 72)} fill="none" stroke="#f0e4c6" strokeOpacity=".5" strokeWidth=".9" strokeLinecap="round" />
      <g className="rec__spin">
        <circle cx="54" cy="56" r="20" fill="#a3432e" /><circle cx="54" cy="56" r="18.600" fill="none" stroke="#f0d9a0" strokeWidth=".5" />
        <text fill="#f6e7c4" fontSize="5.600" letterSpacing=".55"><textPath href="#rec-ring" startOffset="1%">{words}</textPath></text>
        <circle cx="54" cy="56" r="8.500" fill="#e2bd66" /><circle cx="54" cy="56" r="2" fill="#17140f" />
      </g>
      <g className="rec__arm">
        <circle cx="104" cy="22" r="11" fill="#8d7a55" /><circle cx="104" cy="22" r="9.500" fill="url(#rec-steel)" />
        <path d="M109 12L104 22L98 60L80 77" fill="none" stroke="#3b3020" strokeOpacity=".4" strokeWidth="4" strokeLinejoin="round" transform="translate(1.500 2.500)" />
        <path d="M109 12L104 22L98 60L80 77" fill="none" stroke="url(#rec-steel)" strokeWidth="3.200" strokeLinejoin="round" />
        <path d="M107.500 6.500L113 9.500L109 16.500L103.500 13.500Z" fill="url(#rec-steel)" /><path d="M84.500 69L73.500 79L78.500 84.500L89.500 74.500Z" fill="#4a453d" /><circle cx="104" cy="22" r="3.500" fill="#4a453d" />
      </g>
    </svg>
  );
}
