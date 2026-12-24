"use client";
// JUST: a leash lies across the word that lets us off. Tug the end you hold and it runs back to him, he hears the next
// excuse, and it runs out again and strikes out the same word. At rest the leash is a plain picture (also without script);
// while it runs, a canvas draws the same picture along its own path.
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/story/asset";
import { odd } from "@/content/oddbone";
import { Chew } from "./Chew";
import { Cta, Pic, type In } from "./parts";
import { buzz, calm } from "./tear";

const INK = "#12362e", PAPER = "#f4e7cd";
// the way the leash lies, from his collar to your hand, in the units of each picture
const WAY = {
  wide: { w: 1600, h: 760, collar: [1242, 411, 1280, 430, 1326, 435, 1373, 420, 1408, 392, 1430, 377, 1486, 332], p: [1486, 332, 1530, 250, 1556, 170, 1530, 84, 1430, 50, 1310, 70, 1200, 130, 1090, 206, 990, 216, 950, 150, 1006, 96, 1072, 150, 1030, 250, 900, 300, 740, 304, 560, 286, 430, 292, 300, 304, 190, 302, 100, 316, 56, 380, 44, 470, 60, 556, 104, 612, 196, 618, 262, 638, 286, 684, 256, 728, 180, 742, 104, 728, 78, 686, 96, 650] },
  tall: { w: 1080, h: 1230, collar: [441, 904, 400, 925, 350, 930, 300, 914, 262, 884, 238, 868, 178, 820], p: [178, 820, 120, 770, 72, 694, 52, 590, 48, 490, 62, 398, 116, 354, 210, 352, 330, 344, 450, 330, 590, 322, 730, 336, 840, 320, 880, 232, 818, 152, 728, 184, 736, 292, 806, 366, 910, 394, 996, 464, 1030, 580, 1026, 730, 1016, 870, 984, 972, 890, 992, 794, 988, 724, 1020, 700, 1078, 730, 1136, 812, 1162, 904, 1150, 956, 1104, 964, 1050] },
};
const BACK = 340, WAIT = 260, OUT = 1050; // ms: back to him, the new words, out again

function Dog() {
  return (
    <svg className="just__dog" viewBox="-46 24 494 620" aria-hidden="true">
      <path fill={INK} d="M150 196 C118 236 96 286 80 344 C56 404 34 454 32 512 C30 552 40 580 56 600 C36 600 14 592 0 574 C-16 552 -46 560 -44 588 C-40 622 6 640 60 640 L406 640 C428 640 430 612 408 604 C392 598 376 598 364 598 C358 556 354 520 358 474 C364 420 368 372 356 326 C350 304 342 290 336 262 C330 236 330 214 340 192 C360 176 386 168 408 154 C426 142 438 126 442 108 C446 88 436 74 418 70 C396 65 372 64 350 58 C332 46 310 36 284 32 C246 24 204 34 176 58 C138 92 132 150 150 208 Z"/>
      <path fill={PAPER} d="M326 296 C350 340 350 402 341 452 C335 486 333 516 335 548 C316 516 302 468 301 420 C300 372 310 328 326 296Z"/>
      <path fill={PAPER} d="M330 88 C352 78 388 80 416 86 C424 96 424 112 414 126 C400 146 368 154 338 170 C322 178 306 172 300 154 C292 128 304 100 330 88Z"/>
      <path fill={PAPER} d="M262 64 C276 50 298 52 306 66 C292 64 276 66 262 74Z"/>
      <path fill={INK} d="M402 66 C424 62 448 74 446 92 C442 108 418 110 408 98 C400 90 396 74 402 66Z"/>
      <path fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" d="M420 106 C418 124 400 134 376 138 C364 140 354 146 346 154"/>
      <path fill="none" stroke={PAPER} strokeWidth={6.5} strokeLinecap="round" d="M272 96 C280 86 296 88 302 100"/>
      <g fill={INK}><circle cx={352} cy={112} r={3} /><circle cx={368} cy={120} r={3} /><circle cx={346} cy={128} r={3} /></g>
      <path fill={INK} stroke={PAPER} strokeWidth={6.5} d="M206 74 C168 84 142 128 136 182 C132 224 150 246 172 236 C204 220 232 168 238 122 C240 94 228 74 206 74Z"/>
      <path fill="none" stroke={PAPER} strokeWidth={6.5} strokeLinecap="round" d="M290 466 C284 520 286 556 294 594 M88 530 C96 462 150 424 202 444 C240 460 250 512 236 560 C230 580 216 592 200 598 L292 600 M372 614 L372 627 M392 616 L392 627 M268 614 L268 628 M246 614 L246 628"/>
      <path fill="none" stroke={PAPER} strokeWidth={3.6} strokeLinecap="round" d="M292 172 l9 -2 M306 184 l8 -4 M322 72 l9 4 M316 58 l8 3"/>
    </svg>
  );
}

