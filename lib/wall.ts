// The pet wall's store: four functions in Supabase (supabase/wall.sql), called over plain HTTPS, no library.
// SUPABASE_URL and SUPABASE_KEY (the publishable key) live in Vercel. Without them nothing is stored:
// production says so, previews and development let the visitor's own browser hold the photo (stub).
import type { Photo } from "@/content/wall";

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_KEY;
export const stored = Boolean(url && key);
export const stub = !stored && process.env.VERCEL_ENV !== "production";

async function call<T>(fn: string, body: object, timeout = 6000): Promise<T> {
  const r = await fetch(`${url}/rest/v1/rpc/goldtag_${fn}`, {
    method: "POST", headers: { apikey: key!, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout),
  });
  if (!r.ok) throw new Error(`wall ${fn} ${r.status}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}
type Row = Omit<Photo, "at"> & { status?: string; hung_at: string };
const tidy = ({ id, name, drawing, stickers, line, seconds, hung_at }: Row): Photo => ({ id, name, drawing, stickers, line, seconds, at: hung_at });

export const photos = async () => (await call<Row[]>("wall", {})).map(tidy);
export const pin = (p: Omit<Photo, "id" | "at">) => call<number>("pin", { p_name: p.name, p_drawing: p.drawing, p_stickers: p.stickers, p_line: p.line, p_seconds: p.seconds });
export const check = async (k: string) => {
  const rows = await call<Row[]>("check", { p_key: k });
  return { waiting: rows.filter((r) => r.status === "waiting").map(tidy), up: rows.filter((r) => r.status === "up").map(tidy) };
};
export const decide = (k: string, id: number, up: boolean) => call<null>("decide", { p_key: k, p_id: id, p_up: up });
