// Athindra’s side of the wall: list the waiting photos, pin one up or leave it out. The key is checked in the database.
import { check, decide, stored } from "@/lib/wall";

export async function POST(req: Request) {
  const no = (status: number) => Response.json({ ok: false }, { status, headers: { "Cache-Control": "no-store" } });
  if (!stored) return no(503);
  const b = (await req.json().catch(() => null)) as { key?: unknown; id?: unknown; up?: unknown } | null;
  if (typeof b?.key !== "string" || b.key.length < 20 || b.key.length > 200) return no(403);
  try {
    if (Number.isInteger(b.id)) await decide(b.key, b.id as number, b.up === true);
    return Response.json({ ok: true, ...(await check(b.key)) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error(e);
    return no(403);
  }
}
