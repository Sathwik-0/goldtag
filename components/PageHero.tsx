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
  place?: "top" | "left" | "right"; // the calm part of the painting the words sit on
};

export default function PageHero({ still, alt, label, title, purpose, tone = "light", section, place = "left" }: Props) {
  return (
    <header className="page-hero" data-tone={tone} data-place={place}>
      <HairlineLayer variant="page" label={section ?? label ?? title} tone={tone} />
      <StillPicture name={still} alt={alt} priority />
      <div className="page-hero__copy">
        <div className="page-hero__panel">
          {label && <p className="label chip mb-4">{label}</p>}
          <h1 className={`h-hero page-hero__title${title.length > 28 ? " page-hero__title--long" : ""}`}>{title}</h1>
          <hr className="hair page-hero__hair" />
          {purpose ? <p className="body-copy mt-4 page-hero__purpose">{purpose}</p> : purpose === undefined && <Todo what="purpose line" />}
        </div>
      </div>
    </header>
  );
}
