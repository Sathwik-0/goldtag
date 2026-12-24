// The five projects of the work page, each in a world of its own. Used whole on /work and one at a time on /work/<project>.
import Link from "next/link";
import { projects, workPage as w, type Project, type ProjectId } from "@/content/work";
import { openings } from "@/content/oddbone";
import { Art, PieceLink, Tag } from "./Art";
import Doubts from "./Doubts";
import Land from "./Land";
import Loop from "./Loop";
import Paste from "./Paste";
import Ring from "./Ring";
import Second from "./Second";
import Snow from "./Snow";
import Walk from "./Walk";
import Yours from "./Yours";

/** The colour each world opens on, so the one before it can melt into it. */
export const ground: Record<ProjectId | "blank", string> = {
  oddbone: "#f4efe3", "pet-posters": "#9f927d", "other-niches": "#14110d", "diet-coke": "#dedfe1", starbucks: "#0b3a28", blank: "#171410",
};
/** Where two grounds meet: one melts into the other instead of stopping at a line. */
export function Melt({ from, to, className = "" }: { from?: string; to: string; className?: string }) {
  return <div className={`wk-melt ${className}`} aria-hidden="true" style={{ "--from": from, "--to": to } as React.CSSProperties} />;
}

function Oddbone({ x, to }: { x: Project; to: string }) {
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
          <p className="wk-say"><mark>{w.compare.q}</mark></p>
          <h3 id="h-vs" className="h-section">{w.compare.title.split(/(?<=\.) /).map((l) => <span key={l}>{l} </span>)}</h3>
          <Second />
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
      <Melt className="wk-melt--in" from={ground.oddbone} to={openings.found.bg} />
      <Doubts pieces={x.pieces} />
      <Melt className="wk-melt--out" to={ground["other-niches"]} />
      <section className="wk-moving" data-bar="dark" aria-labelledby="h-moving">
        <header>
          <h3 id="h-moving" className="h-section">{w.moving.title}</h3>
          <p className="body-copy">{w.moving.line}</p>
        </header>
        <ul>
          {x.pieces.filter((p) => p.video).map((p) => <li key={p.id}><h4>{p.q}</h4><Loop id={p.video!} name={p.title} ratio={p.ratio} /></li>)}
        </ul>
      </section>
      <Land pieces={x.pieces} to={to} />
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

function Starbucks({ x, to }: { x: Project; to: string }) {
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
      <Melt className="wk-melt--over" to={to} />
    </section>
  );
}

export function ProjectSection({ id, next }: { id: ProjectId; next: ProjectId | "blank" }) {
  const x = projects.find((p) => p.id === id)!, to = ground[next];
  switch (id) {
    case "oddbone": return <Oddbone x={x} to={to} />;
    case "pet-posters": return <><Walk project={x} /><Melt className="wk-melt--floor" from="#4a3522" to={to} /></>;
    case "other-niches": return <><Niches x={x} /><Melt from={ground["other-niches"]} to={to} /></>;
    case "diet-coke": return <><Ring project={x} /><Melt from="#ececee" to={to} /></>;
    case "starbucks": return <Starbucks x={x} to={to} />;
  }
}

/** The last frame on the wall is empty: it is for the visitor. */
export function Blank({ next }: { next?: Project }) {
  return (
    <section className="wk-blank" data-bar="dark" aria-label={w.blank.line} data-more={next ? "" : undefined}>
      <Melt className="wk-melt--dawn" to="#7697b2" />
      <Yours />
      {next && (
        <p className="wk-blank__more">
          <Link className="link" href="/work">{w.one.all}</Link>
          <Link className="link" href={`/work/${next.id}`}>{w.one.next}: {next.name}</Link>
        </p>
      )}
    </section>
  );
}
