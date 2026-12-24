// GET: the approved tags. POST: hang one (it waits until Athindra has checked it on /tags/check).
import { connection } from "next/server";
import { NAME, shapes, tagsPage, type Shape } from "@/content/tags";
import { hang, stored, stub, tree } from "@/lib/tags";

export async function GET() {
  await connection(); // never answered from the build
  if (!stored) return Response.json({ tags: [] }, { headers: { "Cache-Control": "no-store" } });
  try {
    return Response.json({ tags: await tree() }, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=300" } });
  } catch (e) {
    console.error(e);
    return Response.json({ tags: [], ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(req: Request) {
  const res = await add(req);
  if (req.headers.get("accept")?.includes("application/json")) return res;
  // sent before the page's script had loaded: answer with a page to read
  const line = res.ok ? tagsPage.thanks[1] : res.status === 422 ? tagsPage.wrong : tagsPage.error;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Goldtag</title><style>body{margin:0;min-height:100svh;display:grid;place-content:center;gap:28px;padding:24px;background:#f4efe3;color:#15120e;font:300 clamp(1.5rem,5vw,2.4rem)/1.2 Georgia,serif}p{margin:0;max-width:18em}a{color:inherit;font-size:1.1rem}</style></head><body><p>${line}</p><a href="/tags">${tagsPage.back}</a></body></html>`,
    { status: res.status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

async function add(req: Request) {
  let form: FormData;
  try { form = await req.formData(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const get = (k: string) => String(form.get(k) ?? "").replace(/\s+/g, " ").trim().normalize("NFC");
  if (get("company")) return Response.json({ ok: true, id: 0 }); // the hidden field: a bot
  const name = get("name"), shape = get("shape") as Shape;
  if (!NAME.test(name) || !shapes.includes(shape)) return Response.json({ ok: false }, { status: 422 });
  if (stub) return Response.json({ ok: true, id: -Date.now(), stub: true });
  if (!stored) return Response.json({ ok: false }, { status: 503 });
  try { return Response.json({ ok: true, id: await hang(name, shape) }); }
  catch (e) { console.error(e); return Response.json({ ok: false }, { status: 503 }); }
}
