"use client";
// /tags: the maker (type a name and watch it engrave, pick a shape, hang it) and the tree (every approved tag on a cord).
// A new tag shows at once to the person who hung it, marked as waiting; everyone else sees it after Athindra's check.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { NAME, NAME_MAX, shapes, tagsPage as t, type PetTagData, type Shape } from "@/content/tags";
import StillPicture from "@/components/story/StillPicture";
import PetTag from "./PetTag";

const MINE = "goldtag-hung";
const listeners = new Set<() => void>();
const readMine = () => { try { return localStorage.getItem(MINE) ?? "[]"; } catch { return "[]"; } };
const onMine = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const parse = (s: string): PetTagData[] => { try { const v = JSON.parse(s); return Array.isArray(v) ? v.filter((x) => NAME.test(x?.name) && shapes.includes(x?.shape) && Date.now()-Date.parse(x?.at) < 14 * 864e5) : []; } catch { return []; } };

const sizes = ["(min-width: 1100px)", "(min-width: 640px)"];
const onSize = (f: () => void) => { const m = sizes.map((q) => window.matchMedia(q)); m.forEach((x) => x.addEventListener("change", f)); return () => m.forEach((x) => x.removeEventListener("change", f)); };
const perRow = () => (window.matchMedia(sizes[0]).matches ? 7 : window.matchMedia(sizes[1]).matches ? 5 : 3);

