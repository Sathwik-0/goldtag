// The words of each home scene, as real HTML. Placement and motion come from the story CSS and engine.
import Link from "next/link";
import { hero, method, terms, fit, auditForm, selectedWork, type Block } from "@/content/copy";
import type { CopyId } from "@/lib/story/scenes";
import { allPieces, workPage } from "@/content/work";
import { sampleAudit } from "@/content/sample-audit";
import { Art } from "../work/Art";
import AuditForm from "../AuditForm";
import { StoryFooter } from "../Footer";
import Questions from "./Questions";
import SampleAudit from "./SampleAudit";
import ChapterAudit from "./ChapterAudit";

function TextBlock({ b, end }: { b: Block; end?: boolean }) {
  return (
    <div className="block block--grid">
      {b.label && <p className="label chip block__label">{b.label}</p>}
      <h2 className="h-section">{b.headline}</h2>
      <hr className="hair" />
      <p className="body-copy block__body">{b.body}</p>
      {end && <ChapterAudit />}
    </div>
  );
}

export function HeroCopy() {
  return (
    <div className="hero">
      <div className="hero__top">
        <h1 className="h-hero hero__h1">{hero.headline}</h1>
        {/* subline and button stay with the headline, so a phone's first screen shows all three over the sky */}
        <div className="hero__act">
          <p className="body-copy hero__sub">{hero.subline}</p>
          <a href="#audit" className="btn hero__btn">{hero.button}</a>
          <p className="body-copy hero__free">{hero.free}</p>
        </div>
      </div>
      <div className="hero__rest">
        <hr className="hair hero__hair" />
        <p className="hero__under">{hero.underButton}</p>
      </div>
      <p className="label hero__scroll" aria-hidden="true">{hero.scroll}</p>
      {/* the painting moves by itself for as long as it is on screen, so there is a way to hold it (WCAG 2.2.2); shown by Story.tsx once it plays */}
      <button type="button" className="label hero__hold" data-hold="" hidden><span>{hero.hold}</span><span className="sr-only"> {hero.holdWhat}</span></button>
    </div>
  );
}

// Scene 12: three pieces of work on the parchment, each under the doubt it answers. Each opens large on /work.
function Shown() {
  return (
    <div className="shown">
      <h2 className="h-section">{selectedWork.headline}</h2>
      <ul className="shown__row">
        {workPage.home.map((id) => allPieces.find((x) => x.id === id)!).map((x) => (
          <li key={x.id} style={{ "--ratio": x.ratio } as React.CSSProperties}>
            <Link href={`/work#${x.id}`}>
              <span className="shown__q">{x.q}</span>
              <Art id={x.id} ratio={x.ratio} sizes="(max-width: 899px) 60vw, 28vw" alt={`${x.brand}, ${x.title}`} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="shown__end"><Link href="/work" className="btn">{selectedWork.seeAll}</Link><span className="label">{selectedWork.cardLine}</span></p>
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
      <p className="body-copy terms__more"><Link className="link" href="/services">{terms.more}</Link></p>
      <hr className="rule" />
      <p className="label">{terms.disclosureLabel}</p>
      <p className="body-copy">{terms.meta}</p>
      <p className="body-copy">{terms.honesty}</p>
      <hr className="rule" />
      <h3 className="h-small">{terms.landing.title}</h3>
      <p className="body-copy">{terms.landing.body}</p>
      <p className="body-copy terms__more"><Link className="link" href="/services#landing-page">{terms.landing.more}</Link></p>
    </div>
  );
}

function Fit({ end }: { end?: boolean }) {
  return (
    <div className="block fit">
      <hr className="hair" />
      <h2 className="h-small">{fit.whoTitle}</h2>
      <p className="body-copy">{fit.who}</p>
      <hr className="hair" />
      <h2 className="h-small">{fit.notFitTitle}</h2>
      <p className="body-copy">{fit.notFit}</p>
      <p className="body-copy fit__me">
        {fit.me} {fit.how} <Link className="link" href="/about">{fit.moreAboutMe}</Link>
      </p>
      {end && <ChapterAudit />}
    </div>
  );
}

function Audit({ email }: { email?: string }) {
  return (
    <div className="block audit">
      <h2 className="h-section">{auditForm.headline}</h2>
      <p className="audit__lead">{auditForm.lead}</p>
      <p className="body-copy block__body">{auditForm.body}</p>
      <AuditForm email={email} />
    </div>
  );
}

export default function SceneCopy({ id, email, end }: { id: CopyId; email?: string; end?: boolean }) {
  switch (id) {
    case "hero": return <HeroCopy />;
    case "s04": case "s05": case "s06": return <TextBlock b={method[id]} end={end} />;
    case "s12": return <Shown />;
    case "sample": return sampleAudit && <SampleAudit a={sampleAudit} />;
    case "terms": return <Terms />;
    case "fit": return <Fit end={end} />;
    case "questions": return <Questions end={end} />;
    case "form": return <Audit email={email} />;
    case "footer": return <StoryFooter />;
  }
}
