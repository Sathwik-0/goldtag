"use client";
// The Oddbone landing page. One offer, one button. Each stop answers one doubt the ads raised:
// will he eat it, what does it do, how many and how much, what is in it, does it work, who says so, can I stop.
// `ad` is the ad that was tapped: it sets the opening (Tops.tsx), the colours and lettering, and the order of the stops.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/story/asset";
import { MAX_LB, MIN_LB, PRICE, START_LB, TRY_DAYS, chewsFor, formula, odd, openings, type AdId, type Opening, type Part } from "@/content/oddbone";
import { Chew, Flight } from "./Chew";
import { CancelPush, Grid, Pic, StarCard, closes, day, opens, outside, plus, usd, useWeek8 } from "./parts";
import { fallOff, grab, tapTear, type Receipt as Tearable } from "./tear";
import Tops from "./Tops";

const mg = (n: number) => n.toLocaleString("en-US");
const clamp = (n: number) => Math.min(MAX_LB, Math.max(MIN_LB, Math.round(n)));
const UNIT = 12; // dial: svg units for one pound
const TICKS = Array.from({ length: 171 }, (_, i) => i);

function Weigh({ lb, setLb }: { lb: number; setLb: (n: number) => void }) {
  const t = odd.weigh;
  const n = chewsFor(lb);
  const dial = useRef<HTMLDivElement>(null);
  const grab = useRef<{ x: number; lb: number } | null>(null);
  const [held, setHeld] = useState(false);
  const [both, setBoth] = useState("");
  const [you, setYou] = useState("");
  const diff = Number(both) - Number(you);
  const [said, setSaid] = useState<"" | "good" | "bad">("");
  const good = both !== "" && you !== "" && diff >= MIN_LB && diff <= MAX_LB;
  const sum = (b: string, y: string) => {
    setBoth(b);
    setYou(y);
    const d = Number(b) - Number(y);
    const ok = b !== "" && y !== "" && d >= MIN_LB && d <= MAX_LB;
    if (ok) setLb(clamp(d));
    setSaid(ok ? "good" : "");
  };
  // only say it looks wrong once both numbers are finished
  const check = () => { if (both !== "" && you !== "" && !good) setSaid("bad"); };
  const slide = (v: number) => { setSaid(""); setLb(v); };
  useEffect(() => { window.dispatchEvent(new Event("odd:moved")); }, [n]); // the chew on the scale makes room for the others
  return (
    <section className="weigh" aria-labelledby="weigh-h">
      <div className="wrap weigh__grid">
        <div className="weigh__words">
          <h2 id="weigh-h" className="big">{t.head}</h2>
          <div className="weigh__pick">
            <output className="weigh__lb" htmlFor="lb" aria-live="off">{lb}<small> {t.unit}</small></output>
            <input id="lb" type="range" min={MIN_LB} max={MAX_LB} value={lb} aria-label={t.slider} aria-valuetext={`${lb} pounds, ${n} ${n === 1 ? t.chew : t.chews}`}
              onChange={(e) => slide(Number(e.target.value))}
              style={{ "--p": (lb - MIN_LB) / (MAX_LB - MIN_LB), "--thumb": `url("${asset("/oddbone/thumb.webp")}")` } as React.CSSProperties} />
          </div>
          <p className="weigh__sum" aria-live="polite">
            <strong>{n} {n === 1 ? t.chew : t.chews}</strong>
            <span>{usd(n * PRICE)} {t.day}, {usd(n * PRICE * 30)} {t.month}</span>
            <span className="weigh__first">{t.firstA} {n * TRY_DAYS} {t.firstB}</span>
          </p>
          <details className="trick">
            <summary>{t.trick}</summary>
            <p>{t.trickBody}</p>
            <div className="trick__row">
              <label>{t.both}<input inputMode="numeric" type="number" min={0} max={999} value={both} onChange={(e) => sum(e.target.value, you)} onBlur={check} /></label>
              <span>minus</span>
              <label>{t.you}<input inputMode="numeric" type="number" min={0} max={999} value={you} onChange={(e) => sum(both, e.target.value)} onBlur={check} /></label>
            </div>
            <p role="status" className="trick__out">{said === "good" ? `${t.trickOut} ${Math.round(diff)} ${t.unit}.` : said && t.trickBad}</p>
          </details>
          <p className="small">{t.guide}</p>
        </div>
        <div className="scale" data-n={n}>
          <div ref={dial} className="scale__dial" aria-hidden="true" data-held={held || undefined}
            onPointerDown={(e) => { grab.current = { x: e.clientX, lb }; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => {
              if (!grab.current || !dial.current) return;
              const px = (dial.current.clientWidth / 360) * UNIT;
              slide(clamp(grab.current.lb - (e.clientX - grab.current.x) / px));
            }}
            onPointerUp={() => { grab.current = null; setHeld(false); }}
            onPointerCancel={() => { grab.current = null; setHeld(false); }}>
            <svg viewBox="0 0 360 100" preserveAspectRatio="xMidYMid slice">
              <g style={{ transform: `translateX(${180 + lb * -UNIT}px)` }}>
                {TICKS.map((v) => (
                  <rect key={v} x={v * UNIT + (v % 5 ? -0.6 : -1.2)} y={12} width={v % 5 ? 1.2 : 2.4} height={v % 10 ? (v % 5 ? 16 : 24) : 32} />
                ))}
                {Array.from({ length: 18 }, (_, i) => i * 10).map((v) => <text key={v} x={v * UNIT} y={91}>{v}</text>)}
              </g>
            </svg>
          </div>
          <Pic name="scale" w={1500} h={1467} className="scale__pic" alt="" />
          <Chew className="scale__chew" turn={-4} />
          <Pic name="chew" w={900} h={900} className="more more2" />
          <Pic name="chew" w={900} h={900} className="more more3" />
        </div>
      </div>
    </section>
  );
}

function Receipt({ lb: his }: { lb: number }) {
  const t = odd.receipt;
  const [seen, setSeen] = useState({ his, k: 0 }); // a new weight on the scale starts again with his own
  const k = seen.his === his ? seen.k : 0;
  const line = [[his, t.his] as const, ...t.others.filter(([w]) => chewsFor(w) !== chewsFor(his))];
  const lb = line[k][0], after = line[(k + 1) % line.length][1];
  const n = chewsFor(lb);
  const paper = useRef<HTMLDivElement>(null), feed = useRef<HTMLDivElement>(null);
  const receipt = (): Tearable => ({
    paper: paper.current!, slot: feed.current!.previousElementSibling as HTMLElement,
    // the chew that lies on it goes with it, and is back when the next one is out
    rider() {
      const el = feed.current!.parentElement!, chew = el.querySelector<HTMLElement>(".chew")!;
      if (getComputedStyle(chew.firstElementChild!).visibility !== "visible") return null;
      const c = chew.cloneNode(true) as HTMLElement, p = paper.current!.getBoundingClientRect(), q = chew.getBoundingClientRect(), x = q.left - p.left, y = q.top - p.top;
      c.removeAttribute("data-chew");
      c.setAttribute("data-here", "");
      Object.assign(c.style, { width: `${q.width}px`, left: `${x}px`, top: `${y}px`, right: "auto", bottom: "auto" });
      el.dataset.off = "";
      return c;
    },
    eased() { delete feed.current!.parentElement!.dataset.off; },
    torn: () => setSeen({ his, k: (k + 1) % line.length }),
    print() { const el = feed.current!; delete el.dataset.print; void el.offsetWidth; el.dataset.print = "go"; },
    land: fallOff,
  });
  useEffect(() => {
    const el = paper.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const slot = el.parentElement!;
    if (slot.getBoundingClientRect().top < innerHeight * 0.7) return; // already on screen: leave it printed
    slot.dataset.print = "wait";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { slot.dataset.print = "go"; io.disconnect(); } }, { rootMargin: "0px 0px -30% 0px" });
    io.observe(slot);
    return () => { io.disconnect(); delete slot.dataset.print; };
  }, []);
  return (
    <section className="rec" aria-labelledby="rec-h">
      <div className="wrap rec__grid">
        <div className="rec__words">
          <h2 id="rec-h" className="big">{t.head[0]}<br />{t.head[1]}</h2>
          <p className="lead">{t.bodyA} {n === 1 ? t.bodyOne : `${n} ${t.bodyMany}`}</p>
          <button type="button" className="quiet" onClick={() => window.print()}>{t.print}</button>
        </div>
        <div className="rec__machine">
          <div className="rec__slot"><Pic name="slot" w={1400} h={260} /></div>
          <div className="rec__feed" ref={feed}>
            <div className="paper" ref={paper} onPointerDown={(e) => grab(e, receipt())} style={{ "--sheet": `url("${asset("/oddbone/paper.webp")}")` } as React.CSSProperties} onAnimationEnd={(e) => { if (e.animationName !== "feed") return; delete feed.current!.dataset.print; delete feed.current!.parentElement!.dataset.off; }}>
              <button type="button" className="till__tear" onClick={() => tapTear(receipt())}><span>{t.tear}</span></button>
              <p className="paper__top"><b className="mark">{odd.brand}</b><span>{lb} {t.dog}<br />{n} {n === 1 ? odd.weigh.chew : odd.weigh.chews}</span></p>
              <dl>
                {formula.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{mg(v * n)} mg</dd></div>)}
              </dl>
              <dl className="paper__sum">
                <div><dt>{t.total}</dt><dd>{mg(formula.reduce((s, f) => s + f[1], 0) * n)} mg</dd></div>
                <div><dt>{t.secret}</dt><dd className="circled">{t.none}</dd></div>
              </dl>
              <p className="paper__also">{t.also}</p>
              <p className="paper__vet">{t.vet}</p>
              <p className="paper__next">{t.next} {after}.</p>
              <p className="paper__sample">{t.sample}</p>
            </div>
          </div>
          <p className="odd-sr" role="status">{seen.k || seen.his !== his ? `${lb} ${t.dog}, ${n} ${n === 1 ? odd.weigh.chew : odd.weigh.chews}` : ""}</p>
          {/* beside the paper, not on it: the paper moves while it prints and the chew needs a fixed place to land */}
          <Chew className="paper__chew" turn={14} />
        </div>
      </div>
    </section>
  );
}

