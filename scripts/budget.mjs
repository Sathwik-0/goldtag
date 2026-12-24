// npm run budget: sizes against the performance budget in HANDOFF.md.
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const size = (p) => (existsSync(p) ? statSync(p).size : 0);
function dirSize(dir, filter = () => true) {
  if (!existsSync(dir)) return { bytes: 0, files: 0 };
  let bytes = 0, files = 0;
  for (const name of readdirSync(dir, { recursive: true })) {
    const p = join(dir, String(name));
    if (statSync(p).isFile() && filter(p)) { bytes += statSync(p).size; files++; }
  }
  return { bytes, files };
}
const rows = [];
const check = (label, bytes, limit) =>
  rows.push(`${bytes <= limit ? "ok  " : "OVER"} ${label}: ${kb(bytes)} (limit ${kb(limit)})`);

check("hero still desktop (public/hero/poster.webp)", size("public/hero/poster.webp"), 220 * 1024);
check("hero loop (public/hero/loop.mp4)", size("public/hero/loop.mp4"), 2 * 1024 * 1024);
check("footer loop (public/hero/footer-loop.mp4)", size("public/hero/footer-loop.mp4"), 2 * 1024 * 1024);
const js = dirSize(".next/static/chunks", (p) => p.endsWith(".js"));
rows.push(`info static JS chunks: ${kb(js.bytes)} in ${js.files} files (own JS plus GSAP target about 65 KB gzipped on first load)`);

let total = 0;
if (existsSync("public/films")) {
  for (const s of readdirSync("public/films")) {
    const d = join("public/films", s);
    if (!statSync(d).isDirectory()) continue;
    const t = dirSize(join(d, "1440"));
    total += t.bytes;
    rows.push(`info ${s} 1440: ${t.files} frames, ${kb(t.bytes)}, ${t.files ? kb(t.bytes / t.files) : "0 KB"} a frame (target about 25 KB)`);
  }
}
// raised on 2026-12-22: the whole story plays now (HANDOFF's 22 MB was for part of it). It streams scene by scene.
check("all 1440 frames", total, 56 * 1024 * 1024);
let port = 0;
for (const s of readdirSync("public/films")) port += dirSize(join("public/films", s, "port")).bytes;
check("all phone frames", port, 26 * 1024 * 1024);
console.log(rows.join("\n"));
