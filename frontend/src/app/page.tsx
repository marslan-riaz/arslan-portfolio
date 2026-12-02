import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Work from "@/components/Work";
import Process from "@/components/Process";
import Experience from "@/components/Experience";
import Toolkit from "@/components/Toolkit";
import MoreProjects from "@/components/MoreProjects";
import Footer from "@/components/Footer";
import AgentDock from "@/components/agent/AgentDock";
import AgentPanel from "@/components/agent/AgentPanel";

// Re-render the static page daily so the years-of-experience count (lib/experience.ts) stays current.
export const revalidate = 86400;

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Statement />
        <Work />
        <Process />
        <Experience />
        <Toolkit />
        <MoreProjects />
      </main>
      <Footer />
      <AgentDock />
      <AgentPanel />
    </>
  );
}
