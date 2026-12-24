import type { Metadata } from "next";
import AuditForm from "@/components/AuditForm";
import EmailLink from "@/components/EmailLink";
import Footer from "@/components/Footer";
import HairlineLayer from "@/components/HairlineLayer";
import CanisMajor from "@/components/story/CanisMajor";
import StillPicture from "@/components/story/StillPicture";
import { auditForm, pages } from "@/content/copy";
import { sampleAudit } from "@/content/sample-audit";
import { profiles } from "@/content/nav";
import { siteEmail } from "@/lib/env";

// Contact, rebuilt 2026-12-23: the form is in the first screen, beside the Herald and his star (Sirius brightens
// when it sends), then what happens next. GitHub stays on About only.
const p = pages.contact;

export const metadata: Metadata = {
  title: "Contact",
  description: auditForm.search,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  const email = siteEmail();
  return (
    <>
      <main className="ct" id="main" tabIndex={-1}>
        <header className="page-hero ct-hero" data-tone="dark">
          <HairlineLayer variant="page" label="Contact" tone="dark" />
          <div className="ct-hero__art">
            <StillPicture name="s18" alt="A bearded man in a white robe and laurel wreath stands on marble steps at night, pointing up at the stars." priority />
            <CanisMajor />
          </div>
          <div className="ct-hero__copy" id="form">
            <div>
              <h1 className="h-hero">{auditForm.headline}</h1>
              <p className="body-copy">{auditForm.body}</p>
            </div>
            <AuditForm email={email} example={sampleAudit?.contactLink} />
          </div>
        </header>

        <section className="ct-next" aria-labelledby="ct-next">
          <h2 id="ct-next" className="label">{p.next.title}</h2>
          <ol>
            {p.next.items.map(([t, b]) => (
              <li key={t}>
                <h3 className="h-section">{t}</h3>
                <p className="body-copy">{b}</p>
              </li>
            ))}
          </ol>
          <div className="ct-next__else">
            <p className="label">{p.elsewhere}</p>
            <ul className="tags">
              {profiles.filter((l) => l.label !== "GitHub").map((l) => <li key={l.href}><a href={l.href} rel="me" className="label">{l.label}</a></li>)}
              <EmailLink />
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
