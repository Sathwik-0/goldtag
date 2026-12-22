// Frame streaming (HANDOFF.md, Frame loader).
// Each film has /films/sNN/manifest.json. Files are fetched as blobs (cheap) for the current and next chapter,
// frames near the reader first, then every fourth frame, then the rest. Only frames near the current position
// are decoded to ImageBitmaps; bitmaps behind are closed. A frame that is not ready yet is replaced by the
// nearest decoded one. Nothing here ever blocks scrolling.

export type Tier = "1440" | "port"; // laptops: the whole frame; phones: a 9:16 crop (scripts/cut_frames.py)
type Manifest = { fps: number; tiers: Record<string, { count: number; flow?: number }> };

import { asset } from "./asset";
import { diag, note } from "./diag";

const FETCHES = 6;
const DECODES = 3;

export class FrameLoader {
  readonly tier: Tier;
  private films: string[];
  private counts = new Map<string, number>();
  private flowMax = new Map<string, number>();
  private flows = new Map<string, ImageBitmap | null>();
  private blobs = new Map<string, Blob>();
  private bitmaps = new Map<string, ImageBitmap>();
  private fetching = new Set<string>();
  private failed = new Set<string>(); // missing or broken: never asked for again
  private decoding = new Set<string>();
  private allowed: string[] = [];
  private focusFilm = "";
  private focusIdx = 0;
  private behind: number;
  private ahead: number;
  private started = false;
  private dead = false;
  private abort = new AbortController();
  onFrame?: () => void;

  constructor(films: string[], tier: Tier) {
    this.films = films;
    this.tier = tier;
    // decoded bitmaps kept around the reader: about 4.7 MB each on 1440, 2.4 MB on a phone
    this.behind = tier === "port" ? 10 : 12;
    this.ahead = tier === "port" ? 26 : 40;
  }

  async init() {
    await Promise.all(
      this.films.map(async (f) => {
        try {
          const r = await fetch(asset(`/films/${f}/manifest.json`), { signal: this.abort.signal });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const m = (await r.json()) as Manifest;
          const n = m.tiers[this.tier]?.count ?? 0;
          this.flowMax.set(f, m.tiers[this.tier]?.flow ?? 0);
          if (!n) note(`film ${f} has no ${this.tier} frames in its manifest`, true);
          this.counts.set(f, n);
        } catch (e) {
          if (!this.abort.signal.aborted) note(`manifest missing: /films/${f}/manifest.json (${String(e)})`, true);
          this.counts.set(f, 0);
        }
      }),
    );
    // start() may have been called while the manifests were still on their way
    this.pump();
  }

  count(film: string) { return this.counts.get(film) ?? 0; }

  /** Start network work (after the poster and the hero loop). */
  start() {
    if (this.started) return;
    this.started = true;
    diag.mark("loaderStarted");
    this.pump();
  }

  /** Where the reader is, and which films may load now (the current chapter and the next). */
  focus(film: string, idx: number, allowed: string[]) {
    const changed = film !== this.focusFilm || Math.abs(idx - this.focusIdx) >= 2 || allowed.join() !== this.allowed.join();
    this.focusFilm = film;
    this.focusIdx = idx;
    this.allowed = allowed;
    if (changed) this.pump();
    if (changed && this.started) for (const f of allowed) this.flow(f, 0); // small, so ahead of the frames
  }

  /** The bitmap for a frame, or the nearest decoded one in the same film, or null. */
  frame(film: string, idx: number): { key: string; bmp: ImageBitmap } | null {
    const n = this.count(film);
    for (let d = 0; d < n; d++) {
      for (const k of d === 0 ? [idx] : [idx - d, idx + d]) {
        if (k < 0 || k >= n) continue;
        const key = `${film}:${k}`;
        const b = this.bitmaps.get(key);
        if (b) return { key, bmp: b };
      }
      if (d > 40) break;
    }
    return null;
  }

  /** The bitmap for exactly this frame, or null while it is not decoded. */
  exact(film: string, idx: number): { key: string; bmp: ImageBitmap } | null {
    const key = `${film}:${idx}`, bmp = this.bitmaps.get(key);
    return bmp ? { key, bmp } : null;
  }

