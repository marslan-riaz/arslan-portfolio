import home from "@/data/home.json";

const tagline = home.moreTagline.charAt(0).toUpperCase() + home.moreTagline.slice(1);

/** Compact list of every project outside the featured Work grid. */
export default function MoreProjects() {
  return (
    <section id="projects" className="scr">
      <div className="wrap">
        <h2 className="h2 hd">
          More projects. <span className="muted">{tagline}.</span>
        </h2>
        <div className="g3 mt-12 !gap-x-12 !gap-y-0">
          {home.more.map((p) => (
            <div key={p.name} className="more">
              <div className="flex justify-between gap-3">
                <span className="font-medium">{p.name}</span>
                <span className="mono muted text-[11px]">{p.org}</span>
              </div>
              <div className="muted mt-0.5 text-[14px]">{p.summary}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
