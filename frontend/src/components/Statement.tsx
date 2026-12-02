"use client";

import { useEffect, useRef } from "react";
import home from "@/data/home.json";
import { withYears, yearsOfExperience } from "@/lib/experience";

/**
 * Liquid headline: moving the mouse over it feeds "energy" into an SVG
 * turbulence displacement that decays back to still text. Skipped for
 * reduced motion and touch screens.
 */
function useLiquid() {
  const headline = useRef<HTMLHeadingElement>(null);
  const turbulence = useRef<SVGFETurbulenceElement>(null);
  const displacement = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const el = headline.current;
    const turb = turbulence.current;
    const disp = displacement.current;
    if (!el || !turb || !disp) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return;

    let energy = 0;
    let raf = 0;
    let last: [number, number] | null = null;
    let on = false;

    const tick = () => {
      raf = 0;
      energy *= 0.93;
      const scale = Math.min(44, energy);
      disp.setAttribute("scale", scale.toFixed(1));
      turb.setAttribute("baseFrequency", "0.006 " + (0.013 + Math.sin(performance.now() / 700) * 0.003).toFixed(4));
      if (scale < 0.6) {
        energy = 0;
        if (on) {
          el.style.filter = "";
          on = false;
        }
        return;
      }
      if (!on) {
        el.style.filter = "url(#lt)";
        on = true;
      }
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: MouseEvent) => {
      const v = last ? Math.hypot(e.clientX - last[0], e.clientY - last[1]) : 0;
      last = [e.clientX, e.clientY];
      energy = Math.min(44, energy + Math.min(9, v * 0.3) * 0.8);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      last = null;
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
      el.style.filter = "";
    };
  }, []);

  return { headline, turbulence, displacement };
}

export default function Statement() {
  const { headline, turbulence, displacement } = useLiquid();

  return (
    <section className="scr statement flex">
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id="lt" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence ref={turbulence} type="fractalNoise" baseFrequency="0.006 0.013" numOctaves={1} seed={7} result="n" />
          <feDisplacementMap ref={displacement} in="SourceGraphic" in2="n" scale={0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="wrap">
        <h2 className="hd" ref={headline}>
          From platforms millions use to <span className="it whitespace-nowrap">AI agents.</span>
        </h2>
        <div className="g2">
          <p className="muted m-0 max-w-[560px] text-[19px]">
            I&apos;ve shipped on MERN, Next.js, NestJS, React Native and AWS serverless for {yearsOfExperience()} years: TAMM, fintech, CRMs,
            marketplaces. Before that, Unity games for children with visual impairments. For the last two years, applied AI:
            embeddings, vector databases, RAG and agents that use tools.
          </p>
          <div className="stats">
            {home.stats.map((s) => (
              <div key={s.label} className="stat">
                <b className="hd">{withYears(s.value)}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
