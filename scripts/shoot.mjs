// npm run shoot -- <path or scene id> ...   (server must run on :3000, npm run build && npm start)
// Saves 1440x900 and 390x844 shots, downscaled to 1280 px JPEG, into review/<dir> (SHOOT_DIR, default review/shots).
// Scene ids (s04) scroll to the scene's start, middle and end once the story exists (data-scene attributes).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const outDir = process.env.SHOOT_DIR ?? "review/shots";
const targets = process.argv.slice(2);
if (!targets.length) { console.error("usage: npm run shoot -- / /about s04"); process.exit(1); }
mkdirSync(outDir, { recursive: true });
mkdirSync("/tmp/shoot", { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"],
});
const sizes = [{ w: 1440, h: 900, tag: "desk" }, { w: 390, h: 844, tag: "phone" }];

async function save(page, name) {
  const png = `/tmp/shoot/${name}.png`;
  await page.screenshot({ path: png });
  execFileSync("convert", [png, "-resize", "1280x>", "-quality", "80", `${outDir}/${name}.jpg`]);
  rmSync(png);
  console.log(`${outDir}/${name}.jpg`);
}

for (const size of sizes) {
  const page = await browser.newPage({ viewport: { width: size.w, height: size.h } });
  page.on("console", (m) => { if (m.type() === "error") console.log(`[console ${size.tag}] ${m.text()}`); });
  page.on("pageerror", (e) => console.log(`[pageerror ${size.tag}] ${e.message}`));
  for (const t of targets) {
    if (t.startsWith("/")) {
      await page.goto(base + t, { waitUntil: "networkidle" });
      await page.waitForTimeout(800);
      await save(page, `${t === "/" ? "home" : t.slice(1).replaceAll("/", "_")}_${size.tag}`);
    } else {
      await page.goto(base + "/", { waitUntil: "networkidle" });
      const el = await page.$(`[data-scene="${t}"]`);
      if (!el) { console.log(`no scene ${t} on the page yet`); continue; }
      const box = await el.evaluate((n) => { const r = n.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; });
      for (const [k, f] of [["start", 0], ["mid", 0.5], ["end", 0.95]]) {
        await page.evaluate((y) => scrollTo(0, y), box.top + box.h * f);
        await page.waitForTimeout(700);
        await save(page, `${t}_${k}_${size.tag}`);
      }
    }
  }
  await page.close();
}
await browser.close();
