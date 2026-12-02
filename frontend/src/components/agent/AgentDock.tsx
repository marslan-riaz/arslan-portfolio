"use client";

import { useEffect, useState } from "react";
import home from "@/data/home.json";
import site from "@/data/site.json";
import { openAgent } from "@/lib/agent";

const FIRST_NAME = site.shortName.split(" ")[0];
const QUESTIONS = home.dockQuestions;

/**
 * Floating command bar at the bottom of the page, with a sage halo and a sample
 * question that rotates every 3.2s. Hidden while the panel is open (body.agent-open).
 */
export default function AgentDock() {
  const [qi, setQi] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.body.classList.contains("agent-open")) return;
      setQi((i) => (i + 1) % QUESTIONS.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <button type="button" className="dock" aria-label={`Open ${FIRST_NAME}'s AI agent`} onClick={openAgent}>
      <span className="dock-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start text-left leading-[1.25]">
        <span className="dlabel mono">
          <span className="dlabel-dot" />
          {FIRST_NAME.toUpperCase()}&apos;S AI AGENT · ONLINE
        </span>
        {/* key remounts the span so the slide-in animation replays for each question */}
        <span key={qi} className="dock-q qin">
          {QUESTIONS[qi]}
        </span>
      </span>
      <span className="ask">
        Ask
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </button>
  );
}
