"use client";
// The Oddbone landing page. One offer, one button. Each stop answers one doubt the ads raised:
// will he eat it, what does it do, how many and how much, what is in it, does it work, who says so, can I stop.
// `ad` is the ad that was tapped: it sets the opening and which doubt is answered first.
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/story/asset";
import { MAX_LB, MIN_LB, PRICE, START_LB, TRY_DAYS, adIds, chewsFor, formula, odd, openings, type AdId, type Opening, type Part } from "@/content/oddbone";
import { Chew, Flight } from "./Chew";

const mg = (n: number) => n.toLocaleString("en-US");
const usd = (n: number) => `$${n.toFixed(2)}`;
const clamp = (n: number) => Math.min(MAX_LB, Math.max(MIN_LB, Math.round(n)));
const UNIT = 12; // dial: svg units for one pound
const TICKS = Array.from({ length: 171 }, (_, i) => i);

/* eslint-disable @next/next/no-img-element */
function Pic({ name, w, h, alt = "", className, eager }: { name: string; w: number; h: number; alt?: string; className?: string; eager?: boolean }) {
  return <img src={asset(`/oddbone/${name}.webp`)} width={w} height={h} alt={alt} className={className} decoding="async"
    loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} draggable={false} />;
}

function Weigh({ lb, setLb }: { lb: number; setLb: (n: number) => void }) {
  const t = odd.weigh;
  const n = chewsFor(lb);
  const dial = useRef<HTMLDivElement>(null);
  const grab = useRef<{ x: number; lb: number } | null>(null);
  const [held, setHeld] = useState(false);
  const [both, setBoth] = useState("");
  const [you, setYou] = useState("");
  const diff = Number(both) - Number(you);
  const filled = both !== "" && you !== "";
  const good = filled && diff >= MIN_LB && diff <= MAX_LB;
  const sum = (b: string, y: string) => {
    setBoth(b);
    setYou(y);
    const d = Number(b) - Number(y);
    if (b !== "" && y !== "" && d >= MIN_LB && d <= MAX_LB) setLb(clamp(d));
  };
  return (
    <section className="weigh" aria-labelledby="weigh-h">
      <div className="wrap weigh__grid">
        <div className="weigh__words">
          <h2 id="weigh-h" className="big">{t.head}</h2>
          <div className="weigh__pick">
            <output className="weigh__lb" htmlFor="lb">{lb}<small> {t.unit}</small></output>
            <input id="lb" type="range" min={MIN_LB} max={MAX_LB} value={lb} aria-label={t.slider} aria-valuetext={`${lb} pounds, ${n} ${n === 1 ? t.chew : t.chews}`}
              onChange={(e) => setLb(Number(e.target.value))}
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
              <label>{t.both}<input inputMode="numeric" type="number" min={0} max={999} value={both} onChange={(e) => sum(e.target.value, you)} /></label>
              <span>minus</span>
              <label>{t.you}<input inputMode="numeric" type="number" min={0} max={999} value={you} onChange={(e) => sum(both, e.target.value)} /></label>
            </div>
            <p role="status" className="trick__out">{filled && (good ? `${t.trickOut} ${Math.round(diff)} ${t.unit}.` : t.trickBad)}</p>
          </details>
          <p className="small">{t.guide}</p>
        </div>
        <div className="scale" data-n={n}>
          <div ref={dial} className="scale__dial" aria-hidden="true" data-held={held || undefined}
            onPointerDown={(e) => { grab.current = { x: e.clientX, lb }; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => {
              if (!grab.current || !dial.current) return;
              const px = (dial.current.clientWidth / 360) * UNIT;
              setLb(clamp(grab.current.lb - (e.clientX - grab.current.x) / px));
            }}
            onPointerUp={() => { grab.current = null; setHeld(false); }}
            onPointerCancel={() => { grab.current = null; setHeld(false); }}>
            <svg viewBox="0 0 360 100" preserveAspectRatio="xMidYMid slice">
              <g style={{ transform: `translateX(${180 + lb * -UNIT}px)` }}>
                {TICKS.map((v) => (
                  <rect key={v} x={v * UNIT + (v % 5 ? -0.6 : -1.2)} y={0} width={v % 5 ? 1.2 : 2.4} height={v % 10 ? (v % 5 ? 20 : 30) : 40} />
                ))}
                {Array.from({ length: 18 }, (_, i) => i * 10).map((v) => <text key={v} x={v * UNIT} y={82}>{v}</text>)}
              </g>
            </svg>
          </div>
          <Pic name="scale" w={1500} h={1467} className="scale__pic" alt="" />
          <Chew className="scale__chew" turn={-7} />
          <Pic name="chew" w={900} h={900} className="more more2" />
          <Pic name="chew" w={900} h={900} className="more more3" />
        </div>
      </div>
    </section>
  );
}

function Receipt({ lb }: { lb: number }) {
  const t = odd.receipt;
  const n = chewsFor(lb);
  const paper = useRef<HTMLDivElement>(null);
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
          <p className="lead">{t.body}</p>
          <button type="button" className="quiet" onClick={() => window.print()}>{t.print}</button>
        </div>
        <div className="rec__machine">
          <div className="rec__slot" aria-hidden="true" />
          <div className="rec__feed">
            <div className="paper" ref={paper}>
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
              <p className="paper__sample">{t.sample}</p>
            </div>
          </div>
          {/* beside the paper, not on it: the paper moves while it prints and the chew needs a fixed place to land */}
          <Chew className="paper__chew" turn={14} />
        </div>
      </div>
    </section>
  );
}

