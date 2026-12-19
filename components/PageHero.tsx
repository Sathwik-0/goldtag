// Opening of every inner page: one still from the home story, the heading, a one line purpose under it.
import StillPicture from "./story/StillPicture";
import Todo from "./Todo";
import HairlineLayer from "./HairlineLayer";

type Props = {
  still: string;
  alt: string;
  label?: string;
  title: string;
  purpose?: string | null; // undefined = not written yet ([TODO] in development); null = page has none
  tone?: "light" | "dark";
  section?: string; // the hairline layer's section label; defaults to the label, then the title
};

export default function PageHero({ still, alt, label, title, purpose, tone = "light", section }: Props) {
  return (
    <header className="page-hero" data-tone={tone}>
      <HairlineLayer variant="page" label={section ?? label ?? title} tone={tone} />
      <StillPicture name={still} alt={alt} priority />
      <div className="page-hero__copy">
        <div className="page-hero__panel">
          {label && <p className="label mb-3">{label}</p>}
          <h1 className="h-hero page-hero__title">{title}</h1>
          {purpose ? <p className="body-copy mt-4 page-hero__purpose">{purpose}</p> : purpose === undefined && <Todo what="purpose line" />}
        </div>
      </div>
    </header>
  );
}
