// The sample audit: three doubts in buyers' own words on paper slips, a gold thread from the one that is answered,
// and the ad that answers it. The words and the picture come from content/sample-audit.ts.
import { asset } from "@/lib/story/asset";
import type { SampleAudit as Data } from "@/content/sample-audit";
import { auditOrPilot } from "@/content/offer";
import ChapterAudit from "./ChapterAudit";

const away = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function SampleAudit({ a }: { a: Data }) {
  return (
    <div className="sa">
      <div className="sa__head">
        <p className="label chip">{a.label}</p>
        <h2 className="h-section">{a.title}</h2>
        <p className="body-copy">{a.intro}</p>
        <p className="sa__note label">{a.note}</p>
      </div>
      <ol className="sa__doubts">
        {a.doubts.map((d, i) => (
          <li key={d.href} data-answered={i === 0 ? "" : undefined}>
            <h3>{d.q}</h3>
            <blockquote cite={d.href}><p>“{d.quote}”</p></blockquote>
            <a className="link" href={d.href} {...away}>{d.source}<span className="sr-only"> (opens the review in a new tab)</span></a>
            {i === 0 && <svg className="sa__seal" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="M7 12.4l3.4 3.4L17.2 8.6" /></svg>}
          </li>
        ))}
      </ol>
      <p className="sa__read">{a.fair} <span>{a.read}</span></p>
      <figure className="sa__ad">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(a.ad.small)} srcSet={`${asset(a.ad.small)} 720w, ${asset(a.ad.src)} ${a.ad.w}w`} sizes="(max-width: 899px) 88vw, 40vw" width={a.ad.w} height={a.ad.h} alt={a.ad.alt} loading="lazy" decoding="async" />
        <figcaption><span className="label">{a.ad.concept}</span> {auditOrPilot}</figcaption>
      </figure>
      <div className="sa__pick">
        <h3>{a.pick.title}</h3>
        <p className="body-copy">{a.pick.body} <a className="link" href={a.pick.link[1]} {...away}>{a.pick.link[0]}<span className="sr-only"> (opens in a new tab)</span></a></p>
        <ChapterAudit />
      </div>
    </div>
  );
}
