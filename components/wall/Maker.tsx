"use client";
// Two small steps: draw on the black with a finger (or start from a ready made pet), then name it, stick things on, pin it up.
import { useRef, useState } from "react";
import { DRAWING_MAX, NAME, NAME_MAX, pets, STICKERS_MAX, wall as t, writeDrawing, writeStickers, type Pet, type Photo, type StickerName, type Stroke } from "@/content/wall";
import { art, CHALK, even, lineOf, stickerList, thin } from "./art";
import { place, PrintFace, StickerArt } from "./Print";
import type { Draft } from "./Room";
import { go } from "./route";

type Props = { step: "draw" | "finish"; draft: Draft; change: (d: Draft) => void; done: (p: Photo) => void };
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export default function Maker(p: Props) { return p.step === "draw" ? <Draw {...p} /> : <Finish {...p} />; }

function Draw({ draft, change }: Props) {
  const [live, setLive] = useState<Stroke | null>(null);
  const [full, setFull] = useState(false);
  const pen = useRef<number | null>(null);
  const spot = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return [clamp(((e.clientX - b.left) / b.width) * 400, 0, 400), clamp(((e.clientY - b.top) / b.height) * 400, 0, 400)];
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pen.current !== null || e.button) return;
    if (writeDrawing(draft.strokes).length > DRAWING_MAX - 1600 || draft.strokes.length >= 380) { setFull(true); return; }
    pen.current = e.pointerId;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ }
    setLive(spot(e));
    if (!draft.first) change({ ...draft, first: Date.now(), last: Date.now() });
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pen.current !== e.pointerId) return;
    const [x, y] = spot(e);
    setLive((s) => (s && s.length < 1200 && Math.hypot(x - s[s.length - 2], y - s[s.length - 1]) > 3 ? [...s, x, y] : s));
  };
  const up = (e: React.PointerEvent<SVGSVGElement>) => {
    if (pen.current !== e.pointerId) return;
    pen.current = null;
    if (live) change({ ...draft, strokes: [...draft.strokes, even(thin(live)).map(Math.round)], last: Date.now() });
    setLive(null);
  };
  const n = draft.strokes.length, hint = t.hints[n < 2 ? 0 : n < 4 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4];
  const use = (k: Pet) => { setFull(false); change({ ...draft, strokes: pets[k].split("|").map((s) => s.split(" ").map(Number)), first: 0, last: 0 }); };
  return (
    <div className="make">
      <header><h2 tabIndex={-1} data-head>{hint}</h2><p role="status">{full ? t.full : t.under}</p></header>
      <div className="make__photo">
        <PrintFace photo={{ name: draft.name, drawing: "", stickers: "" }} held="none">
          <svg className="print__chalk make__board" viewBox="0 0 400 400" strokeWidth={CHALK} role="img" aria-label={t.board}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <rect width="400" height="400" fill="transparent" />
            {draft.strokes.map((s, i) => <path key={i} d={lineOf(s)} />)}
            {live && <path d={lineOf(live)} />}
          </svg>
        </PrintFace>
      </div>
      <div className="make__side">
        <div className="make__row">
          <button type="button" className="link" disabled={!n} onClick={() => { setFull(false); change({ ...draft, strokes: draft.strokes.slice(0, -1) }); }}>{t.undo}</button>
          <button type="button" className="link" disabled={!n} onClick={() => { setFull(false); change({ ...draft, strokes: [], first: 0, last: 0 }); }}>{t.clear}</button>
          <button type="button" className="btn" disabled={!n} onClick={() => go("finish")}>{t.next}</button>
        </div>
        <p className="make__or">{t.orStart}</p>
        <div className="make__pets">
          {(Object.keys(pets) as Pet[]).map((k) => <button key={k} type="button" onClick={() => use(k)} aria-label={t.use[k]}><PrintFace photo={{ name: "", drawing: pets[k], stickers: "" }} held="none" /></button>)}
        </div>
      </div>
    </div>
  );
}

const SPOTS = [[10, 8, -11], [86, 82, 5], [90, 10, 12], [9, 84, 14], [50, 0, -4], [66, 96, -8]];

