"use client";
// The Almost Bought Audit form (scene 18 and /contact). Posts to /api/audit.
// Turnstile loads only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; a hidden honeypot is the second check.
// When it sends, Sirius brightens and the line under the button becomes the thanks line.
import Script from "next/script";
import { useId, useState } from "react";
import { auditForm } from "@/content/copy";
import Todo from "./Todo";

type Status = "idle" | "sending" | "sent" | "error";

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
      <div className="audit-form__field">
        <label htmlFor={`${id}-name`}>{f.name}</label>
        <input id={`${id}-name`} name="name" type="text" autoComplete="name" required maxLength={120} />
      </div>
      <div className="audit-form__field">
        <label htmlFor={`${id}-email`}>{f.email}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200} />
      </div>
      <div className="audit-form__field">
        <label htmlFor={`${id}-website`}>{f.website}</label>
        <input id={`${id}-website`} name="website" type="text" inputMode="url" autoComplete="url" required maxLength={300} />
      </div>
      <div className="audit-form__field">
        <label htmlFor={`${id}-worry`}>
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
