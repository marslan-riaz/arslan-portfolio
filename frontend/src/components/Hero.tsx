"use client";

import { useEffect, useState } from "react";
import { yearsOfExperience } from "@/lib/experience";
import OpenAgentButton from "./agent/OpenAgentButton";

const LAST = 3; // the demo has three beats: tool call → answer → actions

/** The looping "ask-arslan" window: shows one beat at a time, then holds the full answer. */
function useDemoLoop() {
  const [beat, setBeat] = useState(LAST);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) {
      setBeat(LAST);
      return;
    }
    const timer = setTimeout(() => setBeat((b) => (b >= LAST ? 0 : b + 1)), beat === LAST ? 2400 : 900);
    return () => clearTimeout(timer);
  }, [playing, beat]);

  return { beat, playing, toggle: () => setPlaying((p) => !p) };
}

export default function Hero() {
  const { beat, playing, toggle } = useDemoLoop();
  const show = (n: number) => ({
    opacity: beat >= n ? 1 : 0,
    transform: beat >= n ? "none" : "translateY(6px)",
  });

  return (
    <section id="top" className="hero">
      <div className="wrap">
        <div className="pill mono en">
          <i />
          Senior Software Engineer at Reach Group · Abu Dhabi
        </div>
        <h1 className="hd en en2">
          I build web platforms and <span className="it">AI agents</span>
        </h1>
        <p className="lead en en3">
          Full-stack engineer with {yearsOfExperience()} years in production, from TAMM, Abu Dhabi&apos;s government services platform, to RAG
          assistants. 1M+ users on what I&apos;ve built.
        </p>
        <div className="en en4 mt-7 flex flex-wrap justify-center gap-3">
          <a className="btn btn-accent" href="#work">
            See selected work
          </a>
          <OpenAgentButton className="btn btn-dark">
            <span className="h-[7px] w-[7px] rounded-full bg-accent" />
            Ask my AI agent
          </OpenAgentButton>
        </div>

        <div className="frame en en5">
          <div className="win">
            <div className="win-bar">
              <div className="flex items-center gap-2 font-medium">
                <span className="h-2 w-2 rounded-full bg-[#5c7a5b]" />
                ask-arslan
              </div>
              <div className="flex items-center gap-3">
                <button type="button" className="iconbtn" aria-label={playing ? "Pause the demo" : "Play the demo"} onClick={toggle}>
                  {playing ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="5" width="4" height="14" />
                      <rect x="14" y="5" width="4" height="14" />
                    </svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M7 5l12 7-12 7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div className="flex flex-1">
              <div className="win-side d-only">
                <div className="mono mb-1.5 !p-0 text-[11px]">ASK ABOUT</div>
                <div className="on">RAG in production</div>
                <div>The TAMM work</div>
                <div>Stack and tooling</div>
                <div>Availability</div>
              </div>
              <div className="win-main">
                <div className="q">Has Arslan shipped RAG in production?</div>
                <div className="fx mono text-[12px] text-[#5f605b]" style={show(1)}>
                  ↳ search_career · 6 sources · reranked
                </div>
                <div className="fx max-w-[92%] leading-[1.5]" style={show(2)}>
                  Yes. At Reach Group he leads AI features: LLM integrations, semantic search and RAG assistants. This agent is
                  one of them: a model-agnostic, tool-calling loop with RAG and reranking.
                </div>
                <div className="fx flex flex-wrap gap-2" style={show(3)}>
                  <span className="tag-dark">Send Arslan a message</span>
                  <span className="tag-line">Ask another</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
