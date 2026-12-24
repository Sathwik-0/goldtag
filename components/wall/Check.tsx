"use client";
// /tags/check: the waiting photos, one tap each. The private link carries the key after the #, which browsers never send
// to a server; it is then kept on this device and taken out of the address.
import { useEffect, useState } from "react";
import { checkPage as c, type Photo } from "@/content/wall";
import { PrintFace } from "./Print";
import "./wall.css";

const KEY = "goldtag-check";
type Lists = { waiting: Photo[]; up: Photo[] };
const ask = async (body: object): Promise<Lists | null> => {
  try {
    const key = localStorage.getItem(KEY);
    if (!key) return null;
    const r = await fetch("/api/wall/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, ...body }) });
    return r.ok ? ((await r.json()) as Lists) : null;
  } catch { return null; }
};

export default function Check() {
  const [lists, setLists] = useState<Lists | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "closed" | "error">("loading");
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (h) { try { localStorage.setItem(KEY, h); } catch {} history.replaceState(null, "", window.location.pathname); }
    ask({}).then((l) => { setLists(l); setState(l ? "ready" : "closed"); });
  }, []);
  const decide = async (id: number, up: boolean) => { const l = await ask({ id, up }); if (l) { setLists(l); setState("ready"); } else setState("error"); };
  const list = (title: string, photos: Photo[], waiting: boolean) => (
    <section><h2 className="h-section">{title}</h2>
      {!photos.length && <p>{c.empty}</p>}
      <ul>{photos.map((x) => (
        <li key={x.id}><PrintFace photo={x} /><b>{x.name}</b>
          {waiting && <button type="button" className="btn btn--chip" onClick={() => decide(x.id, true)}>{c.yes}</button>}
          <button type="button" className="link" onClick={() => decide(x.id, false)}>{waiting ? c.no : c.down}</button></li>
      ))}</ul></section>
  );
  return (
    <div className="ck">
      <h1 className="h-hero">{c.title}</h1>
      <p role="status">{state === "closed" ? c.noKey : state === "error" ? c.error : ""}</p>
      {lists && <>{list(c.waiting, lists.waiting, true)}{lists.up.length > 0 && list(c.up, lists.up, false)}</>}
    </div>
  );
}