function Finish({ draft, change, done }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "wrong" | "error">("idle");
  const field = useRef<HTMLInputElement>(null), trap = useRef<HTMLInputElement>(null), card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; id: number; x: number; y: number; far: number } | null>(null);
  const set = (d: Partial<Draft>) => change({ ...draft, ...d });
  const add = (name: StickerName) => {
    if (draft.stickers.length >= STICKERS_MAX) return;
    const near = (s: { x: number; y: number }, x: number, y: number) => Math.hypot(s.x-x, s.y-y) < 12;
    const free = SPOTS.find(([x, y]) => !draft.stickers.some((s) => near(s, x, y))) ?? [50, 50, 0];
    set({ stickers: [...draft.stickers, { name, x: free[0], y: free[1], r: free[2] }] });
  };
  const off = (i: number) => set({ stickers: draft.stickers.filter((_, j) => j !== i) });
  const shift = (i: number, dx: number, dy: number) => set({ stickers: draft.stickers.map((s, j) => (j === i ? { ...s, x: clamp(s.x + dx, -4, 104), y: clamp(s.y + dy, -4, 104) } : s)) });
  const down = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    if (e.button) return;
    drag.current = { i, id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ }
  };
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current, b = card.current?.getBoundingClientRect();
    if (!d || !b || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.far += Math.abs(dx) + Math.abs(dy); d.x = e.clientX; d.y = e.clientY;
    shift(d.i, (dx / b.width) * 100, (dy / b.height) * 100);
  };
  const lift = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (e.type === "pointerup" && d.far < 7) off(d.i);
  };
  const key = (e: React.KeyboardEvent, i: number) => {
    const by = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (by) { e.preventDefault(); shift(i, by[0], by[1]); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); off(i); field.current?.focus(); }
  };
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    const name = draft.name.replace(/\s+/g, " ").trim();
    if (!NAME.test(name)) { setState("wrong"); field.current?.focus(); return; }
    setState("sending");
    const seconds = draft.first ? clamp(Math.round((draft.last - draft.first) / 1000), 1, 3600) : 0;
    const photo = { name, drawing: writeDrawing(draft.strokes), stickers: writeStickers(draft.stickers), line: draft.line, seconds };
    try {
      const r = await fetch("/api/wall", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...photo, company: trap.current?.value }) });
      const d = (await r.json()) as { ok?: boolean; id?: number };
      if (!r.ok || !d.ok || !d.id) throw new Error("not up");
      done({ ...photo, id: d.id, at: new Date().toISOString() });
    } catch { setState("error"); }
  }
  return (
    <form className="make make--end" onSubmit={send} noValidate>
      <header><h2 tabIndex={-1} data-head>{t.finish}</h2><p>{t.finishLead}</p></header>
      <div className="make__photo" ref={card}>
        <PrintFace photo={{ name: "", drawing: writeDrawing(draft.strokes), stickers: "" }} held="none" />
        <input ref={field} className="make__name" value={draft.name} onChange={(e) => { set({ name: [...e.target.value].slice(0, NAME_MAX).join("") }); if (state !== "sending") setState("idle"); }}
          data-long={[...draft.name].length > 10 ? "" : undefined} placeholder={t.name} aria-label={t.name} aria-invalid={state === "wrong" || undefined} aria-describedby="wall-said" autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" />
        {draft.stickers.map((s, i) => (
          <button key={i} type="button" className="print__stick make__stick" style={place(s)} aria-label={t.placed(t.sticker[s.name])}
            onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift} onKeyDown={(e) => key(e, i)}><StickerArt name={s.name} /></button>
        ))}
      </div>
      <div className="make__side">
        <div className="make__tray">
          {stickerList.map((n) => <button key={n} type="button" onClick={() => add(n)} disabled={draft.stickers.length >= STICKERS_MAX} aria-label={t.addSticker(t.sticker[n])} style={{ "--ratio": art[n].box[0] / art[n].box[1] } as React.CSSProperties}><StickerArt name={n} /></button>)}
        </div>
        {draft.stickers.length > 0 && <p className="make__note">{t.stickHint}</p>}
        <fieldset className="make__lines"><legend>{t.back}</legend>
          {t.lines.map((l, i) => <label key={l}><input type="checkbox" className="sr-only" checked={draft.line === i + 1} onChange={() => set({ line: draft.line === i + 1 ? 0 : i + 1 })} />{l}</label>)}
        </fieldset>
        <div className="hp" aria-hidden="true"><label>Company<input ref={trap} name="company" type="text" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="make__row"><button type="submit" className="btn" aria-busy={state === "sending"}>{state === "sending" ? t.pinning : t.pin}</button>
          <button type="button" className="link" onClick={() => window.history.back()}>{t.redraw}</button></div>
        <p id="wall-said" role="status" className="make__note">{state === "wrong" ? t.wrong : state === "error" ? t.error : t.keep}</p>
      </div>
    </form>
  );
}
