// The tag tree's store: four functions in Supabase (supabase/tags.sql), called over plain HTTPS, no library.
// SUPABASE_URL and SUPABASE_KEY (the publishable key) live in Vercel. Without them nothing is stored:
// production says so, previews and development let the visitor's own browser hold the tag (stub).
import { shapes, type PetTagData, type Shape } from "@/content/tags";

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_KEY;
export const stored = Boolean(url && key);
export const stub = !stored && process.env.VERCEL_ENV !== "production";

async function call<T>(fn: string, body: object, timeout = 6000): Promise<T> {
  const r = await fetch(`${url}/rest/v1/rpc/goldtag_${fn}`, {
    method: "POST", headers: { apikey: key!, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout),
  });
  if (!r.ok) throw new Error(`tags ${fn} ${r.status}`);
  const text = await r.text();
  return (text ? JSON.parse(text) : null) as T;
}
type Row = { id: number; name: string; shape: string; status?: string; hung_at: string };
const tidy = (r: Row): PetTagData => ({ id: r.id, name: r.name, shape: (shapes as readonly string[]).includes(r.shape) ? (r.shape as Shape) : "round", at: r.hung_at });

export const tree = async () => (await call<Row[]>("tree", {})).map(tidy);
export const hang = (name: string, shape: Shape) => call<number>("hang", { p_name: name, p_shape: shape });
export const check = async (k: string) => {
  const rows = await call<Row[]>("check", { p_key: k });
  return { waiting: rows.filter((r) => r.status === "waiting").map(tidy), up: rows.filter((r) => r.status === "up").map(tidy) };
};
export const decide = (k: string, id: number, up: boolean) => call<null>("decide", { p_key: k, p_id: id, p_up: up });
