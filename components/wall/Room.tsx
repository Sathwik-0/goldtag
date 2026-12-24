"use client";
// The pet wall: a sheet of old plaster over the page with every approved photo pinned to it.
// A new photo shows at once to the person who made it, marked as waiting; everyone else sees it after Athindra's check.
// Until enough visitors have been, the three ready made photos hang here too: a tap on one starts yours from it.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { goodDrawing, NAME, pets, wall as t, type Pet, type Photo, type Sticker, type Stroke } from "@/content/wall";
import Maker from "./Maker";
import { PrintBack, PrintFace } from "./Print";
import { close, go, type At } from "./route";
import { prepare, share } from "./share";
import "./wall.css";

const MINE = "goldtag-pinned";
const heard = new Set<() => void>();
const readMine = () => { try { return localStorage.getItem(MINE) ?? "[]"; } catch { return "[]"; } };
const onMine = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
const parse = (s: string): Photo[] => { try { const v = JSON.parse(s); return Array.isArray(v) ? v.filter((x) => NAME.test(x?.name) && goodDrawing(x?.drawing) && typeof x?.stickers === "string" && Date.now()-Date.parse(x?.at) < 14 * 864e5) : []; } catch { return []; } };

export type Draft = { strokes: Stroke[]; name: string; stickers: Sticker[]; line: number; first: number; last: number };
const fresh = (): Draft => ({ strokes: [], name: "", stickers: [], line: 0, first: 0, last: 0 });

export default function Room({ at }: { at: At }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [draft, setDraft] = useState<Draft>(fresh);
  const [fresh1, setFresh1] = useState<Photo | null>(null); // the photo that has just gone up
  const [shown, setShown] = useState(24);
  const mine = parse(useSyncExternalStore(onMine, readMine, () => "[]"));
  const box = useRef<HTMLDialogElement>(null), scroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
    let on = true;
    fetch("/api/wall").then((r) => r.json()).then((x) => { if (on && Array.isArray(x.photos)) setPhotos(x.photos); }).catch(() => {});
    return () => { on = false; };
  }, []);
  // each step starts at its top, with its heading read out
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0, behavior: "instant" });
    scroll.current?.querySelector<HTMLElement>("[data-head]")?.focus({ preventScroll: true });
  }, [at]);

  const up = new Set(photos.map((x) => x.id));
  const own = mine.filter((x) => !up.has(x.id) && x.id !== fresh1?.id);
  const waiting = fresh1 && !up.has(fresh1.id) ? [fresh1, ...own] : own;
  const all = [...waiting, ...photos];
  const one = typeof at === "number" ? all.find((x) => x.id === at) : undefined;
  const view = at === "draw" || (at === "finish" && draft.strokes.length > 0) ? (at === "draw" ? "draw" : "finish") : at === "finish" ? "draw" : one ? "one" : "wall";
  const start = (pet?: Pet) => { setDraft({ ...fresh(), strokes: pet ? pets[pet].split("|").map((s) => s.split(" ").map(Number)) : draft.strokes }); go("draw"); };
  const done = (p: Photo) => {
    try { localStorage.setItem(MINE, JSON.stringify([p, ...parse(readMine())].slice(0, 8))); } catch { /* only this visit */ }
    heard.forEach((f) => f());
    setFresh1(p);
    setDraft(fresh());
    go(p.id, true);
  };

  return (
    <dialog ref={box} className="wall" aria-label={t.open} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="wall__sheet">
        <button type="button" className="wall__close" onClick={close}>{t.close}</button>
        <div ref={scroll} className="wall__scroll" data-view={view} tabIndex={-1}>
          {view === "wall" && (
            <>
              <header className="wall__head">
                <h2 tabIndex={-1} data-head>{t.title[0]}<br />{t.title[1]}</h2>
                <p>{t.lead}</p>
              </header>
              <ul className="wall__photos">
                <li><button type="button" onClick={() => start()} aria-label={t.draw}>
                  <PrintFace photo={{ name: "", drawing: "", stickers: "dog:45:-6:2" }} held="none"><span className="print__yours">{t.yours[0]}<br />{t.yours[1]}</span></PrintFace></button></li>
                {all.slice(0, shown).map((x, i) => (
                  <li key={x.id}><Seen><button type="button" onClick={() => go(x.id)} aria-label={t.photoOf(x.name)}><PrintFace photo={x} held={x.id % 3 ? "pin" : "tape"} /></button></Seen>
                    {i < waiting.length && <small>{t.waiting}</small>}</li>
                ))}
                {all.length < 7 && (Object.keys(pets) as Pet[]).map((k, i) => (
                  <li key={k}><Seen><button type="button" onClick={() => start(k)} aria-label={t.use[k]}><PrintFace photo={{ name: t.startWith, drawing: pets[k], stickers: ["star:4:4:-10", "paw:91:80:12", "spark:92:6:9"][i] }} held={i === 1 ? "tape" : "pin"} /></button></Seen></li>
                ))}
              </ul>
              {all.length > shown && <p className="wall__more"><button type="button" className="link" onClick={() => setShown(shown + 24)}>{t.more}</button></p>}
            </>
          )}
          {(view === "draw" || view === "finish") && <Maker key={view} step={view} draft={draft} change={setDraft} done={done} />}
          {view === "one" && one && <One key={one.id} photo={one} isNew={one.id === fresh1?.id} waits={!up.has(one.id)} />}
        </div>
        {view === "wall" && <div className="wall__go"><button type="button" className="btn" onClick={() => start()}>{t.draw}</button></div>}
      </div>
    </dialog>
  );
}

/** the chalk draws itself the first time a photo comes into sight */
function Seen({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const e = el.current;
    if (!e) return;
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { e.setAttribute("data-seen", ""); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(e);
    return () => io.disconnect();
  }, []);
  return <span ref={el} className="seen">{children}</span>;
}

function One({ photo, isNew, waits }: { photo: Photo; isNew: boolean; waits: boolean }) {
  const [back, setBack] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { prepare(photo).catch(() => {}); }, [photo]);
  return (
    <div className="one" data-new={isNew ? "" : undefined}>
      <button type="button" className="one__card" data-back={back ? "" : undefined} onClick={() => setBack(!back)} aria-pressed={back} aria-label={`${t.photoOf(photo.name)}. ${back ? t.turnBack : t.turn}`}>
        <span className="one__turn"><PrintFace photo={photo} /><span aria-hidden={!back}><PrintBack photo={photo} /></span></span>
      </button>
      <p className="one__hint" aria-hidden="true">{back ? t.turnBack : t.turn}</p>
      <h2 tabIndex={-1} data-head className={isNew ? "one__up" : "sr-only"}>{photo.name}{isNew && ` ${t.isUp}`}</h2>
      {waits && <p className="one__wait">{t.onlyYou}</p>}
      <div className="one__go">
        <button type="button" className="btn" onClick={() => share(photo).then((r) => setSaved(r === "saved")).catch(() => {})}>{t.share}</button>
        <button type="button" className="link" onClick={() => go("wall")}>{t.toWall}</button>
      </div>
      <p role="status" className="one__said">{saved ? t.saved : ""}</p>
    </div>
  );
}
