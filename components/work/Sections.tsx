// The five projects of the work page, each in a world of its own. Used whole on /work and one at a time on /work/<project>.
import Link from "next/link";
import { topBar } from "@/content/copy";
import { projects, workPage as w, type Project, type ProjectId } from "@/content/work";
import { asset } from "@/lib/story/asset";
import { Art, PieceLink, Tag } from "./Art";
import Doubts from "./Doubts";
import Loop from "./Loop";
import Paste from "./Paste";
import Ring from "./Ring";
import Snow from "./Snow";
import Walk from "./Walk";

function Oddbone({ x }: { x: Project }) {
  return (
    <div id={x.id} className="wk-odd">
      <section className="wk-intro" aria-labelledby="h-oddbone">
        <Tag n={x.n} />
        <div>
          <h2 id="h-oddbone" className="h-hero">{x.name}</h2>
          <p className="wk-say">{x.doubt}</p>
        </div>
        <div>
          <p className="body-copy">{x.intro}</p>
          <p className="label wk-note">{x.note}</p>
        </div>
      </section>
      <section className="wk-vs" aria-labelledby="h-vs">
        <header>
          <p className="wk-say">{w.compare.q}</p>
          <h3 id="h-vs" className="h-section">{w.compare.title}</h3>
        </header>
        {[["weak", w.compare.weak], ["strong", w.compare.strong] as const].map(([id, s]) => {
          const side = s as typeof w.compare.weak;
          return (
            <div key={id as string} className="wk-vs__side" data-side={id as string}>
              <h4 className="label">{side.name}</h4>
              <Art id={id as string} ratio="4 / 5" alt={side.alt} sizes="(max-width: 899px) 100vw, 40vw" />
              <ol>{side.notes.map(([a, b]) => <li key={a}><strong>{a}</strong> {b}</li>)}</ol>
            </div>
          );
        })}
      </section>
      <Doubts pieces={x.pieces} />
      <section className="wk-moving" data-bar="dark" aria-labelledby="h-moving">
        <header>
          <h3 id="h-moving" className="h-section">{w.moving.title}</h3>
          <p className="body-copy">{w.moving.line}</p>
        </header>
        <ul>
          {x.pieces.filter((p) => p.video).map((p) => <li key={p.id}><h4>{p.q}</h4><Loop id={p.video!} name={p.title} ratio={p.ratio} /></li>)}
        </ul>
      </section>
      <section className="wk-land" aria-labelledby="h-land">
        <div>
          <h3 id="h-land" className="h-section">{w.landing.title}</h3>
          <p className="body-copy">{w.landing.body}</p>
          <Link href="/oddbone" className="btn">{w.landing.button}</Link>
        </div>
        <Link href="/oddbone" className="wk-land__pic" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/work/landing.webp")} alt="" width={1440} height={900} loading="lazy" decoding="async" />
        </Link>
      </section>
    </div>
  );
}

function Niches({ x }: { x: Project }) {
  return (
    <section id={x.id} className="wk-paste" data-bar="dark" aria-labelledby={`h-${x.id}`}>
      <header>
        <Tag n={x.n} />
        <div><h2 id={`h-${x.id}`} className="h-hero">{x.name}</h2><p className="wk-say">{x.doubt}</p></div>
        <div><p className="body-copy">{x.intro}</p><p className="label wk-note">{x.note}</p></div>
      </header>
      <Paste>
        {x.pieces.map((p, i) => (
          <li key={p.id} style={{ background: p.bg, color: p.ink, "--i": i % 4 } as React.CSSProperties}>
            <h3>{p.q}</h3>
            <PieceLink piece={p} sizes="(orientation: portrait) 50vw, 25vw" />
          </li>
        ))}
      </Paste>
    </section>
  );
}

function Starbucks({ x }: { x: Project }) {
  return (
    <section id={x.id} className="wk-winter" data-bar="dark" aria-labelledby={`h-${x.id}`}>
      <Snow />
      <div className="wk-winter__feed">
        <div className="wk-winter__words">
          <Tag n={x.n} />
          <h2 id={`h-${x.id}`} className="h-hero">{x.doubt}</h2>
          <p className="label">{x.name}</p>
          <p className="body-copy">{x.intro}</p>
          <p className="label wk-note">{x.note}</p>
        </div>
        <ul>{x.pieces.map((p) => <li key={p.id}><PieceLink piece={p} sizes="(max-width: 899px) 33vw, 20vw" /></li>)}</ul>
      </div>
      <div className="wk-winter__shake">
        <Loop id="shake" name={w.shake.line} ratio="3 / 4" />
        <div>
          <h3 className="h-hero">{w.shake.title}</h3>
          <p className="body-copy">{w.shake.line}</p>
        </div>
      </div>
    </section>
  );
}

export function ProjectSection({ id }: { id: ProjectId }) {
  const x = projects.find((p) => p.id === id)!;
  switch (id) {
    case "oddbone": return <Oddbone x={x} />;
    case "pet-posters": return <Walk project={x} />;
    case "other-niches": return <Niches x={x} />;
    case "diet-coke": return <Ring project={x} />;
    case "starbucks": return <Starbucks x={x} />;
  }
}

/** The last frame on the wall is empty: it is for the visitor. */
export function Blank({ next }: { next?: Project }) {
  return (
    <section className="wk-blank" data-bar="dark" aria-labelledby="h-blank">
      <div className="wk-blank__print">
        <p className="label">{w.blank.line}</p>
        <h2 id="h-blank" className="h-hero">{w.blank.title}</h2>
        <Link href="/contact" className="btn">{topBar.auditLong}</Link>
        <p>{w.blank.under}</p>
      </div>
      {next && (
        <p className="wk-blank__more">
          <Link className="link" href="/work">{w.one.all}</Link>
          <Link className="link" href={`/work/${next.id}`}>{w.one.next}: {next.name}</Link>
        </p>
      )}
    </section>
  );
}
