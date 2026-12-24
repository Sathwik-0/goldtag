// GET: the approved photos. POST: pin one up (it waits until Athindra has checked it on /tags/check).
import { connection } from "next/server";
import { goodDrawing, NAME, readStickers, wall, writeStickers } from "@/content/wall";
import { photos, pin, stored, stub } from "@/lib/wall";

export async function GET() {
  await connection(); // never answered from the build
  if (!stored) return Response.json({ photos: [] }, { headers: { "Cache-Control": "no-store" } });
  try {
    return Response.json({ photos: await photos() }, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=30" } });
  } catch (e) {
    console.error(e);
    return Response.json({ photos: [], ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(req: Request) {
  const no = (status: number) => Response.json({ ok: false }, { status });
  if (Number(req.headers.get("content-length") ?? 0) > 40000) return no(413);
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return no(400);
  if (b.company) return Response.json({ ok: true, id: 0 }); // the hidden field: a bot
  const name = String(b.name ?? "").replace(/\s+/g, " ").trim().normalize("NFC");
  if (!NAME.test(name) || !goodDrawing(b.drawing)) return no(422);
  const whole = (v: unknown, most: number) => (Number.isInteger(v) ? Math.max(0, Math.min(most, v as number)) : 0);
  const photo = { name, drawing: b.drawing, stickers: writeStickers(readStickers(String(b.stickers ?? "").slice(0, 200))), line: whole(b.line, wall.lines.length), seconds: whole(b.seconds, 3600) };
  if (stub) return Response.json({ ok: true, id: -Date.now(), stub: true });
  if (!stored) return no(503);
  try { return Response.json({ ok: true, id: await pin(photo) }); }
  catch (e) { console.error(e); return no(503); }
}
