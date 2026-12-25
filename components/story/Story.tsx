"use client";
// The scroll engine for Phase 1 (stills). Native scroll; GSAP ScrollTrigger turns each scene's scroll range into
// crossfades between its stills and the next scene. Copy plays once after the picture settles and leaves
// before the next one arrives (timings in lib/motion.ts, rules in docs/pear-motion-study.md). Runs only when <html> has the "live" class (set before paint, see app/layout.tsx).
// The WebGL2 canvas (lib/story/engine.ts) paints the whole story over the stills; the scene ranges stay the same.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import HairlineLayer from "../HairlineLayer";
import ChapterNav from "./ChapterNav";
import { hero } from "@/content/copy";
import { scenes } from "@/lib/story/scenes";
import { setupMotion, ease, dur, gap, move, push, handover } from "@/lib/motion";
import { createEngine, arriveShare, dusk as duskFor, type Engine } from "@/lib/story/engine";
import { startDiag, diag, note } from "@/lib/story/diag";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// scenes whose crop frame rests while the canvas plays their film: a frame drawn around a moving picture points at nothing.
const FILMED = (id: string) => id !== "s01";

export default function Story({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const html = document.documentElement;
      startDiag();
      // tell the fail safe in app/layout.tsx that the story script is here; if it already gave up, stay with the stills
      const gt = (window as unknown as { __gt?: { gl: boolean; ready: boolean; still: boolean } }).__gt;
      if (gt?.still) {
        note("still story: the page script came later than 6 seconds");
        diag.engine("off: still story (script arrived too late)");
        return;
      }
      if (gt) gt.ready = true;
      if (!html.classList.contains("live") || !root.current) {
        diag.engine("off: still story (reduced motion or save data, see notes)");
        return;
      }
      setupMotion();
      // the reader's own text size is very large: the small extras on the screen make room for the words
      html.classList.toggle("big-text", parseFloat(getComputedStyle(html).fontSize) > 22);

      const mm = gsap.matchMedia();
      mm.add({ phone: "(max-width: 899px)", short: "(max-width: 599px)", desk: "(min-width: 900px)" }, (mctx) => {
        const phone = Boolean(mctx.conditions?.phone);
        const short = Boolean(mctx.conditions?.short); // phones: less scrolling where there are no words
        const DUSK = duskFor(short);
        const sections = gsap.utils.toArray<HTMLElement>(".scene", root.current);
        const figs = sections.map((s) => s.querySelector<HTMLElement>(".fig")!);
        const topbar = document.getElementById("topbar");
        const layer = root.current!.querySelector<HTMLElement>(".hl")!;
        const label = layer.querySelector<HTMLElement>("[data-hl-label]")!;
        const ruler = layer.querySelector<HTMLElement>("[data-hl-ruler]")!;
        const frames = new Map(
          [...layer.querySelectorAll<HTMLElement>(".hl__frame")].map((f) => [f.dataset.for!, f]),
        );
        let current = -1;
        const cleanups: (() => void)[] = [];

        // The painted canvas (lib/story/engine.ts). Laptops with WebGL2 ("gl", set before paint) get the arrival
        // and the whole story on it; phones get everything between the hero and the form. Without it the still story shows, as in Phase 1.
        // a window opened narrow and then widened gets the canvas too
        if (!phone && gt?.gl) html.classList.add("gl");
        let glOn = !phone && html.classList.contains("gl");
        if (!phone && !glOn) note("laptop without the gl class: no WebGL2 in this browser, still story shown");
        let engine: Engine | null = null;
        let revealed = false;
        const revealHero = () => {
          if (revealed) return;
          revealed = true;
          html.classList.add("arrived");
          // the headline comes in word by word, each word rising out of its line and sharpening as it lands
          const h1 = sections[0]?.querySelector<HTMLElement>(".hero__h1");
          // phones: the headline is there from the first paint (globals.css), not after the scripts
          if (!h1 || phone) return;
          gsap.set(h1, { animation: "none", autoAlpha: 1, y: 0 });
          SplitText.create(h1, {
            type: "lines,words", mask: "lines", autoSplit: true,
            onSplit: (self) => gsap.fromTo(self.words,
              { yPercent: 105, filter: `blur(${move.blur}px)` },
              { yPercent: 0, filter: "blur(0px)", duration: dur.enter + 0.35, ease: ease.out, stagger: 0.055, delay: 0.1, clearProps: "filter" }),
          });
        };
        const failGl = () => {
          glOn = false;
          html.classList.remove("gl");
          frames.forEach((f, id) => f.toggleAttribute("data-on", id === sections[current]?.dataset.scene));
          revealHero();
        };
        let restores = 0;
        const startEngine = (skipArrival: boolean) => {
          if (!canvasRef.current) return;
          engine = createEngine({
            canvas: canvasRef.current, sections, phone, short, skipArrival,
            onArrived: revealHero, onFail: failGl,
            onRestored: () => {
              // a browser under memory pressure can take the canvas away and give it back; give up after three times
              if (++restores > 3) return;
              engine?.destroy();
              glOn = !phone;
              if (glOn) html.classList.add("gl");
              startEngine(true);
            },
          });
          if (!engine) glOn = false;
        };
        if (glOn || phone) startEngine(html.classList.contains("arrived"));
        if (!glOn) revealHero();

        const under = root.current!.querySelector<HTMLElement>(".hero__under");
        const heroWords = () => (under ? under.getBoundingClientRect().bottom + window.scrollY : 0);
        const activate = (i: number) => {
          if (i === current) return;
          current = i;
          const s = sections[i];
          // keep only nearby paintings in the layout, so lazy images load just ahead of the reader
          figs.forEach((f, j) => f.toggleAttribute("data-near", j + 1 >= i && j <= i + 2));
          if (topbar) {
            topbar.dataset.tone = s.dataset.tone ?? "light";
            // words scroll under the bar only in the flowing scenes: feather the bar there, nowhere else
            topbar.toggleAttribute("data-feather", s.hasAttribute("data-flow"));
          }
          layer.dataset.tone = s.dataset.tone ?? "light";
          layer.dataset.ground = s.dataset.ground ?? "";
          layer.toggleAttribute("data-flow", s.hasAttribute("data-flow"));
          label.textContent = s.dataset.label ?? "";
          // crop frames mark a detail in a still; over the moving film they would point at nothing
          frames.forEach((f, id) => f.toggleAttribute("data-on", id === s.dataset.scene && !(glOn && FILMED(id))));
          ruler.toggleAttribute("data-on", s.dataset.chapter === "work" && !!s.dataset.label);
        };

        // Words that are off stage are see through, never hidden: screen readers can read them and Tab can reach their
        // links. Focus landing on one brings its scene on (the words are fixed, so the browser cannot scroll there itself).
        const stops = new Map<HTMLElement, () => number>();
        const onFocus = (e: FocusEvent) => {
          const sec = (e.target as HTMLElement).closest<HTMLElement>(".scene");
          const stop = sec && stops.get(sec);
          if (!stop || sec.querySelector(".copy")?.hasAttribute("data-on")) return;
          window.scrollTo({ top: stop(), behavior: "instant" });
        };
        root.current!.addEventListener("focusin", onFocus);
        cleanups.push(() => root.current?.removeEventListener("focusin", onFocus));

        sections.forEach((sec, i) => {
          const fig = figs[i];
          const pics = fig.querySelectorAll<HTMLElement>(":scope > .pic");
          const copy = sec.querySelector<HTMLElement>(".copy");
          const flow = sec.hasAttribute("data-flow") || (phone && i === 0);
          // scene 20 is the footer: a plain block at the end of the page that scrolls in whole
          if (sec.dataset.chapter === "footer") return;

          // 1. the painting arrives: a crossfade over the last third of a screen before the scene starts,
          //    or, at a chapter break, its own hand over (lib/motion.ts, handover)
          const kind = handover[sec.dataset.scene ?? ""];
          if (i > 0) {
            // phones, scene 18: the Herald's band is in place before the form's words climb out from behind it
            const arrive = phone && sec.dataset.scene === "s18"
              ? { trigger: sec, start: "top 92%", end: "top 48%", scrub: true }
              : { trigger: sec, start: `top ${arriveShare(sec.dataset.scene!, phone, short) * 100}%`, end: "top top", scrub: true };
            if (kind === "rise") {
              fig.dataset.wipe = kind;
              gsap.set(fig, { autoAlpha: 1 });
              gsap.fromTo(fig, { "--wipe": "0%" }, {
                "--wipe": "118%", ease: ease.scrub,
                scrollTrigger: { ...arrive, start: short ? arrive.start : "top 80%" },
              });
            } else {
              gsap.fromTo(fig, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: arrive });
            }
            if (kind === "zoomThrough") {
              const prevSc = scenes.find((x) => x.id === sections[i - 1].dataset.scene);
              const pf = !phone && prevSc?.frame;
              gsap.fromTo(figs[i - 1].querySelectorAll(".pic"), { scale: 1 }, {
                scale: phone ? 1.35 : 1.8, ease: ease.scrub,
                transformOrigin: pf ? `${((pf[0] + pf[2]) / 2) * 100}% ${((pf[1] + pf[3]) / 2) * 100}%` : "50% 50%",
                scrollTrigger: { ...arrive, start: short ? arrive.start : "top 80%" },
              });
            }
          }

          // 2. scenes with two stills crossfade from first to last early in the scene
          // the words leave just before the next picture starts to arrive: how much of the screen the next scene has reached
          const next = sections[i + 1]?.dataset;
          const out = next?.chapter === "footer" ? 98 : (next?.scene === "s18" ? DUSK + arriveShare("s17", phone) : arriveShare(next?.scene ?? "", phone, short)) * 100 + 8;
          const dusk = fig.querySelector(".dusk");
          if (dusk) {
            const falls = (DUSK - 0.2) * 100;
            gsap.fromTo(dusk, { autoAlpha: 0 }, {
              autoAlpha: 1, ease: "none",
              scrollTrigger: { trigger: sections[i + 1], start: `top ${falls}%`, end: "top 100%", scrub: true },
            });
          }
          let copyIn = 0;
          if (pics.length > 1) {
            gsap.fromTo(pics[1], { autoAlpha: 0 }, {
              autoAlpha: 1, ease: "none",
              scrollTrigger: { trigger: sec, start: "top -10%", end: "top -50%", scrub: true },
            });
            copyIn = 50;
          }
          const own = scenes.find((x) => x.id === sec.dataset.scene);
          const at = (short ? own?.short?.copyAt : undefined) ?? own?.copyAt;
          if (at !== undefined) copyIn = at;

          // 2b. no dead holds: the painting keeps a slow push in for as long as it is on screen, toward the
          //     detail its crop frame marks (or the centre), so the page never sits still for long
          const sc = scenes.find((x) => x.id === sec.dataset.scene);
          const fr = !phone && sc?.frame;
          // a scene that opens on the same still the last one ended on carries on from where that push stopped
          const prev = scenes[scenes.indexOf(sc!) - 1];
          const amount = phone ? push.phone : push.desk;
          const from = prev && sc && prev.stills.at(-1) === sc.stills[0] ? amount : 1;
          // the canvas paints this scene and has its own push; the constellation over scene 18 must not drift from it
          if (!glOn) gsap.fromTo(fig, { scale: from }, {
            scale: from + (amount - 1), ease: ease.scrub,
            transformOrigin: fr ? `${((fr[0] + fr[2]) / 2) * 100}% ${((fr[1] + fr[3]) / 2) * 100}%` : phone && sec.dataset.scene === "s18" ? "50% 100%" : "50% 50%",
            scrollTrigger: { trigger: sec, start: i === 0 ? "top top" : "top bottom", end: "bottom top", scrub: true },
          });

          // 3. copy: the words wait until the picture has settled, then play once (not scrubbed):
          //    the headline sharpens from a blur as it rises, the chip, hairline and body follow a beat later.
          //    They leave together in a quick blur fade before the next picture arrives, and replay on the way back.
          if (copy && !flow) {
            if (i === 0) {
              // the hero words leave first, clipped away toward the left, before the picture changes
              const shut = "inset(-10% 100% -10% -10%)", open = "inset(-10% -10% -10% -10%)";
              copy.setAttribute("data-on", "");
              stops.set(sec, () => 0);
              ScrollTrigger.create({
                trigger: sec, start: "bottom 90%",
                onToggle: (self) => copy.toggleAttribute("data-on", !self.isActive),
                end: "max",
                onEnter: () => gsap.to(copy, { clipPath: shut, opacity: 0, duration: dur.exit + 0.15, ease: ease.inOut, overwrite: true }),
                onLeaveBack: () => gsap.to(copy, { clipPath: open, opacity: 1, duration: dur.enter, ease: ease.out, overwrite: true }),
              });
            } else {
              const block = copy.querySelector<HTMLElement>(".copy__inner > *") ?? copy;
              const parts = [...block.children].filter((el) => !el.classList.contains("crop")) as HTMLElement[];
              const lead = parts.find((el) => /^H[1-3]$/.test(el.tagName)) ?? parts[0];
              const support = parts.filter((el) => el !== lead);
              gsap.set(copy, { opacity: 0 });
              // words taller than the screen (short windows, large text): they travel up as you scroll, so every line is seen
              const inner = copy.querySelector<HTMLElement>(".copy__inner");
              if (inner) {
                const r = inner.getBoundingClientRect(), H = window.innerHeight, barH = topbar?.offsetHeight ?? 64;
                const from = Math.max(0, barH + 14 - r.top), to = Math.min(0, H - 18 - r.bottom);
                if (next?.scene !== "sample" && (from > 1 || to < -1)) {
                  gsap.fromTo(inner, { y: from }, {
                    y: to, ease: "none",
                    scrollTrigger: { trigger: sec, start: `top -${(copyIn || 0) + (short ? 8 : 20)}%`, end: `bottom ${out + (short ? 8 : 27)}%`, scrub: true },
                  });
                }
              }
              // the ads and the sample audit lie on one sheet of parchment: the ads travel up with the page as the audit follows
              const sameSheet = next?.scene === "sample";
              if (sameSheet && inner) {
                gsap.fromTo(inner, { y: 0 }, {
                  y: () => -window.innerHeight, ease: ease.scrub,
                  scrollTrigger: { trigger: sec, start: "bottom bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
                });
              }
              stops.set(sec, () => sec.getBoundingClientRect().top + window.scrollY + ((copyIn || 0) / 100 + 0.12) * window.innerHeight);
              const enter = gsap.timeline({ paused: true, defaults: { ease: ease.out } })
                .set(copy, { opacity: 1, y: 0, filter: "none" })
                .fromTo(lead, { opacity: 0, y: move.rise, filter: `blur(${move.blur}px)` },
                  { opacity: 1, y: 0, filter: "blur(0px)", duration: dur.enter, clearProps: "filter" }, gap.settle)
                .fromTo(support, { opacity: 0, y: move.riseSmall },
                  { opacity: 1, y: 0, duration: dur.follow, stagger: 0.06 }, `<${gap.follow}`);
              // a script word in the headline writes itself on, left to right, as the headline lands
              const script = lead?.querySelector<HTMLElement>(".script");
              if (script) {
                enter.fromTo(script, { clipPath: "inset(-20% 100% -40% -5%)" },
                  { clipPath: "inset(-20% -5% -40% -5%)", duration: 0.9, ease: ease.inOut, clearProps: "clipPath" }, gap.settle + 0.15);
              }
              // Questions: the card strip grows from small with the scroll as the scene opens
              const strip = block.querySelector<HTMLElement>(".qs__viewport");
              if (strip) {
                gsap.fromTo(strip, { scale: 0.78 }, {
                  scale: 1, ease: ease.scrub,
                  scrollTrigger: { trigger: sec, start: copyIn ? `top -${copyIn}%` : "top 8%", end: `top -${copyIn + 30}%`, scrub: true },
                });
              }
              let leave: gsap.core.Tween | null = null;
              const show = () => { leave?.kill(); copy.setAttribute("data-on", ""); enter.restart(); };
              const hide = () => {
                enter.pause();
                copy.removeAttribute("data-on");
                leave = gsap.to(copy, { opacity: 0, y: -move.riseSmall, filter: "blur(4px)", duration: dur.exit, ease: ease.out });
              };
              ScrollTrigger.create({
                // starts as the picture finishes arriving; leaves just before the next picture starts (bottom 80%)
                trigger: sec, start: copyIn ? `top -${copyIn}%` : "top 8%", end: sameSheet ? "bottom 6%" : `bottom ${out}%`,
                onEnter: show, onEnterBack: show, onLeave: hide, onLeaveBack: hide,
              });
            }
          }

        });

        // The scene under the middle of the screen owns the top bar tone, running head and counter.
        // Edges are measured on every refresh, so big jumps (keyboard, links) always land on the right scene.
        let edges: number[] = [];
        // frames are stored in image uv; the paintings are 16:9 and cover the viewport, so map them the same way
        const placeFrames = () => {
          const W = window.innerWidth, H = window.innerHeight;
          const k = Math.max(W / 16, H / 9), dw = 16 * k, dh = 9 * k, ox = (W - dw) / 2, oy = (H - dh) / 2;
          for (const sc of scenes) {
            const f = sc.frame && frames.get(sc.id);
            if (!f || !sc.frame) continue;
            const [x0, y0, x1, y1] = sc.frame;
            f.style.setProperty("--x", `${Math.round(ox + x0 * dw)}px`);
            f.style.setProperty("--y", `${Math.round(oy + y0 * dh)}px`);
            const w = Math.round((x1 - x0) * dw), h = Math.round((y1 - y0) * dh);
            f.style.setProperty("--w", w + "px");
            f.style.setProperty("--h", h + "px");
          }
        };
        const measure = () => {
          edges = sections.map((s) => s.getBoundingClientRect().top + window.scrollY);
          placeFrames();
          engine?.measure();
        };
        // the light goes at the end of scene 16, on the way to the form: the bar and the numerals turn with the picture
        let night: boolean | null = null;
        const toneOfTurn = () => {
          if (sections[current]?.dataset.scene !== "s16" || edges[current + 1] === undefined) { night = null; return; }
          const isNight = window.scrollY > edges[current + 1] - (DUSK - 0.46 * (DUSK - 0.8)) * window.innerHeight;
          if (isNight === night) return;
          night = isNight;
          const tone = isNight ? "dark" : "light";
          if (topbar) topbar.dataset.tone = tone;
          layer.dataset.tone = tone;
        };
        const track = () => {
          const mid = window.scrollY + window.innerHeight / 2;
          let i = 0;
          while (i + 1 < edges.length && edges[i + 1] <= mid) i++;
          activate(i);
          toneOfTurn();
          // phones: the first screen scrolls like a page, so its words pass under the bar too
          // on a phone the first words scroll away under the bar, so it stays solid until the last line has passed
          if (phone && current <= 1) topbar?.toggleAttribute("data-feather", window.scrollY > 24 && window.scrollY < heroWords());
          // the ads travel up under the bar while the sample audit follows them
          if (sections[current + 1]?.dataset.scene === "sample" && window.scrollY > edges[current + 1] - window.innerHeight + 24) topbar?.setAttribute("data-feather", "");
          else if (!phone && sections[current]?.dataset.scene === "s12") topbar?.removeAttribute("data-feather");
          if (phone) {
            const words = current <= 1 && window.scrollY > 24 ? under?.getBoundingClientRect() : null;
            // and the record never lies on a scene's words or its button either
            const covered = [...(sections[current]?.querySelectorAll<HTMLElement>(":scope > .copy[data-on] :is(.block__body, .chapter-audit)") ?? [])].some((el) => {
              const r = el.getBoundingClientRect();
              return r.top < window.innerHeight - 12 && r.bottom > window.innerHeight - 80 && r.right > window.innerWidth - 88;
            });
            html.toggleAttribute("data-words", covered || (!!words && words.top < window.innerHeight - 20 && words.bottom > window.innerHeight - 190));
          }
        };
        ScrollTrigger.create({
          trigger: root.current, start: "top top", end: "bottom bottom",
          onRefresh: () => { measure(); track(); },
          onUpdate: track,
        });

        // The Work: a ruler beside the copy column fills as you read; the counter sits at its foot
        const work = sections.filter((s) => s.dataset.chapter === "work" && s.dataset.label);
        if (work.length) {
          ScrollTrigger.create({
            trigger: work[0], endTrigger: work[work.length - 1], start: "top top", end: "bottom bottom",
            onUpdate: (self) => {
              ruler.style.setProperty("--p", self.progress.toFixed(4));
            },
          });
        }

        // Scene 16: scroll picks the current question; a picked question scrolls the page there
        const qSec = sections.find((s) => s.querySelector(".qs"));
        const qs = qSec?.querySelector<HTMLElement>(".qs");
        if (qSec && qs) {
          const n = qs.querySelectorAll(".qs__item").length;
          let last = -1;
          let target: number | null = null;
          const free = () => { target = null; };
          const st = ScrollTrigger.create({
            trigger: qSec, start: "top -20%", end: `bottom ${(DUSK + arriveShare("s17", phone)) * 100 + 18}%`,
            onUpdate: (self) => {
              const idx = Math.min(n - 1, Math.floor(self.progress * n));
              // while the page travels to a picked question, the ones it passes do not count
              if (target !== null) { if (idx !== target) return; target = null; }
              if (idx !== last) {
                last = idx;
                qs.dispatchEvent(new CustomEvent("gt:q", { detail: idx }));
              }
            },
          });
          const onPick = contextSafe!((e: Event) => {
            const idx = (e as CustomEvent<number>).detail;
            last = idx;
            target = idx;
            window.scrollTo({ top: st.start + ((idx + 0.5) / n) * (st.end - st.start), behavior: "smooth" });
          });
          qs.addEventListener("gt:q-pick", onPick);
          const hands = ["wheel", "touchmove", "scrollend"] as const; // the reader takes over, or the page has arrived
          hands.forEach((h) => window.addEventListener(h, free, { passive: true }));
          cleanups.push(() => { qs.removeEventListener("gt:q-pick", onPick); hands.forEach((h) => window.removeEventListener(h, free)); });
        }

        // Scene 18 as one chain, picture first (docs/pear-motion-study.md, Q): the Herald rises in from the left,
        // Sirius flares, the other stars light outward from it, the lines join them; then the words and the glass
        // fields arrive. The picture part follows the scroll; the words play once.
        const lines = root.current!.querySelectorAll<SVGLineElement>(".cm__line");
        const s18 = lines[0]?.closest<HTMLElement>(".scene");
        if (s18) {
          const cm = s18.querySelector<SVGSVGElement>(".cm")!;
          const sirius = cm.querySelector<SVGCircleElement>("#sirius")!;
          const glow = cm.querySelector<SVGCircleElement>("#sirius-glow")!;
          const sx = +sirius.getAttribute("cx")!, sy = +sirius.getAttribute("cy")!;
          const others = [...cm.querySelectorAll<SVGCircleElement>(".cm__star")]
            .filter((c) => c !== sirius)
            .sort((a, b) => Math.hypot(+a.getAttribute("cx")! - sx, +a.getAttribute("cy")! - sy) - Math.hypot(+b.getAttribute("cx")! - sx, +b.getAttribute("cy")! - sy));
          const chain = gsap.timeline({
            defaults: { ease: ease.scrub },
            scrollTrigger: { trigger: s18, start: "top 60%", end: "top -45%", scrub: true },
          });
          if (!phone) chain.fromTo(s18.querySelectorAll(".pic"), { xPercent: -7, yPercent: 3 }, { xPercent: 0, yPercent: 0, ease: ease.out, duration: 0.35 }, 0);
          chain
            .fromTo(sirius, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.3)
            .fromTo(glow, { attr: { r: 0 }, autoAlpha: 0 }, { attr: { r: 4.4 }, autoAlpha: 1, duration: 0.08 }, 0.3)
            .to(glow, { attr: { r: 2.2 }, duration: 0.1 }, ">")
            .fromTo(others, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, stagger: 0.025 }, 0.36)
            .fromTo(lines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, stagger: 0.04 }, 0.45);

          // the thanks line is shorter than the fields it replaces: everything below moves, so measure again
          let tall = s18.offsetHeight;
          const ro = new ResizeObserver(() => { if (Math.abs(s18.offsetHeight - tall) > 2) { tall = s18.offsetHeight; ScrollTrigger.refresh(); } });
          ro.observe(s18);
          cleanups.push(() => ro.disconnect());

          const block = s18.querySelector<HTMLElement>(".copy .block");
          if (block) {
            const head = block.querySelector<HTMLElement>("h2");
            const body = block.querySelector<HTMLElement>(".block__body");
            const fields = block.querySelectorAll<HTMLElement>(".audit-form > *");
            const enter = gsap.timeline({ paused: true, defaults: { ease: ease.out } })
              .fromTo(head, { opacity: 0, y: move.rise, filter: `blur(${move.blur}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: dur.enter, clearProps: "filter" })
              .fromTo(body, { opacity: 0, y: move.riseSmall }, { opacity: 1, y: 0, duration: dur.follow }, `<${gap.follow}`)
              .fromTo(fields, { opacity: 0, x: 24, y: -8 }, { opacity: 1, x: 0, y: 0, duration: dur.follow, stagger: 0.07, clearProps: "transform" }, `<${gap.follow}`);
            ScrollTrigger.create({
              trigger: block, start: "top 85%",
              onEnter: () => enter.restart(),
              onLeaveBack: () => enter.pause(0),
            });
          }
        }

        // Scene 20, the footer: when it is half way up the screen the frame draws down, then the wordmark sharpens
        // in, the tagline and the mono row follow. Scrolling back above it resets it for next time.
        const foot = root.current!.querySelector<HTMLElement>(".foot");
        if (foot) {
          const q = (sel: string) => foot.querySelector<HTMLElement>(sel);
          const show = gsap.timeline({ paused: true, defaults: { ease: ease.out } })
            .fromTo(q(".foot__frame"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: dur.draw, ease: ease.inOut, clearProps: "clipPath" })
            .fromTo(q(".foot__mark"), { opacity: 0, y: move.rise, filter: `blur(${move.blur}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: dur.enter, clearProps: "filter" }, 0.2)
            .fromTo(q(".foot__tag"), { opacity: 0, y: move.riseSmall }, { opacity: 1, y: 0, duration: dur.follow }, `<${gap.follow}`)
            .fromTo(q(".foot__row"), { opacity: 0 }, { opacity: 1, duration: dur.follow }, `<${gap.follow}`);
          // the painting rises over the last scene with a soft top edge that firms up as it fills the screen
          const footFig = foot.closest(".scene")?.querySelector<HTMLElement>(".fig");
          if (footFig) {
            gsap.fromTo(footFig, { "--fe": "40%" }, {
              "--fe": "0%", ease: ease.scrub,
              scrollTrigger: { trigger: footFig, start: "top bottom", end: "top top", scrub: true },
            });
          }
          ScrollTrigger.create({
            trigger: foot, start: "top 50%",
            onEnter: () => show.restart(),
            onLeaveBack: () => show.pause(0),
          });
        }

        const footLoop = root.current!.querySelector<HTMLVideoElement>(".foot-loop");
        // Scene 1: the hero loop starts only after the poster is on screen, on laptops with data to spare
        const video = root.current!.querySelector<HTMLVideoElement>(".hero-loop");
        const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
        if (!phone && video && !nav.connection?.saveData) {
          const start = () => {
            if (video.hasAttribute("data-held")) return; // held on an earlier visit to this page
            if (!video.src) video.src = video.dataset.src ?? "";
            video.addEventListener("playing", () => video.setAttribute("data-on", ""), { once: true });
            video.play().catch(() => {});
          };
          if (document.readyState === "complete") start();
          else window.addEventListener("load", start, { once: true });
          const hold = root.current!.querySelector<HTMLButtonElement>("[data-hold]");
          const onHold = () => {
            const held = video.toggleAttribute("data-held");
            if (hold?.firstElementChild) hold.firstElementChild.textContent = held ? hero.play : hero.hold;
            if (held) { video.pause(); footLoop?.pause(); }
            else video.play().catch(() => {});
          };
          video.addEventListener("playing", () => { if (hold) hold.hidden = false; }, { once: true });
          hold?.addEventListener("click", onHold);
          cleanups.push(() => hold?.removeEventListener("click", onHold));
          // it rests while the hero is off screen
          const io = new IntersectionObserver(([e]) => {
            if (!video.src || video.hasAttribute("data-held")) return;
            if (e.isIntersecting) video.play().catch(() => {});
            else video.pause();
          });
          io.observe(sections[0]);
          cleanups.push(() => io.disconnect());
        }

        // Scene 20: the footer painting moves softly while it is on screen (laptops). The hero's PAUSE holds it too.
        if (!phone && footLoop && !nav.connection?.saveData) {
          footLoop.addEventListener("playing", () => footLoop.setAttribute("data-on", ""), { once: true });
          const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting || video?.hasAttribute("data-held")) return footLoop.pause();
            if (!footLoop.src) footLoop.src = footLoop.dataset.src ?? "";
            footLoop.play().catch(() => {});
          }, { rootMargin: "50% 0px" });
          io.observe(footLoop);
          cleanups.push(() => { io.disconnect(); footLoop.pause(); });
        }

        measure();
        track();
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          cleanups.forEach((c) => c());
          engine?.destroy();
          if (topbar) {
            topbar.dataset.tone = "light";
            topbar.removeAttribute("data-feather");
          }
          figs.forEach((f, j) => f.toggleAttribute("data-near", j < 2));
          video?.pause();
        };
      });
    },
    { scope: root },
  );

  return (
    <main id="story" ref={root} className="story">
      <HairlineLayer variant="story" scenes={scenes} />
      <ChapterNav />
      {children}
      <canvas ref={canvasRef} className="gl-canvas" aria-hidden="true" />
    </main>
  );
}