function Week8() {
  const t = odd.week8;
  const { start, setStart, save } = useWeek8();
  return (
    <section className="wk" aria-labelledby="wk-h">
      <div className="wrap wk__grid">
        <div className="wk__words">
          <h2 id="wk-h" className="big">{t.head[0]}<br />{t.head[1]}</h2>
          <div className="wk__side">
          <p className="lead">{t.body}</p>
          <div className="wk__date">
            <label>{t.start}<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <button type="button" className="quiet" onClick={save}>{t.cal}</button>
          </div>
          </div>
        </div>
        <div className="board">
          <picture>
            <source media="(max-width: 760px)" srcSet={asset("/oddbone/tall.webp")} width={1260} height={1560} />
            <Pic name="wide" w={1800} h={1180} />
          </picture>
          <div className="board__ink">
            <p className="board__q">{t.board[0]} <em>{t.board[1]}<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8 C50 3 120 5 197 4 M20 12 C80 8 130 9 176 9" /></svg></em></p>
            <div className="board__cal"><Grid cols={4} rows={2} className="wide" /><Grid cols={2} rows={4} className="phone" />
            <ol>
              {Array.from({ length: 8 }, (_, i) => (
                <li key={i}><span>{t.week} {i + 1}</span>
                  {i === 0 && <b>{t.first}{start && <i>{day(plus(start, 0))}</i>}</b>}
                  {i === 7 && <b>{t.last}{start && <i>{day(plus(start, 49))}</i>}</b>}
                </li>
              ))}
            </ol></div>
            <p className="board__rule">{t.rule}</p>
          </div>
          <Chew className="board__chew" turn={18} />
        </div>
      </div>
    </section>
  );
}

