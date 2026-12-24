// Home: the painted story. Every scene is real HTML (stills, alt text, every line), so it reads with no
// JavaScript, with reduced motion and for search engines. The client engine (Story) only adds the scroll film.
import type { Metadata } from "next";
import { site } from "@/content/copy";
import Story from "@/components/story/Story";
import StillPicture from "@/components/story/StillPicture";
import SceneCopy from "@/components/story/SceneCopy";
import CanisMajor from "@/components/story/CanisMajor";
import { scenes } from "@/lib/story/scenes";
import { asset } from "@/lib/story/asset";
import { siteEmail } from "@/lib/env";

// Phone scroll lengths are shorter: about 14 to 20 screens in all (HANDOFF.md, Phone).
// Scene 2 plays its frames on phones too, so it keeps room to scrub.
// scenes with no words, just their film
const FILM_ONLY: Record<string, number> = { s02: 2.9, s03: 2.8, s07: 1.3, s11: 2.6, s15: 2.2, s17: 3.6, s19: 2.3 };
const phoneScreens = (screens: number, hasCopy: boolean, id: string) =>
  FILM_ONLY[id] ?? (hasCopy ? Math.max(1.5, screens * 0.9) : 0.6);

export const metadata: Metadata = { title: { absolute: site.homeTitle }, alternates: { canonical: "/" } };

export default function Home() {
  const email = siteEmail();
  return (
    <Story>
      {scenes.map((s, i) => {
        const duplicate = i > 0 && scenes[i - 1].stills.at(-1) === s.stills[0] && !s.copy;
        return (
          <section
            key={s.id}
            id={s.copy === "form" ? "audit" : s.id}
            className="scene"
            data-scene={s.id}
            data-tone={s.tone}
            data-ground={s.ground}
            data-side={s.copySide}
            data-flow={s.copyFlow ? "" : undefined}
            data-label={s.label ?? ""}
            data-chapter={s.chapter}
            data-dup={duplicate ? "" : undefined}
            style={{ "--screens": s.screens, "--screens-m": phoneScreens(s.screens, Boolean(s.copy), s.id) } as React.CSSProperties}
          >
            <figure className="fig" data-near={i < 2 ? "" : undefined}>
              {s.stills.map((name, k) => (
                <StillPicture
                  key={name}
                  name={name}
                  alt={k === s.stills.length - 1 && !duplicate ? s.alt : ""}
                  priority={i === 0}
                  {...(s.id === "s20" ? { sizes: "(max-width: 599px) and (orientation: portrait) 100vw, 189vw", wideOnLandscape: true, cropTo: 599 as const } : {})}
                  {...(s.id === "s01" ? { wideOnLandscape: true } : {})}
                />
              ))}
              {s.id === "s01" && (
                <video className="hero-loop" muted playsInline loop preload="none" aria-hidden="true" data-src={asset("/hero/loop.mp4")} />
              )}
              {s.id === "s20" && (
                <video className="foot-loop" muted playsInline loop preload="none" aria-hidden="true" data-src={asset("/hero/footer-loop.mp4")} />
              )}
              {s.id === "s18" && <CanisMajor />}
            </figure>
            {s.copy && (
              <div className={`copy copy--${s.copy}`}>
                <div className="copy__inner">
                  <SceneCopy id={s.copy} email={email} end={s.chapterEnd} caption={s.caption} />
                </div>
              </div>
            )}
          </section>
        );
      })}
    </Story>
  );
}
