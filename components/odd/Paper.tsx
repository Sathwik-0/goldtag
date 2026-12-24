"use client";
// The two openings made of paper. FOUND: every strip has a chew taped to it; pull one off and he eats it.
// THE RECEIPT: tear it off and the till prints the next copy: yours, the vet's, the dog's.
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/story/asset";
import { odd } from "@/content/oddbone";
import { Chew } from "./Chew";
import { Cta, Head, Pic, type In } from "./parts";
import { buzz, calm, lift, pull, run, type Body } from "./tear";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---- FOUND: a street poster ---- */
const STRIPS = 10, TAKEN = 4; // someone was here before you

export function Found({ open, order }: In) {
  const t = odd.tops.found;
  const sheet = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState<number[]>([TAKEN]);
  const [ate, setAte] = useState(0);
  const [all, setAll] = useState(false);
  const [focus, setFocus] = useState(0); // one stop for the Tab key, arrows move along the strips
  const off = useRef(new Set([TAKEN]));

  const strips = () => [...(row.current?.children ?? [])] as HTMLElement[];
  const left = () => strips().map((el, i) => (el.offsetWidth && !off.current.has(i) ? i : -1)).filter((i) => i >= 0);
  const eaten = () => { setAte((n) => n + 1); };

  const take = (i: number) => {
    off.current.add(i);
    setGone([...off.current]);
    const rest = left();
    setFocus(rest.find((k) => k > i) ?? rest[rest.length - 1] ?? 0);
    if (!rest.length) setAll(true);
    buzz(12);
  };
  const snap = (i: number) => {
    const el = strips()[i];
    const b = lift(el, (parseFloat(el.style.rotate) || 0) - 1);
    el.removeAttribute("style");
    take(i);
    return b;
  };
  // it lands on its side, he takes three bites, and the bare paper pulls away
  const fall = (b: Body) => {
    const side = b.a + b.vx * 0.02 + b.va * 0.1 < 0 ? -1 : 1, flat = side * (78 + (b.t % 1) * 20);
    const W = b.node.parentElement!.clientWidth, H = b.node.parentElement!.clientHeight;
    let down = false;
    run(b, (q, dt) => {
      const r = (q.a * Math.PI) / 180;
      const reach = (Math.abs(Math.cos(r)) * q.h + Math.abs(Math.sin(r)) * q.w) / 2, wide = (Math.abs(Math.sin(r)) * q.h + Math.abs(Math.cos(r)) * q.w) / 2;
      q.vy += (2400 - q.vy * 1.5) * dt;
      q.vx += (Math.sin(q.t * 7) * 260 - q.vx * 1.6) * dt;
      q.va += ((flat - q.a) * (down ? 120 : 14) - q.va * (down ? 14 : 2.4)) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
      if (q.x < wide || q.x > W - wide) { q.x = Math.max(wide, Math.min(W - wide, q.x)); q.vx *= -0.4; }
      const floor = H - 8 - reach;
      if (q.y > floor) { q.y = floor; q.vy = q.vy > 160 ? q.vy * -0.24 : 0; q.vx *= 0.8; down = true; }
      return down && Math.abs(flat - q.a) < 5 && Math.abs(q.vy) < 45 && Math.abs(q.vx) < 24 && Math.abs(q.va) < 14;
    }, async () => {
      for (let n = 1; n < 4; n++) {
        await wait(n === 1 ? 260 : 300);
        b.node.dataset.bite = String(n);
      }
      eaten();
      await wait(900);
      await b.node.animate({ opacity: 0, translate: "0 46px" }, { duration: 420, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
      b.node.remove();
    });
  };
  const tap = (i: number) => {
    if (off.current.has(i)) return;
    if (calm()) { take(i); return eaten(); }
    const el = strips()[i], dir = i % 2 ? 1 : -1;
    el.style.transformOrigin = dir > 0 ? "0 0" : "100% 0";
    el.animate({ rotate: ["0deg", `${dir * 13}deg`] }, { duration: 170, easing: "cubic-bezier(.5,0,.9,.6)" }).finished.then(() => {
      el.style.rotate = `${dir * 13}deg`;
      if (off.current.has(i)) return;
      const b = snap(i);
      b.vx = dir * 90; b.vy = -120; b.va = dir * 60;
      fall(b);
    }, () => {});
  };
  const down = (e: React.PointerEvent<HTMLElement>, i: number) => {
    if (e.button || off.current.has(i) || calm()) return;
    const el = e.currentTarget, r = el.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2;
    pull(e, 46, {
      tear(p, dx) { // it opens on the side you pull and holds on by the other corner
        el.style.transition = "none";
        el.style.transformOrigin = right ? "0 0" : "100% 0";
        const deg = (right ? 1 : -1) * p * 15 - dx * 0.08;
        el.style.rotate = `${deg.toFixed(2)}deg`;
        el.style.translate = `0 ${(p * 3).toFixed(1)}px`;
      },
      snap: () => snap(i),
      back() { el.style.transition = ""; el.style.rotate = ""; el.style.translate = ""; },
      drop: fall,
    });
  };
  const keys = (e: React.KeyboardEvent) => {
    const rest = left(), at = rest.indexOf(focus), to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: rest.length - 1 }[e.key];
    if (to === undefined || !rest[to] && rest[to] !== 0) return;
    e.preventDefault();
    setFocus(rest[to]);
    strips()[rest[to]].focus();
  };
  // after a strip goes by keyboard, the next one is ready
  const byKey = useRef(false);
  useEffect(() => { if (byKey.current) { byKey.current = false; if (!all) (row.current?.children[focus] as HTMLElement | undefined)?.focus(); } }, [focus, gone, all]);

  // the first time they come into view a breath of wind moves the strips: they are loose
  useEffect(() => {
    const el = row.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { el.dataset.gust = ""; io.disconnect(); } }, { threshold: 0.7 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fresh = async () => {
    const el = sheet.current;
    if (el && !calm()) {
      await el.animate([{ transformOrigin: "50% 0", rotate: "-1deg" }, { rotate: "5deg", translate: "0 10px", offset: 0.3 }, { rotate: "-9deg", translate: "-4% 130svh" }], { duration: 760, easing: "cubic-bezier(.5,0,.8,.5)" }).finished.catch(() => {});
    }
    off.current = new Set([TAKEN]);
    setGone([TAKEN]); setAte(0); setAll(false); setFocus(0);
    if (el && !calm()) el.animate([{ opacity: 0, scale: 1.09, rotate: "2deg" }, { opacity: 1, scale: 0.995, rotate: "-1.4deg", offset: 0.7 }, { opacity: 1, scale: 1, rotate: "-1deg" }], { duration: 340, easing: "cubic-bezier(.23,1,.32,1)" });
    document.getElementById("hero-cta")?.focus({ preventScroll: true });
  };

  return (
    <div className="post">
      <div className="post__sheet" ref={sheet}>
        <i className="post__tape" aria-hidden="true" />
        <div className="post__in">
          <Head open={open} />
          <div className="post__side">
            <Pic name="t/sofa" w={1544} h={700} eager alt={t.photo} />
            <p className="post__small">{t.small}</p>
            <p className="lead">{open.body}</p>
            <Cta order={order} />
          </div>
        </div>
        <div className="post__tabs" ref={row} role="group" aria-label={t.strips} onKeyDown={keys}>
          {Array.from({ length: STRIPS }, (_, i) => {
            const out = gone.includes(i);
            return (
              <button key={i} type="button" className="pull" tabIndex={!out && i === focus ? 0 : -1} aria-label={`${t.strip} ${i + 1}`} aria-hidden={out || undefined} data-gone={out || undefined}
                onPointerDown={(e) => down(e, i)} onClick={(e) => { byKey.current = !e.detail; tap(i); }}>
                <span className="pull__p"><span>{odd.cta}<b>{odd.brand}</b></span></span>
                <span className="pull__c">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {[0, 1, 2, 3].map((n) => <img key={n} src={asset(`/oddbone/t/c${n}.webp`)} alt="" width={368} height={182} decoding="async" draggable={false} />)}
                  <i />
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="post__floor">
        <p role="status">{all ? t.all : ate ? `${t.ate} ${ate}. ${t.paid}` : t.start}</p>
        {all && <button type="button" className="quiet" onClick={fresh}>{t.fresh}</button>}
      </div>
      <Chew className="top__chew" turn={-12} />
    </div>
  );
}

/* ---- THE RECEIPT: the page is printed by a till ---- */
export function Till({ open, order }: In) {
  const t = odd.tops.receipt;
  const [at, setAt] = useState(0);
  const [torn, setTorn] = useState(false);
  const drop = useRef<HTMLDivElement>(null), feed = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const parked = useRef<(HTMLElement | null)[]>([null, null]);
  const c = t.copies[at];

  // At the top of the page a finger pulls the paper down; further on, the same finger scrolls the page.
  useEffect(() => {
    const el = feed.current;
    if (!el) return;
    const on = () => el.toggleAttribute("data-top", scrollY < 6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const printing = () => drop.current!.getAnimations().some((a) => a.playState === "running" && (a as CSSAnimation).animationName === "feed");
  const next = () => { setAt((n) => (n + 1) % t.copies.length); setTorn(true); };
  const lean = (p: number, right: boolean) => {
    const el = drop.current!;
    feed.current!.toggleAttribute("data-tearing", p > 0);
    el.style.transformOrigin = right ? "0 0" : "100% 0";
    el.style.rotate = p ? `${((right ? 1 : -1) * p * (el.offsetWidth < 500 ? 9 : 6)).toFixed(2)}deg` : "";
    el.style.translate = p ? `0 ${(p * 6).toFixed(1)}px` : "";
  };
  const snap = () => {
    const el = drop.current!;
    const b = lift(el, parseFloat(el.style.rotate) || 0);
    b.node.dataset.copy = String(at);
    el.style.transition = "none";
    lean(0, true);
    next();
    buzz(18);
    el.getAnimations().forEach((a) => { a.cancel(); a.play(); }); // the till prints again
    return b;
  };
  // yours and the vet's are kept beside the till when there is room; anything else drops off the counter
  const letGo = (b: Body) => {
    const W = b.node.parentElement!.clientWidth, H = b.node.parentElement!.clientHeight, gap = (W - b.w) / 2, copy = Number(b.node.dataset.copy);
    if (gap > 210 && copy < 2) {
      const s = Math.min(0.36, (gap - 70) / b.w), side = copy ? 1 : -1;
      const x = W / 2 + side * (b.w / 2 + gap / 2), y = H * (copy ? 0.36 : 0.46), a = side * 7;
      const old = parked.current[copy];
      parked.current[copy] = b.node;
      run(b, (q, dt) => {
        const k = 58, f = 11.5;
        q.vx += ((x - q.x) * k - q.vx * f) * dt; q.vy += ((y - q.y) * k - q.vy * f) * dt; q.va += ((a - q.a) * k - q.va * f) * dt;
        q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; q.s += (s - q.s) * Math.min(1, dt * 7);
        return Math.abs(x - q.x) + Math.abs(y - q.y) < 0.6 && Math.abs(q.vx) + Math.abs(q.vy) < 6 && Math.abs(q.s - s) < 0.003;
      }, () => old?.remove());
      return;
    }
    const way = Math.sign(b.a || 1);
    run(b, (q, dt) => {
      q.vy += (1900 - q.vy * 1.1) * dt;
      q.vx += (Math.sin(q.t * 5) * 420 - q.vx * 1.2) * dt;
      q.va += (way * 40 + Math.cos(q.t * 5) * 120 - q.va * 1.4) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
      return q.y - q.h * 0.7 > H;
    }, () => b.node.remove());
  };
  useEffect(() => {
    // what is kept beside the till was placed for this width
    let w = innerWidth;
    const on = () => { if (innerWidth !== w) { w = innerWidth; parked.current.forEach((n) => n?.remove()); parked.current = [null, null]; } };
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const down = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button || busy.current || calm() || (e.target as Element).closest(".go")) return;
    const el = drop.current!;
    if (printing()) return;
    const r = el.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2;
    busy.current = true;
    el.style.transition = "none";
    pull(e, r.width < 500 ? 74 : 104, {
      tear: (p) => lean(p, right),
      snap,
      back() { busy.current = false; el.style.transition = ""; lean(0, right); },
      drop(b) { busy.current = false; letGo(b); },
    });
  };
  const tap = async () => {
    if (busy.current) return;
    if (calm()) return next();
    if (printing()) return;
    busy.current = true;
    const el = drop.current!, t0 = performance.now();
    el.style.transition = "none";
    await new Promise<void>((ok) => {
      const go = (now: number) => { const p = Math.max(0, Math.min(1, (now - t0) / 300)); lean(p * p, true); if (p < 1) requestAnimationFrame(go); else ok(); };
      requestAnimationFrame(go);
    });
    const b = snap();
    b.vx = 60; b.vy = 40; b.va = 20;
    letGo(b);
    busy.current = false;
  };

  return (
    <div className="till">
      <div className="till__slot"><Pic name="slot" w={1400} h={260} eager /></div>
      <div className="till__feed" ref={feed} data-hold="">
        <i className="till__stub" aria-hidden="true" />
        <div className="till__drop" ref={drop} data-copy={at} onPointerDown={down}>
          <div className="till__paper">
            <button type="button" className="till__tear" onClick={tap}><span>{t.tear}</span></button>
            <Head open={c.head ? { ...open, head: c.head } : open} />
            <p className="till__body">{c.body ?? open.body}</p>
            {[c.rows, c.pay].map((d, i) => <dl key={i}>{d.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v === "None" ? "circled" : undefined}>{v}</dd></div>)}</dl>)}
            <dl className="till__total"><div><dt>{c.total}</dt><dd>{c.sum}</dd></div></dl>
            <Cta order={order} note={false} />
            <i className="till__bars" aria-hidden="true" />
            <p className="till__copy"><b>{c.name}</b> <span>{c.hint}</span></p>
          </div>
        </div>
      </div>
      <p className="odd-sr" role="status">{torn ? `${t.next}: ${c.name}` : ""}</p>
      <Chew className="top__chew" turn={16} />
    </div>
  );
}
