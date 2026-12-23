// The last words of an inner page: one painting edge to edge, one line, the audit button.
import Link from "next/link";
import StillPicture from "./story/StillPicture";
import { topBar } from "@/content/copy";

type Props = { still: string; alt: string; title: string; under: string; tone?: "dark" | "light" };

export default function Closing({ still, alt, title, under, tone = "dark" }: Props) {
  return (
    <section className="ab-close" data-tone={tone} data-bar={tone === "dark" ? "dark" : undefined}>
      <StillPicture name={still} alt={alt} />
      <div className="ab-close__copy">
        <h2 className="h-hero">{title}</h2>
        <Link href="/contact" className={tone === "dark" ? "btn btn--solid" : "btn"}>{topBar.audit}</Link>
        <p className="ab-close__under">{under}</p>
      </div>
    </section>
  );
}
