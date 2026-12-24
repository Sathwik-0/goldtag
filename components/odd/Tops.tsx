"use client";
// Nine ads, nine openings. Each one is its own small site, built out of the thing in the ad that was tapped:
// a poster on a wall, a till receipt, a whiteboard, a settings window, a review page, a lock screen, a shop,
// a staircase and a shelf of dogs. They share only the offer, the button (#hero-cta) and the way it opens.
import { useRef } from "react";
import { asset } from "@/lib/story/asset";
import { PRICE, adIds, chewsFor, odd, openings, type AdId, type Opening } from "@/content/oddbone";
import { Chew } from "./Chew";
import { CancelPush, Grid, Pic, StarCard, closes, day, opens, outside, plus, usd, useWeek8 } from "./parts";

function Tapped({ ad }: { ad: AdId }) {
  const t = odd.tapped;
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="tapped" aria-label={`${t.label} ${openings[ad].name}`} aria-haspopup="dialog" {...opens("ads")} onClick={() => { if (!box.current?.open) box.current?.showModal(); }}><span>{t.label}</span><b>{openings[ad].name}</b>
        <Pic name={`ads/${ad}`} w={480} h={600} eager /></button>
      <dialog id="ads" ref={box} className="ads" aria-labelledby="ads-h" onClick={outside}>
        <div className="ads__in">
          <div className="ads__top">
            <div><h2 id="ads-h">{t.head}</h2><p>{t.body}</p></div>
            <button type="button" className="quiet" {...closes("ads")} onClick={() => box.current?.close()}>{t.close}</button>
          </div>
          <ul>
            {/* plain links: a tap on an ad is a fresh load too */}
            {adIds.map((id) => <li key={id}><a href={`/oddbone/${id}`} aria-current={id === ad ? "page" : undefined}><Pic name={`ads/${id}`} w={480} h={600} /><b>{openings[id].doubt}</b><span>{openings[id].name}</span></a></li>)}
          </ul>
        </div>
      </dialog>
    </>
  );
}

type Props = { ad: AdId; lb: number; setLb: (n: number) => void; order: () => void };
type In = { open: Opening; order: () => void };
const T = odd.tops;

const Head = ({ open }: { open: Opening }) => <h1 id="top-h">{open.head.map((l) => <span key={l}>{l} </span>)}</h1>;
function Cta({ order, note = true }: { order: () => void; note?: boolean }) {
  return <button type="button" id="hero-cta" className="go go--big" {...opens("order")} onClick={order}>{odd.cta}{note && <small>{odd.ctaNote}</small>}</button>;
}

/* FOUND: a street poster. The strips at the bottom tear off. */
function Found({ open, order }: In) {
  return (
    <div className="post">
      <div className="post__sheet">
        <i className="post__tape" aria-hidden="true" />
        <div className="post__in">
          <Head open={open} />
          <div className="post__side">
            <Pic name="t/sofa" w={1544} h={700} eager alt={T.found.photo} />
            <p className="post__small">{T.found.small}</p>
            <p className="lead">{open.body}</p>
            <Cta order={order} />
          </div>
        </div>
        <div className="post__tabs" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => <button key={i} type="button" tabIndex={-1} data-gone={i === 7 || undefined} {...opens("order")} onClick={order}><span>{odd.cta}<b>{odd.brand}</b></span></button>)}
        </div>
      </div>
      <Chew className="top__chew" turn={-12} />
    </div>
  );
}

