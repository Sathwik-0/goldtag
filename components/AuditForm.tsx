"use client";
// The Almost Bought Audit form (scene 18 and /contact). Posts to /api/audit.
// Turnstile loads only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; a hidden honeypot is the second check.
// When it sends, Sirius brightens and the line under the button becomes the thanks line.
// Each field is a pane of clear glass over the painting (globals.css, "glass fields"): the label
// with a small line icon sits inside the pane, the pane tilts a little, the words stay level.
import Script from "next/script";
import { useId, useState } from "react";
import { auditForm } from "@/content/copy";
import Todo from "./Todo";

type Status = "idle" | "sending" | "sent" | "error";

// small line icons for the labels (decorative; the label text names the field)
const icons = {
  name: <path d="M8 8.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2ZM3 13.6c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" />,
  email: <path d="M2.5 4.2h11v7.6h-11zM2.8 4.6 8 8.8l5.2-4.2" />,
  website: <path d="M8 13.5A5.5 5.5 0 1 0 8 2.5a5.5 5.5 0 0 0 0 11ZM2.5 8h11M8 2.5c1.6 1.6 2.2 3.4 2.2 5.5S9.6 11.9 8 13.5C6.4 11.9 5.8 10.1 5.8 8S6.4 4.1 8 2.5" />,
  worry: <path d="M2.8 3.2h10.4v7H7.4L4.6 12.6v-2.4H2.8z" />,
} as const;
const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg className="audit-form__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">{icons[name]}</svg>
);

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function AuditForm({ email, tone = "dark" }: { email?: string; tone?: "light" | "dark" }) {
  const [status, setStatus] = useState<Status>("idle");
  const [stub, setStub] = useState(false);
  const id = useId();
  const f = auditForm.fields;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/audit", { method: "POST", body: new FormData(e.currentTarget) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; stub?: boolean };
      if (!res.ok || !data.ok) throw new Error("send failed");
      setStub(Boolean(data.stub));
      setStatus("sent");
      document.getElementById("sirius")?.closest("svg")?.classList.add("is-bright");
    } catch {
      setStatus("error");
    }
  }

  const mail = email ? <a className="link" href={`mailto:${email}`}>{email}</a> : null;
  const withEmail = (line: string) => {
    const [before, after] = line.split("{email}");
    return <>{before}{mail}{after}</>;
  };

  return (
    <form className="audit-form" data-tone={tone} onSubmit={onSubmit} noValidate={false} aria-describedby={`${id}-status`}>
      <div className="audit-form__field audit-form__field--half" style={{ "--tilt": "-1.6deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-name`}><Icon name="name" />{f.name}</label>
        <input id={`${id}-name`} name="name" type="text" autoComplete="name" required maxLength={120} />
      </div>
      <div className="audit-form__field audit-form__field--half" style={{ "--tilt": "1.2deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-email`}><Icon name="email" />{f.email}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200} />
      </div>
      <div className="audit-form__field" style={{ "--tilt": "-0.7deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-website`}><Icon name="website" />{f.website}</label>
        <input id={`${id}-website`} name="website" type="text" inputMode="url" autoComplete="url" required maxLength={300} />
      </div>
      <div className="audit-form__field audit-form__field--area" style={{ "--tilt": "0.9deg" } as React.CSSProperties}>
        <label htmlFor={`${id}-worry`}>
          <Icon name="worry" />
          {f.worry} <span className="muted-on">{f.optional}</span>
        </label>
        <textarea id={`${id}-worry`} name="worry" rows={3} maxLength={4000} />
      </div>
      {/* Honeypot: hidden from people, filled in by bots. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {TURNSTILE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_KEY} data-theme={tone === "dark" ? "dark" : "light"} />
        </>
      )}
      <button type="submit" className="btn btn--solid audit-form__send" aria-busy={status === "sending"} disabled={status === "sending"}>
        {auditForm.button}
      </button>
      <p id={`${id}-status`} className="audit-form__under" role="status" aria-live="polite">
        {status === "sent" && auditForm.thanks}
        {status === "error" && (email ? withEmail(auditForm.error) : auditForm.errorNoEmail)}
        {(status === "idle" || status === "sending") && (
          <>
            {auditForm.underButton} {email && withEmail(auditForm.orWrite)}
          </>
        )}
      </p>
      {stub && status === "sent" && <Todo as="p" what="dev stub: nothing was sent (no form service keys)" />}
      {!email && <Todo as="p" what="SITE_EMAIL not set" />}
      <Todo as="p" what={auditForm.privacyTodo} />
    </form>
  );
}
