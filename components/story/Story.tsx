"use client";
// The scroll engine for Phase 1 (stills). Native scroll; GSAP ScrollTrigger turns each scene's scroll range into
// crossfades between its stills and the next scene, and fades its copy in after the picture settles and out
// before the next one arrives. Runs only when <html> has the "live" class (set before paint, see app/layout.tsx).
// Phase 2 swaps the stills for the WebGL2 canvas and frame sequences; the scene ranges stay the same.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Story({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLParagraphElement>(null);
  const counter = useRef<HTMLParagraphElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const html = document.documentElement;
      if (!html.classList.contains("live") || !root.current) return;

      const mm = gsap.matchMedia();
      mm.add({ phone: "(max-width: 899px)", desk: "(min-width: 900px)" }, (mctx) => {
        const phone = Boolean(mctx.conditions?.phone);
        const sections = gsap.utils.toArray<HTMLElement>(".scene", root.current);
        const figs = sections.map((s) => s.querySelector<HTMLElement>(".fig")!);
        const topbar = document.getElementById("topbar");
        let current = -1;
        const cleanups: (() => void)[] = [];

        const activate = (i: number) => {
          if (i === current) return;
          current = i;
          const s = sections[i];
          // keep only nearby paintings in the layout, so lazy images load just ahead of the reader
          figs.forEach((f, j) => f.toggleAttribute("data-near", j + 1 >= i && j <= i + 2));
          if (topbar) {
            topbar.dataset.tone = s.dataset.tone ?? "light";
            // text scrolls under the bar in flow scenes, so the bar gets a soft ground there
            topbar.toggleAttribute("data-solid", s.hasAttribute("data-flow"));
          }
          if (head.current) {
            head.current.textContent = s.dataset.label ?? "";
            head.current.dataset.tone = s.dataset.tone ?? "light";
          }
          if (counter.current) {
            counter.current.toggleAttribute("data-on", s.dataset.chapter === "work" && !!s.dataset.label);
            counter.current.dataset.tone = s.dataset.tone ?? "light";
          }
        };

        sections.forEach((sec, i) => {
          const fig = figs[i];
          const pics = fig.querySelectorAll<HTMLElement>(".pic");
          const copy = sec.querySelector<HTMLElement>(".copy");
          const flow = sec.hasAttribute("data-flow") || (phone && i === 0);

          // 1. the painting arrives: crossfade over the last third of a screen before the scene starts
          if (i > 0) {
            gsap.fromTo(fig, { autoAlpha: 0 }, {
              autoAlpha: 1, ease: "none",
              scrollTrigger: { trigger: sec, start: "top 35%", end: "top top", scrub: true },
            });
          }

          // 2. scenes with two stills crossfade from first to last early in the scene
          let copyIn = 0;
          if (pics.length > 1) {
            gsap.fromTo(pics[1], { autoAlpha: 0 }, {
              autoAlpha: 1, ease: "none",
              scrollTrigger: { trigger: sec, start: "top -10%", end: "top -50%", scrub: true },
            });
            copyIn = 50;
          }

          // 3. copy enters after the picture settles and leaves before the next one arrives
          if (copy && !flow) {
            if (i > 0) {
              gsap.fromTo(copy, { autoAlpha: 0, y: 20 }, {
                autoAlpha: 1, y: 0, ease: "none",
                scrollTrigger: { trigger: sec, start: `top -${copyIn}%`, end: `top -${copyIn + 20}%`, scrub: true },
              });
            }
            gsap.fromTo(copy, { autoAlpha: 1, y: 0 }, {
              autoAlpha: 0, y: -20, ease: "none", immediateRender: false,
              scrollTrigger: { trigger: sec, start: "bottom 55%", end: "bottom 35%", scrub: true },
            });
          }

        });

        // The scene under the middle of the screen owns the top bar tone, running head and counter.
        // Edges are measured on every refresh, so big jumps (keyboard, links) always land on the right scene.
        let edges: number[] = [];
        const measure = () => { edges = sections.map((s) => s.getBoundingClientRect().top + window.scrollY); };
        const track = () => {
          const mid = window.scrollY + window.innerHeight / 2;
          let i = 0;
          while (i + 1 < edges.length && edges[i + 1] <= mid) i++;
          activate(i);
          topbar?.toggleAttribute("data-scrolled", window.scrollY > 40);
        };
        ScrollTrigger.create({
          trigger: root.current, start: "top top", end: "bottom bottom",
          onRefresh: () => { measure(); track(); },
          onUpdate: track,
        });

        // The Work: percentage through the chapter in the right margin
        const work = sections.filter((s) => s.dataset.chapter === "work" && s.dataset.label);
        if (work.length && counter.current) {
          const out = counter.current;
          ScrollTrigger.create({
            trigger: work[0], endTrigger: work[work.length - 1], start: "top top", end: "bottom bottom",
            onUpdate: (self) => { out.textContent = `${Math.round(self.progress * 100)}%`; },
          });
        }

        // Scene 16: scroll picks the current question; a picked question scrolls the page there
        const qSec = sections.find((s) => s.querySelector(".qs"));
        const qs = qSec?.querySelector<HTMLElement>(".qs");
        if (qSec && qs) {
          const n = qs.querySelectorAll(".qs__item").length;
          let last = -1;
          const st = ScrollTrigger.create({
            trigger: qSec, start: "top -20%", end: "bottom 80%",
            onUpdate: (self) => {
              const idx = Math.min(n - 1, Math.floor(self.progress * n));
              if (idx !== last) {
                last = idx;
                qs.dispatchEvent(new CustomEvent("gt:q", { detail: idx }));
              }
            },
          });
          const onPick = contextSafe!((e: Event) => {
            const idx = (e as CustomEvent<number>).detail;
            last = idx;
            window.scrollTo({ top: st.start + ((idx + 0.5) / n) * (st.end - st.start), behavior: "smooth" });
          });
          qs.addEventListener("gt:q-pick", onPick);
          cleanups.push(() => qs.removeEventListener("gt:q-pick", onPick));
        }

        // Scene 18: lines of light join the stars as the scene enters
        const lines = root.current!.querySelectorAll<SVGLineElement>(".cm__line");
        const s18 = lines[0]?.closest<HTMLElement>(".scene");
        if (s18) {
          gsap.fromTo(lines, { strokeDashoffset: 1 }, {
            strokeDashoffset: 0, ease: "none", stagger: 0.12,
            scrollTrigger: { trigger: s18, start: "top 20%", end: "top -40%", scrub: true },
          });
        }

        // Scene 1: the hero loop starts only after the poster is on screen, on laptops with data to spare
        const video = root.current!.querySelector<HTMLVideoElement>(".hero-loop");
        const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
        if (!phone && video && !nav.connection?.saveData) {
          const start = () => {
            if (!video.src) video.src = video.dataset.src ?? "";
            video.addEventListener("playing", () => video.setAttribute("data-on", ""), { once: true });
            video.play().catch(() => {});
          };
          if (document.readyState === "complete") start();
          else window.addEventListener("load", start, { once: true });
        }

        measure();
        track();
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          cleanups.forEach((c) => c());
          if (topbar) {
            topbar.dataset.tone = "light";
            topbar.removeAttribute("data-solid");
            topbar.removeAttribute("data-scrolled");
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
      <p ref={head} className="runhead label" aria-hidden="true" />
      <p ref={counter} className="counter label" aria-hidden="true" />
      {children}
    </main>
  );
}
