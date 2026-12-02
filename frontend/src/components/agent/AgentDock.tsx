"use client";

import { useEffect, useState } from "react";
import home from "@/data/home.json";
import site from "@/data/site.json";
import { openAgent } from "@/lib/agent";

const FIRST_NAME = site.shortName.split(" ")[0];
const QUESTIONS = home.dockQuestions;

/**
 * Typewriter over the sample questions: hold the full question, delete it,
 * type the next one. Returns the visible text. Static under reduced motion.
 */
function useTypewriter(questions: string[]) {
  const [text, setText] = useState(questions[0]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let qi = 0;
    let n = questions[0].length;
    let dir = -1;
    let timer: ReturnType<typeof setTimeout>;

    const step = () => {
      const q = questions[qi];
      n += dir;
      let wait = dir > 0 ? 45 : 22;
      if (n >= q.length) {
        dir = -1;
        wait = 1800;
      }
      if (n <= 0) {
        dir = 1;
        qi = (qi + 1) % questions.length;
        wait = 350;
      }
      setText(q.slice(0, Math.max(0, n)));
      timer = setTimeout(step, wait);
    };
    timer = setTimeout(step, 2500);
    return () => clearTimeout(timer);
  }, [questions]);

  return text;
}

/**
 * Floating command bar at the bottom of the page: a dark pill inside a slowly
 * rotating sage gradient border, with a typed-out sample question.
 * Hidden while the panel is open (body.agent-open).
 */
export default function AgentDock() {
  const question = useTypewriter(QUESTIONS);

  return (
    <button type="button" className="dock" aria-label={`Open ${FIRST_NAME}'s AI agent`} onClick={openAgent}>
      <span className="dock-inner">
        <span className="grid flex-none text-accent">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left text-[16px]">
          <span>{question}</span>
          <span className="caret text-accent">|</span>
        </span>
        <span className="ask">Ask my agent</span>
      </span>
    </button>
  );
}
