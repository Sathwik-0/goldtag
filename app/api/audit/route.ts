// POST /api/audit: the Almost Bought Audit form.
// Checks: honeypot, required fields, Turnstile (when TURNSTILE_SECRET_KEY is set).
// Sends through Formspree (FORMSPREE_FORM_ID) or Resend (RESEND_API_KEY to SITE_EMAIL).
// With no service configured: an error in production, a marked stub in development.
import { isProd, siteEmail } from "@/lib/env";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body: object, status = 200) => Response.json(body, { status });

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ ok: false }, 400);
  }
  const get = (k: string) => String(form.get(k) ?? "").trim();

  // A filled honeypot is a bot: answer as if it worked and send nothing.
  if (get("company")) return json({ ok: true });

  const entry = {
    name: get("name").slice(0, 120),
    email: get("email").slice(0, 200),
    website: get("website").slice(0, 300),
    worry: get("worry").slice(0, 4000),
  };
  if (!entry.name || !EMAIL.test(entry.email) || !entry.website) return json({ ok: false }, 422);

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret) {
    const token = get("cf-turnstile-response");
    if (!token) return json({ ok: false }, 403);
    const body = new URLSearchParams({ secret, response: token });
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) body.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const v = (await r.json().catch(() => ({}))) as { success?: boolean };
    if (!v.success) return json({ ok: false }, 403);
  }

  const text = [
    `Name: ${entry.name}`,
    `Email: ${entry.email}`,
    `Website: ${entry.website}`,
    "",
    "What do people ask or worry about before they buy?",
    entry.worry || "(left empty)",
  ].join("\n");

  try {
    const formspree = process.env.FORMSPREE_FORM_ID;
    const resend = process.env.RESEND_API_KEY;
    const to = siteEmail();
    if (formspree) {
      const r = await fetch(`https://formspree.io/f/${encodeURIComponent(formspree)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...entry, _replyto: entry.email, _subject: `Almost Bought Audit: ${entry.website}` }),
      });
      if (!r.ok) throw new Error(`formspree ${r.status}`);
      return json({ ok: true });
    }
    if (resend && to) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resend}` },
        body: JSON.stringify({
          from: process.env.RESEND_FROM ?? "Goldtag <onboarding@resend.dev>",
          to: [to],
          reply_to: entry.email,
          subject: `Almost Bought Audit: ${entry.website}`,
          text,
        }),
      });
      if (!r.ok) throw new Error(`resend ${r.status}`);
      return json({ ok: true });
    }
  } catch (err) {
    console.error("audit form send failed", err);
    return json({ ok: false }, 502);
  }

  if (!isProd) {
    console.info("[audit form dev stub, not sent]\n" + text);
    return json({ ok: true, stub: true });
  }
  return json({ ok: false }, 503);
}