export function Just({ open, order }: In) {
  const t = odd.tops.just;
  const [k, setK] = useState(0); // how many tugs so far
  const what = t.excuses[k % t.excuses.length];
  const stage = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const tug = () => {
    const next = () => setK((n) => n + 1);
    const el = stage.current!, c = cv.current!, img = el.querySelector<HTMLImageElement>(".just__leash img")!, g = c.getContext("2d");
    if (el.dataset.run) return;
    if (calm() || !g || !img.complete || !img.naturalWidth) return next();
    const way = el.clientWidth > el.clientHeight * 1.3 ? WAY.wide : WAY.tall;
    const W = Math.round(el.clientWidth * Math.min(2, devicePixelRatio)), z = W / way.w, H = Math.round(way.h * z);
    c.width = W;
    c.height = H;
    const pts: [number, number][] = [];
    for (let i = 0; i < way.p.length; i += 2) pts.push([way.p[i] * z, way.p[i + 1] * z]);
    const len: number[] = [0];
    pts.forEach((q, i) => { if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])); });
    const all = len[len.length - 1];
    const draw = (f: number) => {
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, W, H);
      g.lineCap = g.lineJoin = "round";
      g.lineWidth = 60 * z; // his collar stays on
      g.beginPath();
      for (let i = 0; i < way.collar.length; i += 2) g.lineTo(way.collar[i] * z, way.collar[i + 1] * z);
      g.stroke();
      g.lineWidth = 124 * z;
      g.beginPath();
      g.moveTo(...pts[0]);
      const to = f * all;
      for (let i = 1; i < pts.length; i++) {
        if (len[i] <= to) { g.lineTo(...pts[i]); continue; }
        const s = (to - len[i - 1]) / (len[i] - len[i - 1]);
        if (s > 0) g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * s, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * s);
        break;
      }
      g.stroke();
      g.globalCompositeOperation = "source-in";
      g.drawImage(img, 0, 0, W, H);
    };
    draw(1);
    el.dataset.run = "back";
    buzz(12);
    const t0 = performance.now();
    let said = false;
    const step = (now: number) => {
      const at = now - t0;
      if (at < BACK) draw(1 - (at / BACK) ** 1.7);
      else if (at < BACK + WAIT) { if (!said) { said = true; draw(0); next(); el.dataset.run = "wait"; } }
      else if (at < BACK + WAIT + OUT) {
        el.dataset.run = "out";
        const p = (at - BACK - WAIT) / OUT;
        draw(1 - (1 - p) ** 2.6);
      } else {
        delete el.dataset.run;
        buzz(8);
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  return (
    <div className="just">
      <div className="just__stage" ref={stage}>
        <h1 id="top-h" tabIndex={-1}><span>{t.he}</span> <s>{t.just}</s> <span className="just__what" key={k}>{what}</span></h1>
        <Dog />
        <picture className="just__leash">
          <source media="(max-width: 760px)" srcSet={asset("/oddbone/t/leash-p.webp")} width={1080} height={1230} />
          <Pic name="t/leash" w={1600} h={760} eager />
        </picture>
        <canvas ref={cv} className="just__run" aria-hidden="true" />
        <p className="just__end">{t.end}</p>
        <button type="button" className="just__tug" onClick={tug}><span>{t.tug}</span></button>
        <p className="odd-sr" role="status">{k > 0 && `${t.he} ${what}`}</p>
        <Chew className="top__chew" turn={-12} />
      </div>
      <div className="just__do"><p className="lead">{open.body}</p><Cta order={order} /></div>
    </div>
  );
}
