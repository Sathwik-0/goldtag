"use client";
// The one second test: each ad for a second, then the dark, then "what did it say?". The visitor feels the difference
// before reading about it. Opt in, can be run again, and both ads stand side by side on the page all along.
import { useEffect, useRef, useState } from "react";
import { workPage } from "@/content/work";
import { src } from "./Art";

const t = workPage.compare.second;
type Step = "ready" | "weak" | "weakAsk" | "strong" | "strongAsk";
export default function Second() {
  const box = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>("ready");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (step !== "weak" && step !== "strong") return;
    const id = setTimeout(() => setStep(step === "weak" ? "weakAsk" : "strongAsk"), 1000);
    return () => clearTimeout(id);
  }, [step]);
  const open = () => {
    setStep("ready");
    box.current?.showModal();
    Promise.all(["weak", "strong"].map((id) => { const i = new Image(); i.src = src(id); return i.decode().catch(() => {}); })).then(() => setLoaded(true));
  };
  const showing = step === "weak" || step === "strong";
  return (
    <>
      <button type="button" className="btn wk-second__open" onClick={open}>{t.open}</button>
      <dialog ref={box} className="wk-second" aria-label={t.open} onClose={() => setStep("ready")}>
        {showing ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src(step)} alt={workPage.compare[step].alt} width={1400} height={1750} />
        ) : (
          <div key={step}>
            <p className="h-hero" role="status">{step === "ready" ? t.ready : step === "weakAsk" ? t.after : t.last}</p>
            {step === "ready" && <p className="body-copy">{t.why}</p>}
            {step === "strongAsk" && <p className="body-copy">{t.point}</p>}
            <p className="wk-second__do">
              {step === "ready" && <button type="button" className="btn btn--solid" autoFocus disabled={!loaded} onClick={() => setStep("weak")}>{t.first}</button>}
              {step === "weakAsk" && <button type="button" className="btn btn--solid" autoFocus onClick={() => setStep("strong")}>{t.next}</button>}
              {step === "strongAsk" && <button type="button" className="btn btn--solid" autoFocus onClick={() => box.current?.close()}>{t.both}</button>}
              {step === "strongAsk" && <button type="button" className="wk-second__quiet label" onClick={() => setStep("ready")}>{t.again}</button>}
            </p>
          </div>
        )}
        <button type="button" className="wk-second__close label" onClick={() => box.current?.close()}>{workPage.lens.close}</button>
      </dialog>
    </>
  );
}