  /** How the picture moves from this frame to the next (scripts/flow.py), or null until the film's atlas is here. */
  flow(film: string, idx: number) {
    const max = this.flowMax.get(film);
    if (!max) return null;
    if (!this.flows.has(film)) {
      this.flows.set(film, null);
      fetch(asset(`/films/${film}/flow_${this.tier}.webp`), { signal: this.abort.signal })
        .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.blob(); })
        .then((b) => createImageBitmap(b, { colorSpaceConversion: "none" }))
        .then((bmp) => { if (this.dead) bmp.close(); else this.flows.set(film, bmp); })
        .catch((e) => { if (!this.dead) note(`movement map would not load: ${film} (${String(e)})`); });
    }
    const bmp = this.flows.get(film);
    if (!bmp) return null;
    const cols = 4, rows = Math.ceil((this.count(film) - 1) / cols);
    const tile: [number, number, number, number] = [(idx % cols) / cols, Math.floor(idx / cols) / rows, 1 / cols, 1 / rows];
    return { atlas: { key: `flow:${film}`, src: bmp, w: bmp.width, h: bmp.height }, tile, max };
  }

  private url(film: string, i: number) {
    return asset(`/films/${film}/${this.tier}/f_${String(i + 1).padStart(3, "0")}.webp`);
  }

  // every frame the loader may touch, in story order, and where the reader is in that list
  private order() {
    const list: [string, number][] = [];
    let g = 0;
    for (const f of this.allowed) {
      const n = this.count(f);
      if (f === this.focusFilm) g = list.length + Math.min(this.focusIdx, Math.max(0, n - 1));
      for (let i = 0; i < n; i++) list.push([f, i]);
    }
    if (!this.allowed.includes(this.focusFilm)) g = 0;
    return { list, g };
  }

  private pump() {
    if (!this.started || this.dead) return;
    const { list, g } = this.order();
    const lo = g - this.behind;
    const hi = g + this.ahead;

    // close bitmaps outside the window
    const keep = new Set<string>();
    for (let k = Math.max(0, lo); k <= Math.min(list.length - 1, hi); k++) keep.add(`${list[k][0]}:${list[k][1]}`);
    for (const [key, b] of this.bitmaps) {
      if (!keep.has(key)) { b.close(); this.bitmaps.delete(key); }
    }

    // decode inside the window, nearest first
    if (this.decoding.size < DECODES) {
      const want: number[] = [];
      for (let k = Math.max(0, lo); k <= Math.min(list.length - 1, hi); k++) {
        const key = `${list[k][0]}:${list[k][1]}`;
        if (!this.bitmaps.has(key) && !this.decoding.has(key) && this.blobs.has(key)) want.push(k);
      }
      want.sort((x, y) => Math.abs(x - g) - Math.abs(y - g));
      for (const k of want.slice(0, DECODES - this.decoding.size)) this.decode(`${list[k][0]}:${list[k][1]}`);
    }

    // fetch: near frames first, then every fourth frame, then the rest; frames behind count double
    if (this.fetching.size < FETCHES) {
      const score = (k: number) => {
        const d = k - g;
        const dist = d >= 0 ? d : -d * 2;
        if (dist < 24) return dist;
        return dist + (k % 4 === 0 ? 0 : 1000);
      };
      const cand: number[] = [];
      for (let k = 0; k < list.length; k++) {
        const key = `${list[k][0]}:${list[k][1]}`;
        if (!this.blobs.has(key) && !this.fetching.has(key) && !this.failed.has(key)) cand.push(k);
      }
      cand.sort((x, y) => score(x) - score(y));
      for (const k of cand.slice(0, FETCHES - this.fetching.size)) this.fetchOne(list[k][0], list[k][1]);
    }
  }

  private async fetchOne(film: string, i: number) {
    const key = `${film}:${i}`;
    this.fetching.add(key);
    try {
      let r = await fetch(this.url(film, i), { signal: this.abort.signal });
      // one more try past the browser cache: a bad answer may be an old one it kept
      if (!r.ok) r = await fetch(this.url(film, i), { signal: this.abort.signal, cache: "reload" });
      if (r.ok) {
        this.blobs.set(key, await r.blob());
        diag.frameOk(film);
      } else {
        this.failed.add(key);
        diag.frameMissing(film, this.url(film, i), r.status);
      }
    } catch (e) {
      // aborted on the way out is fine; anything else is a frame the reader will not see
      if (!this.abort.signal.aborted) {
        this.failed.add(key);
        diag.frameMissing(film, this.url(film, i), String(e));
      }
    } finally {
      this.fetching.delete(key);
      this.pump();
    }
  }

  private async decode(key: string) {
    const blob = this.blobs.get(key);
    if (!blob) return;
    this.decoding.add(key);
    try {
      const bmp = await createImageBitmap(blob);
      if (this.dead) bmp.close();
      else {
        this.bitmaps.get(key)?.close();
        this.bitmaps.set(key, bmp);
        this.onFrame?.();
      }
    } catch (e) {
      this.blobs.delete(key);
      this.failed.add(key);
      diag.frameBad(key.split(":")[0], key, e);
    } finally {
      this.decoding.delete(key);
      this.pump();
    }
  }

  destroy() {
    this.dead = true;
    this.abort.abort();
    for (const b of this.bitmaps.values()) b.close();
    this.bitmaps.clear();
    for (const b of this.flows.values()) b?.close();
    this.flows.clear();
    this.blobs.clear();
  }
}
