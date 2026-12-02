import home from "@/data/home.json";
import ProjectCard from "./work/ProjectCard";
import { THUMBNAILS } from "./work/Thumbnails";

const TOOLS = [
  { lane: "", name: "search_portfolio", note: "RAG over career data" },
  { lane: "b", name: "rerank", note: "keeps the best matches" },
  { lane: "c", name: "send_message", note: "waits for visitor approval", approval: true },
];

/** The agent loop: a model-agnostic, tool-calling agent between the question and the answer, with its three tools below. */
function AgentDiagram() {
  return (
    <div className="diagram mono !gap-[18px] !p-6">
      <div className="diagrow grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-3">
        <span className="node">visitor question</span>
        <div className="lane" />
        <span className="flex flex-col items-center gap-0.5 rounded-[10px] border border-accent bg-[#2a3229] px-4 py-2.5 text-ink">
          <span className="font-medium">agent</span>
          <span className="text-[10px] text-accent">any LLM · tool calling</span>
        </span>
        <div className="lane b" />
        <span className="node">answer + sources</span>
      </div>
      <div className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#56654f] px-3.5 py-1.5 text-[11px] text-accent">
          <span className="sync">↻</span>
          reason → act → observe · loops until done
        </span>
      </div>
      <div className="diagtools grid grid-cols-3 gap-3">
        {TOOLS.map((t) => (
          <div key={t.name} className="flex flex-col gap-2">
            <div className={`lane ${t.lane}`} />
            <span className={`node flex flex-col gap-0.5${t.approval ? " border border-dashed border-accent" : ""}`}>
              <span>{t.name}</span>
              <span className={`text-[10px] ${t.approval ? "text-accent" : "text-muted"}`}>{t.note}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Work() {
  return (
    <section id="work" className="scr">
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
            <div className="mono text-[12px] text-[#454442]">Government</div>
            {/* Sized to the card, not the window: the word fills the card's width at any size. */}
            <div className="whitespace-nowrap hd text-[27cqw] font-extrabold leading-[.9] tracking-[-.04em] [font-stretch:112%]">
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

        <p className="m-0 mt-8 text-[16px] text-muted">
          Plus {home.more.length} more projects: {home.moreTagline}.{" "}
          <a className="ul font-medium" href="#projects">
            See them all ↓
          </a>
        </p>
      </div>
    </section>
  );
}