export default function Tree() {
  const [name, setName] = useState("");
  const [shape, setShape] = useState<Shape>("round");
  const [state, setState] = useState<"idle" | "sending" | "up" | "wrong" | "error">("idle");
  const [hung, setHung] = useState("");
  const [tags, setTags] = useState<PetTagData[]>([]);
  const mine = parse(useSyncExternalStore(onMine, readMine, () => "[]"));
  const cols = useSyncExternalStore(onSize, perRow, () => 3);
  const field = useRef<HTMLInputElement>(null), said = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let on = true;
    fetch("/api/tags").then((r) => r.json()).then((d) => { if (on && Array.isArray(d.tags)) setTags(d.tags); }).catch(() => {});
    return () => { on = false; };
  }, []);
  useEffect(() => { if (state === "up") said.current?.focus({ preventScroll: true }); }, [state]);

  const up = new Set(tags.map((x) => x.id));
  const own = mine.filter((x) => !up.has(x.id));
  const [shown, setShown] = useState(6);
  const all: (PetTagData & { wait?: boolean })[] = [...own.map((x) => ({ ...x, wait: true })), ...tags];
  const count = Math.max(2, Math.ceil((all.length + 1) / cols)) * cols;
  const slots = Array.from({ length: count }, (_, i) => all[i] ?? null);
  const every = Array.from({ length: count / cols }, (_, r) => slots.slice(r * cols, (r + 1) * cols));

  const rows = every.slice(0, shown);

  // the pendulum in TagTouch looks again when tags come and go
  useEffect(() => { window.dispatchEvent(new Event("tags:look")); }, [all.length, cols, shown]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const body = new FormData(e.currentTarget), n = name.replace(/\s+/g, " ").trim();
    if (!NAME.test(n)) { setState("wrong"); field.current?.focus(); return; }
    setState("sending");
    try {
      const r = await fetch("/api/tags", { method: "POST", headers: { Accept: "application/json" }, body });
      const d = (await r.json()) as { ok?: boolean; id?: number };
      if (!r.ok || !d.ok) throw new Error("not hung");
      try { localStorage.setItem(MINE, JSON.stringify([{ id: d.id ?? 0, name: n, shape, at: new Date().toISOString() }, ...parse(readMine())].slice(0, 12))); } catch { /* only this visit */ }
      listeners.forEach((f) => f());
      setHung(n);
      setState("up");
    } catch { setState("error"); }
  }
  const again = () => { setName(""); setState("idle"); requestAnimationFrame(() => field.current?.focus({ preventScroll: true })); };
  const toMaker = () => { if (state === "up") again(); document.getElementById("make")?.scrollIntoView({ block: "start" }); field.current?.focus({ preventScroll: true }); };

  return (
    <>
      <section className="tg-make" id="make" aria-labelledby="tg-title">
        <StillPicture name="s16" alt="Olive branches hung with small gold tags around an open blue sky." priority />
        <div className="tg-make__in">
          <div className="tg-make__tag" data-up={state === "up" ? "" : undefined}><PetTag name={name.trim()} shape={shape} /></div>
          <div className="tg-make__words">
            <h1 id="tg-title" className="h-hero">{t.title}</h1>
            {state === "up" ? (
              <div className="tg-done">
                <p ref={said} tabIndex={-1} className="tg-done__line" role="status"><b>{hung}</b> {t.thanks[0]}</p>
                <p className="body-copy">{t.thanks[1]}</p>
                <div className="tg-done__go">
                  <a href="#tree" className="btn">{t.see}</a>
                  <button type="button" className="link" onClick={again}>{t.again}</button>
                </div>
              </div>
            ) : (
              <form method="post" action="/api/tags" onSubmit={send} noValidate className="tg-form">
                <p className="body-copy">{t.lead}</p>
                <label className="tg-form__name"><span className="label">{t.name}</span>
                  <input ref={field} name="name" value={name} onChange={(e) => { setName([...e.target.value].slice(0, NAME_MAX).join("")); if (state !== "idle") setState("idle"); }}
                    maxLength={NAME_MAX * 2} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" required aria-invalid={state === "wrong" || undefined} aria-describedby="tg-said" />
                </label>
                <fieldset className="tg-form__shape"><legend className="sr-only">{t.shape}</legend>
                  {shapes.map((s) => (
                    <label key={s}><input type="radio" name="shape" value={s} checked={s === shape} onChange={() => setShape(s)} className="sr-only" />
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[s]} /></svg><span>{t.shapes[s]}</span></label>
                  ))}
                </fieldset>
                <div className="hp" aria-hidden="true"><label>Company<input name="company" type="text" tabIndex={-1} autoComplete="off" /></label></div>
                <button type="submit" className="btn" aria-busy={state === "sending"}>{state === "sending" ? t.sending : t.button}</button>
                <p id="tg-said" className="tg-form__under" role="status">{state === "wrong" ? t.wrong : state === "error" ? t.error : t.under}</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="tg-tree" id="tree" aria-labelledby="tg-tree">
        <div className="tg-tree__head">
          <h2 id="tg-tree" className="h-section">{t.tree}</h2>
          <p>{tags.length ? t.count(tags.length) : own.length ? null : t.none}</p>
        </div>
        {rows.map((row, r) => (
          <div key={r} className="tg-row" style={{ "--n": cols } as React.CSSProperties}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 200 100 0" vectorEffect="non-scaling-stroke" /></svg>
            <ul>
              {row.map((x, c) => {
                const p = (c + 0.5) / cols, i = r * cols + c;
                return (
                  <li key={x ? `t${x.id}` : `b${i}`} style={{ "--p": (4 * p * (1 - p)).toFixed(4), "--drop": `${[26, 54, 38, 62, 30, 48, 22][(i * 3 + r) % 7]}px` } as React.CSSProperties} data-wait={x?.wait ? "" : undefined}>
                    {x ? <><PetTag name={x.name} shape={x.shape} /><span className="sr-only">{x.name}</span>{x.wait && <small>{t.waiting}</small>}</>
                      : i === all.length ? <button type="button" onClick={toMaker}><PetTag name="" shape={shapes[i % 4]} blank /><small>{t.yours}</small></button>
                      : <PetTag name="" shape={shapes[(i * 3 + r) % 4]} blank />}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {every.length > shown && <p className="tg-more"><button type="button" className="btn" onClick={() => setShown(shown + 10)}>{t.more}</button></p>}
      </section>
    </>
  );
}

const ICONS: Record<Shape, string> = {
  round: "M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17Z",
  oval: "M12 2.500a6.800 9.500 0 1 0 0 19a6.800 9.500 0 1 0 0-19Z",
  bone: "M6.500 9H17.500A3 3 0 1 1 21 12A3 3 0 1 1 17.500 15H6.500A3 3 0 1 1 3 12A3 3 0 1 1 6.500 9Z",
  heart: "M12 20.500C5 15.500 2.500 12 2.500 8.600C2.500 5.800 4.600 4 7 4C9.300 4 11.200 5.300 12 7.300C12.800 5.300 14.700 4 17 4C19.400 4 21.500 5.800 21.500 8.600C21.500 12 19 15.500 12 20.500Z",
};