function Review() {
  const t = odd.review;
  return (
    <section className="rev" aria-labelledby="rev-h">
      <div className="wrap rev__grid">
        <h2 id="rev-h" className="big">{t.head[0]} <br className="phone" />{t.head[1]}<br className="wide" /><em>{t.turn}</em></h2>
        <div className="rev__side">
          <StarCard />
          <p className="rev__dare">{t.dare}</p>
        </div>
        <p className="lead rev__lead">{t.body}</p>
        <Chew className="rev__chew" turn={12} />
      </div>
    </section>
  );
}

function Cancel() {
  const t = odd.cancel;
  return (
    <section className="can" aria-labelledby="can-h">
      <div className="wrap can__grid">
        <h2 id="can-h" className="big">{t.head[0]}<br />{t.head[1]}</h2>
        <div className="can__side">
          <CancelPush />
        </div>
        <p className="lead can__lead">{t.body}</p>
        <Chew className="can__chew" turn={-24} />
      </div>
    </section>
  );
}

// light, dark, light, dark; an odd one out at the end takes the main colour, so it never touches the light questions
const tone = (i: number, n: number) => (i % 2 ? 3 : i === n - 1 ? 2 : 1);

export default function Landing({ ad }: { ad: AdId }) {
  const open: Opening = openings[ad];
  const [lb, setLb] = useState(START_LB);
  const n = chewsFor(lb);
  const dialog = useRef<HTMLDialogElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const [press, setPress] = useState(false);
  const order = () => { if (!dialog.current?.open) dialog.current?.showModal(); };
  const setWeight = () => {
    dialog.current?.close();
    const el = document.getElementById("lb");
    el?.scrollIntoView({ block: "center" });
    el?.focus({ preventScroll: true });
  };

  // the small button follows once the hero's own button has left, and steps aside for the last, big one
  useEffect(() => {
    const cta = document.getElementById("hero-cta"), top = cta?.closest("[data-hold]") ?? cta, end = document.getElementById("try"), bar = stick.current;
    if (!top || !end || !bar || !("IntersectionObserver" in window)) return;
    const seen = new Map<Element, boolean>([[top, true], [end, false]]);
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting || (e.target === end ? e.boundingClientRect.top < 0 : e.boundingClientRect.top > 0)));
      bar.inert = [...seen.values()].some(Boolean);
    });
    io.observe(top);
    io.observe(end);
    return () => io.disconnect();
  }, []);

  const parts: Record<Part, React.ReactNode> = {
    hon: (
      <section className="hon" aria-labelledby="hon-h">
        <div className="wrap hon__grid">
          <h2 id="hon-h">{odd.honest.head}</h2>
          <p className="lead">{odd.honest.body}</p>
          <div className="hon__jar">
            {/* the jar in three parts, so its lid can lift */}
            <Pic name="jshadow" w={1520} h={1600} className="jar" />
            <Pic name="jbody" w={1520} h={1600} className="jar" alt={odd.hero.jar} />
            <Pic name="jlid" w={1520} h={1600} className="jar jar__lid" />
          </div>
          <Chew className="hon__chew" turn={28} />
        </div>
      </section>
    ),
    weigh: <Weigh lb={lb} setLb={setLb} />,
    rec: <Receipt lb={lb} />,
    wk: <Week8 />,
    rev: <Review />,
    can: <Cancel />,
  };

  return (
    <div className="site" data-site={ad}>
      <a className="odd-skip" href="#try">{odd.skip}</a>
      <header className="strip"><span>{odd.concept}</span><Link href="/" prefetch={false}>goldtag.</Link></header>
      <div className="stick" ref={stick} inert><span className="mark">{odd.brand}</span><button type="button" className="go" {...opens("order")} onClick={order}>{odd.cta}</button></div>
      <main>
        <Tops ad={ad} lb={lb} setLb={setLb} order={order} />

        {open.after.map((k, i) => <div key={k} className="tone" data-tone={tone(i, open.after.length)}>{parts[k]}</div>)}

        <section className="ask" data-tone="1" aria-labelledby="ask-h">
          <div className="wrap ask__grid">
            <h2 id="ask-h" className="big">{odd.asks.head}</h2>
            <div>
              {odd.asks.items.map((q) => <details key={q.q} name="ask"><summary>{q.q}</summary><p>{q.a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="end" data-tone="2" aria-labelledby="end-h">
          <div className="wrap end__grid">
            <h2 id="end-h">{odd.end.head.map((w) => <span key={w}>{w} </span>)}</h2>
            <button type="button" id="try" className="push push--try" aria-label={`${odd.cta}, ${odd.ctaNote}`} data-down={press || undefined}
              onPointerDown={() => setPress(true)} onPointerUp={() => setPress(false)} onPointerLeave={() => setPress(false)} onPointerCancel={() => setPress(false)} {...opens("order")} onClick={order}>
              <span className="push__face" aria-hidden="true">{odd.cta}<small>{odd.ctaNote}</small></span>
              <Pic name="try0" w={1500} h={792} className="up" /><Pic name="try1" w={1500} h={792} className="dn" />
            </button>
            <dl className="deal">
              <div><dt>{odd.end.today}</dt><dd>{n * TRY_DAYS} {odd.end.todayA} {lb} {odd.end.todayB}</dd></div>
              <div><dt>{odd.end.ifYes}</dt><dd>{odd.end.ifYesA} {usd(n * PRICE * 30)}. {odd.end.ifYesB} {n} {n === 1 ? odd.weigh.chew : odd.weigh.chews}. {odd.end.ifYesC}</dd></div>
              <div><dt>{odd.end.ifNo}</dt><dd>{odd.end.ifNoV}</dd></div>
            </dl>
            <Chew className="end__chew" turn={-9} last />
          </div>
        </section>
      </main>
      <footer className="odfoot">
        <div className="wrap">
          <p className="mark odfoot__mark" aria-hidden="true">{odd.brand}</p>
          <p className="small">{odd.concept}. {odd.foot.legal}</p>
          <p className="small"><Link href="/" prefetch={false}>{odd.foot.by}</Link></p>
        </div>
      </footer>
      <Flight />
      <dialog id="order" ref={dialog} className="slip" aria-labelledby="slip-h" onClick={outside}>
        <div className="slip__in">
          <p className="slip__tag">{odd.concept}</p>
          <h2 id="slip-h">{odd.dialog.head}</h2>
          <p>{odd.dialog.body}</p>
          <dl className="slip__sum">
            <div><dt>{n * TRY_DAYS} {odd.dialog.chews} {lb} {odd.dialog.dog}</dt><dd>$0.00</dd></div>
            <div><dt>{odd.dialog.total}</dt><dd>$0.00</dd></div>
            <div><dt>{odd.dialog.later}</dt><dd>{usd(n * PRICE * 30)}</dd></div>
          </dl>
          <button type="button" className="quiet slip__set" onClick={setWeight}>{odd.dialog.notA} {lb} {odd.dialog.notB}</button>
          <Link className="go" href="/#audit" prefetch={false} onClick={() => dialog.current?.close()}>{odd.dialog.audit}</Link>
          <button type="button" className="quiet" {...closes("order")} onClick={() => dialog.current?.close()}>{odd.dialog.back}</button>
        </div>
      </dialog>
    </div>
  );
}
