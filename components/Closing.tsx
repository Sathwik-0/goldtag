// The last words of an inner page: one painting edge to edge, one line, the audit button and the next page to read.
import Link from "next/link";
import StillPicture from "./story/StillPicture";
import { topBar } from "@/content/copy";

type Props = { still: string; alt: string; title: string; under: string; more?: readonly [string, string]; tone?: "dark" | "light"; side?: "left" };

export default function Closing({ still, alt, title, under, more, tone = "dark", side }: Props) {
  return (
    <section className="ab-close" data-tone={tone} data-side={side} data-bar={tone === "dark" ? "dark" : undefined}>
      <StillPicture name={still} alt={alt} />
      <div className="ab-close__copy">
        <h2 className="h-hero">{title}</h2>
        <Link href="/contact" className={tone === "dark" ? "btn btn--solid" : "btn"}>{topBar.auditLong}</Link>
        <p className="ab-close__under">{under}</p>
        {more && <p className="ab-close__more"><Link href={more[1]} className="link">{more[0]}</Link></p>}
      </div>
    </section>
  );
}
