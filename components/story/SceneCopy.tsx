// The words of each home scene, as real HTML. Placement and motion come from the story CSS and engine.
import Link from "next/link";
import { hero, method, work, terms, fit, auditForm, type Block } from "@/content/copy";
import type { CopyId } from "@/lib/story/scenes";
import AuditForm from "../AuditForm";
import { FooterPanel } from "../Footer";
import Questions from "./Questions";

function TextBlock({ b }: { b: Block }) {
  return (
    <div className="block block--grid">
      {b.label && <p className="label chip block__label">{b.label}</p>}
      <h2 className="h-section">{b.headline}</h2>
      <hr className="hair" />
      <p className="body-copy block__body">{b.body}</p>
    </div>
  );
}

export function HeroCopy() {
  return (
    <div className="hero">
      <div className="hero__top">
        <h1 className="h-hero hero__h1">{hero.headline}</h1>
      </div>
      <div className="hero__rest">
        <p className="body-copy hero__sub">{hero.subline}</p>
        <a href="#audit" className="btn hero__btn">{hero.button}</a>
        <hr className="hair hero__hair" />
        <p className="hero__under">{hero.underButton}</p>
      </div>
      <p className="label hero__scroll" aria-hidden="true">{hero.scroll}</p>
    </div>
  );
}

function Terms() {
  return (
    <div className="block terms">
      <h2 className="h-section">{terms.headline}</h2>
      <p className="body-copy block__body">{terms.body}</p>
      <ol className="terms__steps">
        {terms.steps.items.map((s, i) => (
          <li key={i}>
            <span className="label terms__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <p className="body-copy">{terms.pricing}</p>
      <ol className="terms__path label">
        {terms.path.map((p) => <li key={p}>{p}</li>)}
      </ol>
      <hr className="rule" />
      <p className="label">{terms.disclosureLabel}</p>
      <p className="body-copy">{terms.meta}</p>
      <p className="body-copy">{terms.honesty}</p>
    </div>
  );
}

function Fit() {
  return (
    <div className="block fit">
      <hr className="hair" />
      <h2 className="h-small">{fit.whoTitle}</h2>
      <p className="body-copy">{fit.who}</p>
      <hr className="hair" />
      <h2 className="h-small">{fit.notFitTitle}</h2>
      <p className="body-copy">{fit.notFit}</p>
      <p className="body-copy fit__me">
        {fit.me} <Link className="link" href="/about">{fit.moreAboutMe}</Link>
      </p>
    </div>
  );
}

function Audit({ email }: { email?: string }) {
  return (
    <div className="block audit">
      <h2 className="h-section">{auditForm.headline}</h2>
      <p className="body-copy block__body">{auditForm.body}</p>
      <AuditForm email={email} />
    </div>
  );
}

export default function SceneCopy({ id, email }: { id: CopyId; email?: string }) {
  switch (id) {
    case "hero": return <HeroCopy />;
    case "s04": case "s05": case "s06": return <TextBlock b={method[id]} />;
    case "s08": case "s09": case "s10": return <TextBlock b={work[id]} />;
    case "terms": return <Terms />;
    case "fit": return <Fit />;
    case "questions": return <Questions />;
    case "form": return <Audit email={email} />;
    case "footer": return <FooterPanel className="footer-panel--story" framed />;
  }
}
