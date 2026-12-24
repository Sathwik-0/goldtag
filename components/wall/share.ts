// The picture a visitor can share: their photo on the wall, 1080 by 1350, made on their own device.
import { readDrawing, readStickers, wall, type Photo } from "@/content/wall";
import { art, CHALK, inside, lineOf } from "./art";

const load = (src: string) => new Promise<HTMLImageElement>((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = src; });

async function picture(photo: Photo): Promise<Blob> {
  const W = 1080, H = 1350, w = 800, h = w * 1.2, film = w * 0.89, edge = w * 0.055;
  const c = document.createElement("canvas"), x = c.getContext("2d")!;
  c.width = W; c.height = H;
  const [plaster, card] = await Promise.all([load("/wall/plaster.webp"), load("/wall/card.webp")]);
  const css = getComputedStyle(document.documentElement), hand = css.getPropertyValue("--font-hand"), serif = css.getPropertyValue("--font-serif");
  await document.fonts.load(`80px ${hand}`).catch(() => {});
  x.fillStyle = x.createPattern(plaster, "repeat")!; x.fillRect(0, 0, W, H);
  x.translate(W / 2, H / 2 - 24); x.rotate((-2.2 * Math.PI) / 180); x.translate(-w / 2, -h / 2);
  x.shadowColor = "rgb(50 36 14 / 0.5)"; x.shadowBlur = 46; x.shadowOffsetY = 26;
  x.fillStyle = "#f8f5ed"; x.fillRect(0, 0, w, h);
  x.shadowColor = "transparent"; x.fillStyle = x.createPattern(card, "repeat")!; x.fillRect(0, 0, w, h);
  x.fillStyle = "#181614"; x.fillRect(edge, edge, film, film);
  x.save(); x.translate(edge, edge); x.scale(film / 400, film / 400);
  x.beginPath(); x.rect(0, 0, 400, 400); x.clip();
  x.strokeStyle = "#f4ecd9"; x.lineWidth = CHALK; x.lineCap = x.lineJoin = "round";
  readDrawing(photo.drawing).forEach((s) => x.stroke(new Path2D(lineOf(s))));
  x.restore();
  x.fillStyle = "#1b1811"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${[...photo.name].length > 10 ? 72 : 92}px ${hand}, cursive`;
  x.fillText(photo.name, w / 2, (edge + film + h) / 2);
  for (const s of readStickers(photo.stickers)) {
    const [bw, bh] = art[s.name].box, sw = (w * art[s.name].wide) / 100, sh = (sw * bh) / bw, pad = 8;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${(bw + pad * 2) * 4}" height="${(bh + pad * 2) * 4}" viewBox="${-pad} ${-pad} ${bw + pad * 2} ${bh + pad * 2}">${inside(s.name)}</svg>`;
    const i = await load(`data:image/svg+xml,${encodeURIComponent(svg)}`), k = sw / bw;
    x.save(); x.translate((s.x / 100) * w, (s.y / 100) * h); x.rotate((s.r * Math.PI) / 180);
    x.shadowColor = "rgb(0 0 0 / 0.3)"; x.shadowBlur = 6; x.shadowOffsetY = 4;
    x.drawImage(i, -sw / 2 - pad * k, -sh / 2 - pad * k, sw + pad * 2 * k, sh + pad * 2 * k); x.restore();
  }
  const g = x.createRadialGradient(w / 2 - 8, -8, 2, w / 2, 0, 25);
  g.addColorStop(0, "#fff3c9"); g.addColorStop(0.35, "#e1b858"); g.addColorStop(0.75, "#a87424"); g.addColorStop(1, "#6e480f");
  x.shadowColor = "rgb(42 28 6 / 0.6)"; x.shadowBlur = 10; x.shadowOffsetX = 8; x.shadowOffsetY = 18;
  x.fillStyle = g; x.beginPath(); x.arc(w / 2, 0, 24, 0, 7); x.fill();
  x.setTransform(1, 0, 0, 1, 0, 0); x.shadowColor = "transparent"; x.fillStyle = "#17130c"; x.font = `400 40px ${serif}, serif`;
  x.fillText("goldtag", W / 2, H - 56);
  return new Promise((yes, no) => c.toBlob((b) => (b ? yes(b) : no(new Error("no picture"))), "image/png"));
}

let ready: { id: number; blob: Promise<Blob> } | null = null;
/** made before the tap: phones only open the share sheet straight after one */
export const prepare = (photo: Photo) => { if (ready?.id !== photo.id) { ready = { id: photo.id, blob: picture(photo) }; ready.blob.catch(() => { ready = null; }); } return ready.blob; };

export async function share(photo: Photo): Promise<"shared" | "saved" | "stopped"> {
  const file = new File([await prepare(photo)], `${photo.name}.png`, { type: "image/png" });
  const data = { files: [file], text: wall.shareText(photo.name), url: `${window.location.origin}/#wall${photo.id > 0 ? `-${photo.id}` : ""}` };
  if (navigator.canShare?.(data) && window.matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share(data); return "shared"; } catch (e) { if ((e as Error).name === "AbortError") return "stopped"; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return "saved";
}
