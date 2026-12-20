// npm run scrollclip -- <chapter> [W H secs]: records the home page scrolling through a chapter at a steady pace and
// writes review/phase2/chapter<N>_<W>x<H>.mp4 (960 wide, no audio). Needs the site on http://localhost:3100.
// Uses the browser's screencast and keeps one frame per 1/20 s slot. Software WebGL is slow, so the clip shows
// order and look, not smoothness: check that on a real device.
import { chromium, devices } from "playwright";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

// where each chapter starts and ends (scene ids; the end is the scene whose top ends the clip)
const CHAPTERS = { 1: ["s01", "s08"] };
const [ch = "1", w = "1440", h = "900", secs = "24"] = process.argv.slice(2);
const range = CHAPTERS[ch];
if (!range) { console.error("scrollclip: chapters", Object.keys(CHAPTERS).join(", ")); process.exit(1); }
const phone = +w < 900;
const tmp = mkdtempSync(join(tmpdir(), "clip-"));
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext(phone ? { ...devices["iPhone 13"], viewport: { width: +w, height: +h }, deviceScaleFactor: 1 } : { viewport: { width: +w, height: +h } });
const p = await ctx.newPage();
await p.goto("http://localhost:3100/", { waitUntil: "load" });
const cdp = await ctx.newCDPSession(p);
const frames = [];
cdp.on("Page.screencastFrame", (f) => {
  frames.push({ t: f.metadata.timestamp, data: f.data });
  cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 80, maxWidth: 960, maxHeight: 960 });
await p.waitForTimeout(4000); // the arrival and the headline
const top = (id) => p.evaluate((s) => Math.round(document.querySelector(`[data-scene="${s}"]`).getBoundingClientRect().top + scrollY), id);
const y0 = await top(range[0]);
const y1 = await top(range[1]);
const steps = Math.round(+secs * 20);
const t0 = Date.now();
for (let i = 1; i <= steps; i++) {
  await p.evaluate((v) => window.scrollTo(0, v), Math.round(y0 + ((y1 - y0) * i) / steps));
  const wait = t0 + i * 50 - Date.now();
  if (wait > 0) await p.waitForTimeout(wait);
}
await p.waitForTimeout(2000);
await cdp.send("Page.stopScreencast");
await b.close();

const start = frames[0].t, end = frames.at(-1).t;
let k = 0, n = 0;
for (let s = start; s <= end; s += 0.05) {
  while (k + 1 < frames.length && frames[k + 1].t <= s) k++;
  writeFileSync(join(tmp, `f${String(n++).padStart(5, "0")}.jpg`), Buffer.from(frames[k].data, "base64"));
}
mkdirSync("review/phase2", { recursive: true });
const out = `review/phase2/chapter${ch}_${w}x${h}.mp4`;
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "20", "-i", join(tmp, "f%05d.jpg"),
  "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28", "-movflags", "+faststart", out]);
rmSync(tmp, { recursive: true, force: true });
console.log(out, `${n} frames, ${(n / 20).toFixed(1)} s, scrolled ${y1 - y0} px, raw screencast frames ${frames.length}`);
