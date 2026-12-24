"use client";
// A small rail to jump between the five projects. It comes up when you scroll back up (people do that when they look
// for something) and leaves when you scroll on, so it never sits over the work.
import { useEffect, useState } from "react";
import { projects, workPage } from "@/content/work";

export default function Jump() {
  const [up, setUp] = useState(false);
  const [on, setOn] = useState("");
  useEffect(() => {
    let last = window.scrollY, far = 0;
    const move = () => {
      const y = window.scrollY, d = y - last, H = window.innerHeight;
      last = y;
      far = Math.sign(d) === Math.sign(far) ? far + d : d;
      const at = projects.filter((x) => (document.getElementById(x.id)?.getBoundingClientRect().top ?? 1e9) <= H * 0.5).pop();
      const end = document.querySelector(".wk-blank")?.getBoundingClientRect().top ?? 1e9;
      setOn(at?.id ?? "");
      if (!at || end < H * 0.6 || far > 8) setUp(false);
      else if (far < -90) setUp(true);
    };
    window.addEventListener("scroll", move, { passive: true });
    return () => window.removeEventListener("scroll", move);
  }, []);
  return (
    <nav className="wk-jump label" data-up={up ? "" : undefined} aria-label={workPage.index}>
      {projects.map((x) => <a key={x.id} href={`#${x.id}`} aria-current={x.id === on ? "true" : undefined}><span aria-hidden="true">{x.n}</span><em><span>{x.name}</span></em></a>)}
    </nav>
  );
}
