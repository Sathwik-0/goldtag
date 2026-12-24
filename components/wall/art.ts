// The stickers, drawn for Goldtag, and the way a drawing becomes lines. Plain data, so the page and the shared picture
// (share.ts) draw exactly the same thing.
import { stickerNames, type Stroke, type StickerName } from "@/content/wall";

const INK = "#15110b", PAPER = "#fdfaf2";
type Part = [d: string, kind: "ink" | "paper" | "line" | "cut" | "slit", width?: number];
type Art = { box: [number, number]; wide: number; parts: Part[] };
/** wide: how much of the photo's width the sticker takes, in hundredths */
export const art: Record<StickerName, Art> = {
  star: { box: [100, 100], wide: 19, parts: [["M49 4L61 37L97 36L69 57L82 93L50 72L20 95L30 58L3 38L37 37Z", "ink"]] },
  spark: { box: [100, 100], wide: 25, parts: [["M52 3L63 36L98 39L70 60L78 96L49 75L18 93L30 58L3 35L39 36Z", "ink"], ["M51 24L58 44L78 46L62 58L66 77L49 65L32 75L39 56L24 44L44 44Z", "cut"]] },
  cat: { box: [110, 130], wide: 31, parts: [
    ["M80 120C98 121 106 106 100 92C97 85 90 87 92 93", "line", 9],
    ["M30 126C22 104 27 84 38 74C24 64 21 44 25 30L22 6L41 20C48 17 57 17 64 20L82 5L81 31C86 46 82 64 69 73C82 84 88 104 82 126Z", "ink"],
    ["M22 50L6 46M23 55L6 57M84 50L100 45M83 55L101 57", "line"],
    ["M30 41C36 33 46 35 48 44C42 51 34 50 30 41ZM58 44C60 35 71 33 76 41C72 50 63 51 58 44ZM50 53L57 53L53.500 57Z", "cut"],
    ["M40 38a2.200 5 0 1 0 .3 0M67 38a2.200 5 0 1 0 .3 0", "ink"], ["M46 61C49 63 52 62 53.500 59C55 62 58 63 61 61", "slit"]] },
  dog: { box: [120, 76], wide: 42, parts: [
    ["M34 70C30 50 31 26 43 17C53 9 70 9 79 17C91 26 91 50 87 70Z", "paper"],
    ["M42 18C28 12 15 23 14 38C13 52 20 60 28 56C36 51 35 32 43 19ZM79 17C93 11 106 22 107 37C108 51 101 60 93 55C85 50 87 32 78 18Z", "ink"],
    ["M49 35a3.600 4.600 0 1 0 .4 0M72 34a3.600 4.600 0 1 0 .4 0M54 48C57 44 66 44 69 48C68 54 64 54 62 57C59 54 55 53 54 48Z", "ink"],
    ["M62 57L61 63M46 27L52 25M69 24L75 26", "line"],
    ["M22 73C19 64 24 59 32 60C41 59 45 65 43 73ZM79 73C77 64 82 59 90 60C99 60 102 65 99 73Z", "paper"], ["M29 73L29 67M36 73L36 67M86 73L86 67M93 73L93 67", "line"]] },
  bunny: { box: [100, 110], wide: 27, parts: [
    ["M37 50C26 32 24 8 34 5C44 5 47 28 47 46ZM53 46C54 26 62 4 71 8C80 13 73 36 62 51Z", "paper"], ["M26 106C17 84 24 48 50 47C77 47 84 84 74 106Z", "paper"],
    ["M39 66a3 4 0 1 0 .3 0M61 66a3 4 0 1 0 .3 0M46 77L54 77L50 82Z", "ink"], ["M50 82L50 88M46 88L46 94L54 94L54 88Z", "line"]] },
  bone: { box: [110, 52], wide: 29, parts: [["M26 24C14 26 8 14 18 9C27 5 33 11 33 18L77 15C76 7 85 3 92 8C99 13 95 21 88 23C98 24 101 34 93 39C85 43 78 38 78 31L35 34C36 43 27 48 19 43C11 38 16 27 26 24Z", "paper"]] },
  paw: { box: [100, 96], wide: 22, parts: [["M50 48C66 47 80 66 74 80C68 91 58 83 50 84C41 84 31 91 25 80C20 66 34 48 50 48ZM30 24a8 11 -12 1 0 .3 0ZM52 12a8 12 0 1 0 .3 0ZM73 22a8 11 14 1 0 .3 0ZM88 42a7 10 28 1 0 .3 0ZM14 44a7 10 -25 1 0 .3 0Z", "ink"]] },
};
export const stickerList = stickerNames;

/** the inside of a sticker's svg: first a paper edge all round, as if it was cut out with scissors, then the ink */
export const inside = (name: StickerName) => {
  const { parts } = art[name];
  const edge = parts.filter(([, k]) => k !== "cut" && k !== "slit").map(([d, k, w]) => `<path d="${d}" fill="${k === "line" ? "none" : PAPER}" stroke="${PAPER}" stroke-width="${(w ?? 2.6) + 7}"/>`).join("");
  const ink = parts.map(([d, k, w]) => k === "line" || k === "slit" ? `<path d="${d}" fill="none" stroke="${k === "slit" ? PAPER : INK}" stroke-width="${w ?? (k === "slit" ? 1.8 : 2.6)}"/>`
    : `<path d="${d}" fill="${k === "ink" ? INK : PAPER}" stroke="${k === "cut" ? "none" : INK}" stroke-width="${k === "paper" ? 3 : 1.5}"/>`).join("");
  return `<g stroke-linejoin="round" stroke-linecap="round">${edge}${ink}</g>`;
};

/** a stroke as a soft line through the middle of its points */
export const lineOf = (s: Stroke) => {
  if (s.length < 4) return `M${s[0]-3} ${s[1]}a3 3 0 1 0 6 0a3 3 0 1 0-6 0`; // a tap is a dot
  let d = `M${s[0]} ${s[1]}`;
  for (let i = 2; i < s.length - 2; i += 2) d += `Q${s[i]} ${s[i + 1]} ${(s[i] + s[i + 2]) / 2} ${(s[i + 1] + s[i + 3]) / 2}`;
  const [x, y] = s.slice(-2);
  return `${d}L${x} ${y}`;
};
/** a point about every 7, which keeps circles round and the drawing small */
export const thin = (s: Stroke, gap = 7): Stroke => {
  const out = s.slice(0, 2), end = s.slice(-2);
  for (let i = 2; i < s.length - 2; i += 2) if (Math.hypot(s[i] - out[out.length - 2], s[i + 1] - out[out.length - 1]) >= gap) out.push(s[i], s[i + 1]);
  return s.length > 2 ? [...out, ...end] : out;
};
/** no gap longer than 14, so a sharp corner stays sharp when the line is drawn softly */
export const even = (s: Stroke): Stroke => {
  const out = s.slice(0, 2);
  for (let i = 2; i < s.length; i += 2) {
    const [ax, ay, bx, by] = [s[i - 2], s[i - 1], s[i], s[i + 1]], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14) || 1;
    for (let k = 1; k <= n; k++) out.push(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n);
  }
  return out;
};
export const CHALK = 7.6;
