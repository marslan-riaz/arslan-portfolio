"use client";

import { useEffect, useRef, useState } from "react";
import home from "@/data/home.json";

type Step = (typeof home.steps)[number];

function Trace({ step }: { step: Step }) {
  return (
    <div className="trace mono">
      <div className="file">{step.file}</div>
      {step.lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
  );
}

/**
 * Pinned process: the section is 200svh tall with a sticky inner stage, and
 * the scroll position inside it picks the active step. On phones the CSS
 * unpins it and every step shows its own trace.
 */
export default function Process() {
  const section = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const count = home.steps.length;

  useEffect(() => {
    const onScroll = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - innerHeight;
      if (span <= 0) return;
      setCurrent(Math.floor(Math.min(0.999, Math.max(0, -r.top / span)) * count));
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [count]);

  return (
    <section id="process" className="chap-sec" ref={section}>
      <div className="sticky-stage">
        <div className="wrap chap">
          <div className="flex flex-col">
            <h2 className="h2 hd">How I take a product to production.</h2>
            <div className="mt-12 flex flex-col">
              {home.steps.map((s, i) => (
                <div key={s.n} className={`step${i === current ? " on" : ""}`}>
                  <button type="button" onClick={() => setCurrent(i)}>
                    <span className="mono text-[13px]">{s.n}</span>
                    <span className="hd">{s.title}</span>
                  </button>
                  <p>{s.description}</p>
                  <div className="m-only mt-4">
                    <Trace step={s} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="stage d-only">
            {home.steps.map((s, i) => (
              <div key={s.n} className={`fx${i === current ? " on" : ""}`}>
                <Trace step={s} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
