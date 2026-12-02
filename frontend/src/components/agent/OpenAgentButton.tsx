"use client";

import { openAgent } from "@/lib/agent";

/** Any button that opens the agent panel (the design's data-open-agent). */
export default function OpenAgentButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={openAgent}>
      {children}
    </button>
  );
}
