// POST /api/diag: the canvas report from lib/story/diag.ts, written to the runtime log of preview deployments
// so a device we cannot hold can tell us why the canvas did or did not play. Off in production.
export async function POST(req: Request) {
  if (process.env.VERCEL_ENV === "production") return new Response(null, { status: 404 });
  const text = (await req.text()).slice(0, 8000);
  try {
    console.log("[goldtag diag]", JSON.stringify(JSON.parse(text)));
  } catch {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204 });
}
