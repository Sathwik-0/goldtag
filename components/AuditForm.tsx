"use client";
// The Almost Bought Audit form (scene 18 and /contact). Posts to /api/audit.
// Turnstile loads only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; a hidden honeypot is the second check.
// When it sends, Sirius brightens and the fields make way for the thanks line, set large, with one place to go next.
// Each field is a pane of clear glass over the painting (globals.css, "glass fields"): the label
// with a small line icon sits inside the pane, the pane tilts a little, the words stay level.
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { auditForm } from "@/content/copy";
import { DOUBT_KEY } from "@/lib/doubt";
import Todo from "./Todo";
import Turnstile from "./Turnstile";

type Status = "idle" | "sending" | "sent" | "error";

// small line icons for the labels (decorative; the label text names the field)
const icons = {
  name: <path d="M8 8.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2ZM3 13.6c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" />,
  email: <path d="M2.5 4.2h11v7.6h-11zM2.8 4.6 8 8.8l5.2-4.2" />,
  website: <path d="M8 13.5A5.5 5.5 0 1 0 8 2.5a5.5 5.5 0 0 0 0 11ZM2.5 8h11M8 2.5c1.6 1.6 2.2 3.4 2.2 5.5S9.6 11.9 8 13.5C6.4 11.9 5.8 10.1 5.8 8S6.4 4.1 8 2.5" />,
  doubt: <path d="M5.6 6.1A2.4 2.4 0 1 1 8.9 8.4c-.6.3-.9.7-.9 1.4M8 12.4v.4" />,
} as const;
const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg className="audit-form__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">{icons[name]}</svg>
);

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// a doubt written on the Work page's blank poster, waiting in this tab
const still = () => () => {};
const written = () => { try { return sessionStorage.getItem(DOUBT_KEY) ?? ""; } catch { return ""; } };

export default function AuditForm({ email, tone = "dark", example }: { email?: string; example?: string; tone?: "light" | "dark" }) {
  const [status, setStatus] = useState<Status>("idle");
  const [stub, setStub] = useState(false);
  const [tries, setTries] = useState(0);
  const id = useId();
  const f = auditForm.fields;
  const doubt = useSyncExternalStore(still, written, () => "");
  const said = useRef<HTMLParagraphElement>(null);
  const sent = status === "sent";
  // the button that had the focus is gone: put it on the thanks line, so the keyboard and screen readers stay here
  // (and on phones, where the fields above it have just gone, bring the line back on screen)
  useEffect(() => {
    if (!sent) return;
    said.current?.focus({ preventScroll: true });
    said.current?.scrollIntoView({ block: "nearest" });
  }, [sent]);
  // Next keeps this page's state after you leave it: come back to an empty form, not to the last thanks line
  useEffect(() => () => setStatus((s) => (s === "sent" ? "idle" : s)), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/audit", { method: "POST", headers: { Accept: "application/json" }, body: new FormData(e.currentTarget) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; stub?: boolean };
      if (!res.ok || !data.ok) throw new Error("send failed");
      setStub(Boolean(data.stub));
      setStatus("sent");
      try { sessionStorage.removeItem(DOUBT_KEY); } catch { /* nothing kept */ }
      document.getElementById("sirius")?.closest("svg")?.classList.add("is-bright");
    } catch {
      setStatus("error");
    } finally {
      setTries((n) => n + 1);
    }
  }

  const mail = email ? <a className="link" href={`mailto:${email}`}>{email}</a> : null;
  const withEmail = (line: string) => {
    const [before, after] = line.split("{email}");
    return <>{before}{mail}{after}</>;
  };

  // method and action are for a send before the script has loaded: the route then answers with a small page
  return (
    <form method="post" action="/api/audit" className="audit-form" data-sent={sent ? "" : undefined} data-tone={tone} onSubmit={onSubmit} noValidate={false} aria-describedby={`${id}-status`}>
      {!sent && <>
      <div className="audit-form__field audit-form__field--half" style={{ "--tilt": "-1.6deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-name`}><Icon name="name" />{f.name}</label>
        <input id={`${id}-name`} name="name" type="text" autoComplete="name" pattern=".*\S.*" required maxLength={120} />
      </div>
      <div className="audit-form__field audit-form__field--half" style={{ "--tilt": "1.2deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-email`}><Icon name="email" />{f.email}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" pattern="[^\s@]+@[^\s@]+\.[^\s@]+" title={f.emailLike} required maxLength={200} />
      </div>
      <div className="audit-form__field" style={{ "--tilt": "-0.7deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-website`}><Icon name="website" />{f.website}</label>
        <input id={`${id}-website`} name="website" type="text" inputMode="url" autoComplete="url" pattern=".*\S.*" required maxLength={300} />
      </div>
      {doubt && (
        <div className="audit-form__field" style={{ "--tilt": "0.6deg" } as React.CSSProperties}>
          <label htmlFor={`${id}-doubt`}><Icon name="doubt" />{f.doubt}</label>
          <input key={doubt} id={`${id}-doubt`} name="doubt" type="text" defaultValue={doubt} maxLength={200} />
        </div>
      )}
      {/* Honeypot: hidden from people, filled in by bots. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {TURNSTILE_KEY && (
        <Turnstile sitekey={TURNSTILE_KEY} theme={tone === "dark" ? "dark" : "light"} resetKey={tries} />
      )}
      <button type="submit" className="btn btn--solid audit-form__send" aria-busy={status === "sending"} aria-disabled={status === "sending"}>
        {status === "sending" ? auditForm.sending : auditForm.button}
      </button>
      </>}
      <p id={`${id}-status`} ref={said} tabIndex={sent ? -1 : undefined} className="audit-form__under" role="status" aria-live="polite">
        {status === "sending" && <span className="sr-only">{auditForm.sending} </span>}
        {sent && auditForm.thanks}
        {status === "error" && (email ? withEmail(auditForm.error) : auditForm.errorNoEmail)}
        {(status === "idle" || status === "sending") && (
          <>
            {auditForm.underButton} {email && withEmail(auditForm.orWrite)}
          </>
        )}
      </p>
      {example && !sent && <p className="audit-form__next"><Link href="/#sample" className="link">{example}</Link></p>}
      {sent && <p className="audit-form__next"><Link href="/about" className="link">{auditForm.thanksMore}</Link></p>}
      {stub && status === "sent" && <Todo as="p" what="dev stub: nothing was sent (no form service keys)" />}
      {!email && <Todo as="p" what="SITE_EMAIL not set" />}
      <Todo as="p" what={auditForm.privacyTodo} />
    </form>
  );
}
