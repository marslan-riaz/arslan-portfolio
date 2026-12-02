import site from "@/data/site.json";
import OpenAgentButton from "./agent/OpenAgentButton";

export default function Footer() {
  return (
    <footer id="contact" className="scr closing flex pb-[120px]">
      <div className="wrap">
        <div>
          <div className="closeword hd">
            Let&apos;s talk<span className="text-accent">.</span>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a className="btn btn-accent min-h-[48px] px-6 text-[16px]" href={`mailto:${site.email}`}>
              Email me
            </a>
            <OpenAgentButton className="btn btn-dark min-h-[48px] px-6 text-[16px]">Or ask my agent to reach me</OpenAgentButton>
            <span className="muted text-[15px]">Open to senior full-stack and AI roles, consulting and good projects.</span>
          </div>
        </div>
        <div>
          <div className="foot-cols">
            <div>
              <span className="mono">PAGE</span>
              <a className="ul" href="#work">Work</a>
              <a className="ul" href="#process">Process</a>
              <a className="ul" href="#experience">Experience</a>
            </div>
            <div>
              <span className="mono">CONTACT</span>
              <a className="ul" href={`mailto:${site.email}`}>{site.email}</a>
              <a className="ul" href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
            </div>
            <div>
              <span className="mono">ELSEWHERE</span>
              <a className="ul" href={site.linkedin}>LinkedIn</a>
              <a className="ul" href="/email-triage">Email Triage demo</a>
            </div>
          </div>
          <div className="muted flex flex-wrap justify-between gap-3 pt-6 text-[13px]">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <span>Abu Dhabi, UAE · BS Computer Science, UMT Lahore</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
