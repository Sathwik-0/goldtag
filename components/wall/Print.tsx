// One instant photo: card, black picture with the chalk drawing, the name in pen, stickers, and its back.
import { readDrawing, readStickers, wall, type Photo, type StickerName } from "@/content/wall";
import { art, CHALK, inside, lineOf } from "./art";

export function StickerArt({ name }: { name: StickerName }) {
  return <svg viewBox={`0 0 ${art[name].box.join(" ")}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: inside(name) }} />;
}
export const place = (s: { name: StickerName; x: number; y: number; r: number }) => ({ left: `${s.x}%`, top: `${s.y}%`, width: `${art[s.name].wide}%`, rotate: `${s.r}deg` });

export function Chalk({ drawing }: { drawing: string }) {
  const lines = readDrawing(drawing), long = lines.map((s) => { let l = 40; for (let i = 2; i < s.length; i += 2) l += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]); return l; });
  const all = long.reduce((a, b) => a + b, 0), before = long.map((_, i) => long.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <svg className="print__chalk" viewBox="0 0 400 400" strokeWidth={CHALK} aria-hidden="true">
      {lines.map((s, i) => <path key={i} d={lineOf(s)} pathLength={s.length > 2 ? 1 : undefined} style={{ "--from": (before[i] / all).toFixed(3), "--for": (long[i] / all).toFixed(3) } as React.CSSProperties} />)}
    </svg>
  );
}

export function PrintFace({ photo, held = "pin", children }: { photo: Pick<Photo, "name" | "drawing" | "stickers">; held?: "pin" | "tape" | "none"; children?: React.ReactNode }) {
  return (
    <span className="print">
      <span className="print__film">{children ?? <Chalk drawing={photo.drawing} />}</span>
      <span className="print__name" data-long={[...photo.name].length > 10 ? "" : undefined}>{photo.name}</span>
      {readStickers(photo.stickers).map((s, i) => <span key={i} className="print__stick" style={place(s)}><StickerArt name={s.name} /></span>)}
      {held !== "none" && <span className={`print__${held}`} />}
    </span>
  );
}

export function PrintBack({ photo }: { photo: Photo }) {
  const day = photo.at ? new Date(photo.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const said = wall.lines[photo.line - 1];
  return (
    <span className="print print--back">
      <span className="print__words">
        <b>{photo.name}</b>
        {photo.seconds > 0 && <span>{wall.drawn(photo.seconds)}</span>}
        <span>{day}</span>
        {said && <q>{said}</q>}
      </span>
      <span className="print__stick" style={place({ name: "paw", x: 80, y: 86, r: 14 })}><StickerArt name="paw" /></span>
      <span className="print__pin" />
    </span>
  );
}
