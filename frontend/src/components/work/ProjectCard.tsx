import OpenAgentButton from "../agent/OpenAgentButton";

export function AIBadge() {
  return (
    <span className="mono inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium tracking-[.02em] text-bg">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
      </svg>
      AI project
    </span>
  );
}

type ProjectCardProps = {
  /** Small label at the top, e.g. "Personal · live demo". */
  context: string;
  /** AI projects get the "AI project" badge, a sage outline and a sage glow (.ai in globals.css). */
  isAI?: boolean;
  /** Link target. Leave out and set opensAgent to make the card open the agent panel instead. */
  href?: string;
  opensAgent?: boolean;
  /** Show ↗ in the top-right corner. */
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
};

export default function ProjectCard({ context, isAI, href, opensAgent, arrow, className = "", children }: ProjectCardProps) {
  const classes = `card lift${isAI ? " ai" : ""} ${className}`;
  const header = (
    <div className="mono muted flex w-full flex-wrap justify-between gap-x-4 gap-y-2 text-[12px]">
      <span className="inline-flex items-center gap-3">
        {isAI && <AIBadge />}
        {context}
      </span>
      {arrow && <span aria-hidden="true">↗</span>}
    </div>
  );

  if (opensAgent) {
    return (
      <OpenAgentButton className={classes}>
        {header}
        {children}
      </OpenAgentButton>
    );
  }
  return (
    <a className={classes} href={href}>
      {header}
      {children}
    </a>
  );
}
