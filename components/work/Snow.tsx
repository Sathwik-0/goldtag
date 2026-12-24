"use client";
// Snow over the Starbucks section, behind the posts. Scroll fast and the globe is shaken: the flakes swirl up,
// then settle back into falling. Off with reduced motion, asleep when the section is off screen.
import { useEffect, useRef } from "react";

export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g || !document.documentElement.classList.contains("live")) return;
    let raf = 0, on = false, last = 0, y0 = window.scrollY, gust = 0, W = 0, H = 0;
    const N = window.innerWidth < 900 ? 70 : 150;
    const f = Array.from({ length: N }, (_, i) => ({ x: (i * 0.8191725) % 1, y: (i * 0.6710436) % 1, z: 0.35 + 0.65 * ((i * 0.5497005) % 1), a: i }));
    const size = () => { const k = Math.min(1.5, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); };
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016), dy = window.scrollY - y0;
      last = now; y0 = window.scrollY;
      gust += (Math.max(-2600, Math.min(2600, dy / dt)) - gust) * (1 - Math.exp(-dt / 0.18));
      const wild = Math.min(1, Math.abs(gust) / 1600);
      g.clearRect(0, 0, W, H);
      g.fillStyle = "#fff";
      for (const s of f) {
        s.a += dt * (0.7 + 7 * wild * s.z);
        s.x += ((Math.sin(s.a) * (14 + 260 * wild) + 8) * s.z * dt) / W;
        s.y += ((46 * s.z - gust * 0.22 * s.z + Math.cos(s.a * 1.3) * 150 * wild) * dt) / H;
        s.x -= Math.floor(s.x); s.y -= Math.floor(s.y);
        g.globalAlpha = 0.25 + 0.6 * s.z;
        g.beginPath(); g.arc(s.x * W, s.y * H, 0.8 + 2.3 * s.z * s.z, 0, 7); g.fill();
      }
      if (on) raf = requestAnimationFrame(tick);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); y0 = window.scrollY; raf = requestAnimationFrame(tick); } });
    io.observe(cv);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return <div className="wk-snow" aria-hidden="true"><canvas ref={ref} /></div>;
}
