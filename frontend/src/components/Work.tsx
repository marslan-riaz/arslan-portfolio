import home from "@/data/home.json";
import ProjectCard from "./work/ProjectCard";
import { THUMBNAILS } from "./work/Thumbnails";

function AgentDiagram() {
  return (
    <div className="diagram mono">
      <div className="diagram-flow grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-3.5">
        <span className="node">question</span>
        <div className="lane" />
        <span className="node">retrieve + rerank</span>
        <div className="lane b" />
        <span className="node !bg-accent !px-3.5 !py-2.5 text-bg">gemini</span>
      </div>
      <div className="diagram-split grid grid-cols-3 gap-3">
        {[
          ["", "answer"],
          ["b", "cite sources"],
          ["c", "send_message ✓"],
        ].map(([lane, label]) => (
          <div key={label} className="flex flex-col gap-2">
            <div className={`lane ${lane}`} />
            <span className="node">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Work() {
  return (
    <section id="work" className="scr !min-h-0">
      <div className="wrap">
        <h2 className="h2 hd max-w-[900px]">
          Selected work. <span className="muted">Platforms in production, and the agents I build now.</span>
        </h2>

        <div className="g3 mt-14">
          <ProjectCard
            context="Personal · live · try it"
            isAI
            opensAgent
            className="span2 col-span-2 flex min-h-[520px] cursor-pointer flex-col gap-7 p-8 text-left text-ink"
          >
            <AgentDiagram />
            <div>
              <h3 className="hd !text-[30px] !tracking-[-.025em]">Portfolio AI agent</h3>
              <p className="muted mb-0 mt-2 max-w-[560px]">
                Answers questions from my career data with RAG, and drafts a message to me that the visitor approves before it
                sends.
              </p>
            </div>
          </ProjectCard>

          <a
            className="card lift flex min-h-[520px] flex-col justify-between gap-7 !border-sand !bg-sand p-8 !text-bg [container-type:inline-size]"
            href="https://tamm.abudhabi"
          >
            <div className="mono text-[12px] text-[#454442]">Systems Ltd · Government</div>
            {/* Sized to the card, not the window: the word is ~3.8× its font size wide, so 25cqi always fits. */}
            <div className="hd text-[min(104px,25cqi)] font-extrabold leading-[.9] tracking-[-.05em] [font-stretch:125%]">
              TAMM
            </div>
            <div>
              <h3 className="hd">Abu Dhabi Government services</h3>
              <p className="mb-0 mt-2 text-[#454442]">
                One platform for government services, used by millions of residents. Node.js on TAMM OS.
              </p>
            </div>
          </a>
        </div>

        <div className="g3 mt-4">
          {home.featured.map((p) => {
            const Thumbnail = THUMBNAILS[p.thumbnail as keyof typeof THUMBNAILS];
            return (
              <ProjectCard key={p.title} context={p.context} isAI={p.isAI} href={p.href} arrow className="workcard">
                <Thumbnail />
                <div>
                  <h3 className="hd">{p.title}</h3>
                  <p className="muted mb-0 mt-1.5 text-[15px]">{p.description}</p>
                </div>
              </ProjectCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
