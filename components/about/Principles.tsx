"use client";
// The three principles. Laptop: one framed plate stays put on the left and its painting changes with the principle
// under the middle of the screen. Phone and tablet: each principle carries its own painting, nothing is pinned.
import { useEffect, useRef, useState } from "react";
import StillPicture from "@/components/story/StillPicture";
import { pages } from "@/content/copy";

const p = pages.about;

export default function Principles() {
  const list = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (!list.current || !("IntersectionObserver" in window)) return;
    const items = [...list.current.children];
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setOn(items.indexOf(e.target));
    }, { rootMargin: "-50% 0px -50% 0px" });
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <section className="ab-way" aria-labelledby="ab-way">
      <div className="ab-way__plate" aria-hidden="true">
        {p.principles.map((x, i) => (
          <div key={x.still} className="ab-way__pic" data-on={i <= on ? "" : undefined} style={{ "--at": x.at } as React.CSSProperties}>
            <StillPicture name={x.still} alt="" sizes="(max-width: 899px) 1px, 90vw" />
          </div>
        ))}
      </div>
      <div className="ab-way__text">
        <h2 id="ab-way" className="label chip">{p.approachTitle}</h2>
        <ol ref={list} className="ab-way__list">
          {p.principles.map((x, i) => (
            <li key={x.title} data-on={i === on ? "" : undefined}>
              <div className="ab-way__inline"><StillPicture name={x.still} alt={x.alt} /></div>
              <h3 className="h-section">{x.title}</h3>
              <p className="body-copy">{x.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