const day = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
function Week8() {
  const t = odd.week8;
  const [dates, setDates] = useState<[string, string] | null>(null);
  useEffect(() => {
    const a = new Date();
    const id = setTimeout(() => setDates([day(a), day(new Date(a.getFullYear(), a.getMonth(), a.getDate() + 49))]));
    return () => clearTimeout(id);
  }, []);
  const save = () => {
    const a = new Date();
    const f = (n: number) => { const d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + n); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`; };
    const esc = (s: string) => s.replace(/,/g, "\\,");
    const stamp = `${a.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:Oddbone concept", "BEGIN:VEVENT", `UID:week8.${a.getTime()}@oddbone.concept`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${f(49)}`, `DTEND;VALUE=DATE:${f(50)}`,
      `SUMMARY:${esc(t.calTitle)}`, `DESCRIPTION:${esc(t.calNote)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const l = document.createElement("a");
    l.href = url;
    l.download = "week-8.ics";
    l.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  return (
    <section className="wk" aria-labelledby="wk-h">
      <div className="wrap wk__grid">
        <div className="wk__words">
          <h2 id="wk-h" className="big">{t.head[0]}<br />{t.head[1]}</h2>
          <p className="lead">{t.body}</p>
          <button type="button" className="quiet" onClick={save}>{t.cal}</button>
        </div>
        <div className="board">
          <picture>
            <source media="(max-width: 760px)" srcSet={asset("/oddbone/tall.webp")} width={1260} height={1560} />
            <Pic name="wide" w={1800} h={1180} />
          </picture>
          <div className="board__ink">
            <p className="board__q">{t.board}</p>
            <ol>
              {Array.from({ length: 8 }, (_, i) => (
                <li key={i}><span>{t.week} {i + 1}</span>
                  {i === 0 && <b>{t.first}{dates && <i>{dates[0]}</i>}</b>}
                  {i === 7 && <b>{t.last}{dates && <i>{dates[1]}</i>}</b>}
                </li>
              ))}
            </ol>
            <p className="board__rule">{t.rule}</p>
          </div>
          <Chew className="board__chew" turn={18} />
        </div>
      </div>
    </section>
  );
}

// Five star shaped holes. Anyone can press one, and it will not stay: nobody has tried a chew yet.
function Review() {
  const t = odd.review;
  const [n, setN] = useState(0);
  const [fell, setFell] = useState(0); // how many just dropped out again
  const drop = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(drop.current), []);
  const give = (k: number) => {
    clearTimeout(drop.current);
    setFell(0);
    setN(k);
    drop.current = setTimeout(() => { setN(0); setFell(k); }, 950);
  };
  return (
    <section className="rev" aria-labelledby="rev-h">
      <div className="wrap rev__grid">
        <h2 id="rev-h" className="big">{t.head[0]} <br className="phone" />{t.head[1]}<br className="wide" /><em>{t.turn}</em></h2>
        <div className="rev__side">
          <div className="rev__card">
            <Pic name="rev0" w={1500} h={850} />
            {[1, 2, 3, 4, 5].map((k) => <span key={k} className="rev__fill" data-on={k <= n || undefined} data-fell={k <= fell || undefined} style={{ "--k": k } as React.CSSProperties}><Pic name="rev1" w={1500} h={850} /></span>)}
            <p className="rev__who">{t.who}</p>
            <div className="rev__stars">
              {t.stars.map((s, i) => <button key={s} type="button" aria-label={`${t.star} ${s}`} onClick={() => give(i + 1)} />)}
            </div>
            <p className="rev__say" role="status">{fell ? t.nice : t.blank}</p>
          </div>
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
  const [down, setDown] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <section className="can" aria-labelledby="can-h">
      <div className="wrap can__grid">
        <h2 id="can-h" className="big">{t.head[0]}<br />{t.head[1]}</h2>
        <div className="can__side">
          <button type="button" className="push" aria-label={done ? t.done : t.label} data-down={down || undefined} data-alt={done || undefined}
            onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)} onPointerCancel={() => setDown(false)}
            onClick={() => setDone((d) => !d)}>
            <Pic name="cancel0" w={1500} h={792} className="up" /><Pic name="cancel1" w={1500} h={792} className="dn" /><Pic name="done0" w={1500} h={792} className="ok" />
          </button>
          <p className="can__dare" role="status">{done ? t.again : t.dare}</p>
        </div>
        <p className="lead can__lead">{t.body}</p>
        <Chew className="can__chew" turn={-24} />
      </div>
    </section>
  );
}

function Tapped({ ad }: { ad: AdId }) {
  const t = odd.tapped;
  return (
    <>
      <button type="button" className="tapped" popoverTarget="ads"><span>{t.label}</span><b>{openings[ad].name}</b>
        <Pic name={`ads/${ad}`} w={300} h={375} eager /></button>
      <div id="ads" popover="auto" className="ads" role="dialog" aria-labelledby="ads-h">
        <div className="ads__top">
          <div><h2 id="ads-h">{t.head}</h2><p>{t.body}</p></div>
          <button type="button" className="quiet" popoverTarget="ads" popoverTargetAction="hide">{t.close}</button>
        </div>
        <ul>
          {/* plain links: a tap on an ad is a fresh load too */}
          {adIds.map((id) => <li key={id}><a href={`/oddbone/${id}`} aria-current={id === ad ? "page" : undefined}><Pic name={`ads/${id}`} w={300} h={375} /><span>{openings[id].name}</span></a></li>)}
        </ul>
      </div>
    </>
  );
}

const ORDER: Part[] = ["hon", "weigh", "rec", "wk", "rev", "can"];

export default function Landing({ ad }: { ad: AdId }) {
  const open: Opening = openings[ad];
  const [lb, setLb] = useState(START_LB);
  const stops = open.first ? [open.first, ...ORDER.filter((k) => k !== open.first)] : ORDER;
  const n = chewsFor(lb);
  const dialog = useRef<HTMLDialogElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const [press, setPress] = useState(false);
  const order = () => dialog.current?.showModal();

  // the small button follows once the hero's own button has left, and steps aside for the last, big one
  useEffect(() => {
    const top = document.getElementById("hero-cta"), end = document.getElementById("try"), bar = stick.current;
    if (!top || !end || !bar || !("IntersectionObserver" in window)) return;
    const seen = new Map<Element, boolean>([[top, true], [end, false]]);
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting || (e.target === end && e.boundingClientRect.top < 0)));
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
    <>
      <a className="odd-skip" href="#try">{odd.skip}</a>
      <header className="strip"><span>{odd.concept}</span><Link href="/">goldtag.</Link></header>
      <div className="stick" ref={stick} inert><span className="mark">{odd.brand}</span><button type="button" className="go" onClick={order}>{odd.cta}</button></div>
      <main>
        <section className="top" aria-labelledby="top-h" data-dark={open.dark || undefined}
          style={{ "--bg": open.bg, "--ink": open.ink, "--head": open.head2 ?? open.ink } as React.CSSProperties}>
          <div className="wrap top__grid">
            <div className="top__bar"><p className="mark">{odd.brand}</p><Tapped ad={ad} /></div>
            <h1 id="top-h">{open.head.map((l) => <span key={l}>{l} </span>)}</h1>
            <div className="top__do">
              <p className="lead">{open.body}</p>
              <button type="button" id="hero-cta" className="go go--big" onClick={order}>{odd.cta}<small>{odd.ctaNote}</small></button>
            </div>
            <div className="top__pic">
              {/* the jar in three parts, so its lid can lift: shadow, body with the chews in it, lid */}
              <Pic name="jshadow" w={1500} h={1667} eager className="jar" />
              <Pic name="jbody" w={1500} h={1667} eager className="jar" alt={odd.hero.jar} />
              <Pic name="jlid" w={1500} h={1667} eager className="jar jar__lid" />
              <Chew className="top__chew" turn={-16} />
            </div>
          </div>
        </section>

        {stops.map((k) => <Fragment key={k}>{parts[k]}</Fragment>)}

        <section className="ask" aria-labelledby="ask-h">
          <div className="wrap ask__grid">
            <h2 id="ask-h" className="big">{odd.asks.head}</h2>
            <div>
              {odd.asks.items.map((q) => <details key={q.q} name="ask"><summary>{q.q}</summary><p>{q.a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="end" aria-labelledby="end-h">
          <div className="wrap end__grid">
            <h2 id="end-h">{odd.end.head.map((w) => <span key={w}>{w} </span>)}</h2>
            <button type="button" id="try" className="push push--try" aria-label={`${odd.cta}, ${odd.ctaNote}`} data-down={press || undefined}
              onPointerDown={() => setPress(true)} onPointerUp={() => setPress(false)} onPointerLeave={() => setPress(false)} onPointerCancel={() => setPress(false)} onClick={order}>
              <Pic name="try0" w={1500} h={792} className="up" /><Pic name="try1" w={1500} h={792} className="dn" />
            </button>
            <dl className="deal">
              <div><dt>{odd.end.today}</dt><dd>{n * TRY_DAYS} {odd.end.todayA} {lb} {odd.end.todayB}</dd></div>
              <div><dt>{odd.end.ifYes}</dt><dd>{odd.end.ifYesA} {usd(n * PRICE * 30)}. {odd.end.ifYesB} {n} {n === 1 ? odd.weigh.chew : odd.weigh.chews}.</dd></div>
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
          <p className="small"><Link href="/">{odd.foot.by}</Link></p>
        </div>
      </footer>
      <Flight />
      <dialog ref={dialog} className="slip" aria-labelledby="slip-h" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="slip__in">
          <p className="slip__tag">{odd.concept}</p>
          <h2 id="slip-h">{odd.dialog.head}</h2>
          <p>{odd.dialog.body}</p>
          <dl className="slip__sum">
            <div><dt>{n * TRY_DAYS} {odd.dialog.chews} {lb} {odd.dialog.dog}</dt><dd>$0.00</dd></div>
            <div><dt>{odd.dialog.total}</dt><dd>$0.00</dd></div>
          </dl>
          <Link className="go" href="/#audit" onClick={() => dialog.current?.close()}>{odd.dialog.audit}</Link>
          <button type="button" className="quiet" onClick={() => dialog.current?.close()}>{odd.dialog.back}</button>
        </div>
      </dialog>
    </>
  );
}