/* THE RECEIPT: the page is printed by a till. */
function Till({ open, order }: In) {
  return (
    <div className="till">
      <div className="till__slot"><Pic name="slot" w={1400} h={260} eager /></div>
      <div className="till__feed">
        <div className="till__drop">
          <div className="till__paper">
            <Head open={open} />
            <p className="till__body">{open.body}</p>
            <dl>{T.receipt.rows.map(([k, v], i) => <div key={k}><dt>{k}</dt><dd className={i ? "circled" : undefined}>{v}</dd></div>)}</dl>
            <dl>{T.receipt.pay.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <dl className="till__total"><div><dt>{T.receipt.total}</dt><dd>{T.receipt.zero}</dd></div></dl>
            <Cta order={order} note={false} />
            <i className="till__bars" aria-hidden="true" />
          </div>
        </div>
      </div>
      <Chew className="top__chew" turn={16} />
    </div>
  );
}

/* WEEK EIGHT: the page is the whiteboard. */
function Board({ open, order }: In) {
  const t = odd.week8;
  const { start, setStart, save } = useWeek8();
  return (
    <div className="wb">
      <div className="wb__frame">
        <div className="wb__in">
          <Head open={open} />
          <div className="wb__say">
            <p className="lead">{open.body}</p>
            <Cta order={order} />
          </div>
          <div className="wb__cal"><Grid cols={8} rows={1} className="wide" /><Grid cols={4} rows={2} className="phone" />
            <ol>
              {Array.from({ length: 8 }, (_, i) => (
                <li key={i}><span>{t.week} {i + 1}</span>
                  {i === 0 && <b>{t.first}{start && <i>{day(plus(start, 0))}</i>}</b>}
                  {i === 7 && <b>{t.last}{start && <i>{day(plus(start, 49))}</i>}</b>}
                </li>
              ))}
            </ol>
          </div>
          <div className="wb__foot">
            <label>{t.start} <input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <button type="button" className="quiet" onClick={save}>{t.cal}</button>
          </div>
        </div>
      </div>
      <Pic name="t/tray" w={1000} h={150} eager className="wb__tray" />
      <Chew className="top__chew" turn={-18} />
    </div>
  );
}

/* CANCEL: a settings window with two buttons, and stopping is as big as starting. */
function Stop({ open, order }: In) {
  return (
    <div className="win">
      <div className="win__box">
        <p className="win__bar"><span>{T.cancel.bar}</span><i aria-hidden="true" /></p>
        <Head open={open} />
        <div className="win__two">
          <div><p>{T.cancel.start}</p>
            <button type="button" id="hero-cta" className="push push--start" aria-label={`${odd.cta}, ${odd.ctaNote}`} {...opens("order")} onClick={order}>
              <span className="push__face" aria-hidden="true">{odd.cta}<small>{odd.ctaNote}</small></span>
              <Pic name="try0" w={1500} h={792} eager className="up" /><Pic name="try1" w={1500} h={792} eager className="dn" />
            </button>
          </div>
          <div><p>{T.cancel.stop}</p><CancelPush /></div>
        </div>
        <p className="lead">{open.body}</p>
      </div>
      <Chew className="top__chew" turn={22} />
    </div>
  );
}

/* BLANK REVIEW: a review page with nothing on it yet. */
function Reviews({ open, order }: In) {
  const t = T.review;
  return (
    <div className="rate">
      <Head open={open} />
      <div className="rate__sum">
        <p className="rate__none"><b>{t.none}</b>{t.noneOf}</p>
        <ul>{t.bars.map((b) => <li key={b}><span>{b}</span><i aria-hidden="true" /><b>0</b></li>)}</ul>
        <p className="rate__sort">{t.sort} <b>{t.low}</b></p>
      </div>
      <div className="rate__card"><StarCard /><p className="rev__dare">{odd.review.dare}</p></div>
      <div className="rate__do"><p className="lead">{open.body}</p><Cta order={order} /></div>
      <Chew className="top__chew" turn={-20} />
    </div>
  );
}

/* BREAKFAST: his face on a lock screen, asking. */
function Lock({ open, order }: In) {
  const t = T.breakfast;
  return (
    <div className="lock">
      <div className="lock__glass">
        <Pic name="t/dog" w={1202} h={1645} eager className="lock__dog" />
        <div className="lock__clock"><p aria-hidden="true">{t.time}</p><Head open={open} /></div>
        <ul className="lock__notes">
          {t.notes.map(([at, says], i) => <li key={at} style={{ "--i": i } as React.CSSProperties}><Pic name="t/face" w={160} h={160} eager /><p><span>{t.from} <time>{at}</time></span><b>{says}</b></p></li>)}
          <li className="lock__us" style={{ "--i": 3 } as React.CSSProperties}><p><span>{odd.brand} <time>{t.now}</time></span></p><p>{open.body}</p><Cta order={order} /></li>
        </ul>
      </div>
      <Chew className="top__chew" turn={-14} />
    </div>
  );
}

/* EATEN WORSE: a shop with two things in it, and one of them is gone. */
function Shop({ open, order }: In) {
  const t = T.worse;
  return (
    <div className="shop">
      <Head open={open} />
      <div className="shop__two">
        <article className="shop__item" data-gone>
          <Pic name="t/slipper" w={1300} h={900} eager alt={t.slipperAlt} />
          <div><p><b>{t.slipper}</b>{t.slipperNote}</p><p className="shop__price">{t.slipperPrice}</p></div>
          <p className="shop__sold">{t.eaten}</p>
        </article>
        <article className="shop__item">
          <Pic name="t/chewbg" w={1300} h={900} eager alt={t.chewAlt} />
          <div><p><b>{t.chew}</b>{t.chewNote}</p><p className="shop__price">{usd(PRICE)}</p></div>
          <Cta order={order} />
        </article>
      </div>
      <p className="lead">{open.body} {t.sample}.</p>
      <Chew className="top__chew" turn={10} />
    </div>
  );
}

/* THE STAIRS: one picture, few words. */
function Stairs({ open, order }: In) {
  return (
    <div className="step">
      <picture className="step__pic">
        <source media="(max-width: 760px), (orientation: portrait)" srcSet={asset("/oddbone/t/stairs-p.webp")} width={1296} height={1620} />
        <Pic name="t/stairs" w={2400} h={1350} eager alt={T.stairs.alt} />
      </picture>
      <Head open={open} />
      <div className="step__do"><p className="lead">{open.body}</p><Cta order={order} /></div>
      <Chew className="top__chew" turn={-8} />
    </div>
  );
}

/* HOW MANY: three dogs on a shelf. Tap yours. */
const SIZES = [15, 42, 80]; // a weight in the middle of each band
function Shelf({ open, order, lb, setLb }: In & { lb: number; setLb: (n: number) => void }) {
  const t = T.many;
  const n = chewsFor(lb);
  return (
    <div className="many">
      <Head open={open} />
      <div className="many__wall">
        <picture>
          <source media="(max-width: 760px)" srcSet={asset("/oddbone/t/shelf-p.webp")} width={1296} height={1620} />
          <Pic name="t/shelf" w={2400} h={1350} eager />
        </picture>
        <div className="many__dogs" role="group" aria-label={t.pick}>
          {t.sizes.map((s, i) => <button key={s} type="button" aria-pressed={n === i + 1} onClick={() => setLb(SIZES[i])}><b aria-hidden="true">{i + 1}</b><span>{s}</span></button>)}
        </div>
      </div>
      <div className="many__do">
        <p className="many__is" role="status"><b>{n} {n === 1 ? odd.weigh.chew : odd.weigh.chews}</b>{usd(n * PRICE)} {t.day}. {t.guide}</p>
        <Cta order={order} />
        <p className="lead">{open.body}</p>
      </div>
      <Chew className="top__chew" turn={8} />
    </div>
  );
}

const TOPS = { found: Found, receipt: Till, "week-eight": Board, cancel: Stop, "blank-review": Reviews, breakfast: Lock, "eaten-worse": Shop, stairs: Stairs } as const;

export default function Tops({ ad, lb, setLb, order }: Props) {
  const open: Opening = openings[ad];
  const Top = ad === "how-many-chews" ? null : TOPS[ad];
  return (
    <section className="top" aria-labelledby="top-h" data-dark={open.dark || undefined} style={{ "--bg": open.bg, "--ink": open.ink } as React.CSSProperties}>
      <div className="top__bar wrap"><p className="mark">{odd.brand}</p><Tapped ad={ad} /></div>
      {Top ? <Top open={open} order={order} /> : <Shelf open={open} order={order} lb={lb} setLb={setLb} />}
    </section>
  );
}
