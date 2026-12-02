import home from "@/data/home.json";

export default function Experience() {
  return (
    <section id="experience" className="scr">
      <div className="wrap">
        <h2 className="h2 hd">
          Experience. <span className="muted">Five teams since 2017.</span>
        </h2>
        <div className="mt-12">
          {home.jobs.map((j) => (
            <div key={j.company} className="exp">
              <div className="mono muted text-[13px]">{j.dates}</div>
              <div>
                <div className="hd text-[21px] font-semibold tracking-[-.015em]">{j.role}</div>
                <div className="muted text-[15px]">
                  {j.company} · {j.location}
                </div>
              </div>
              <div className="muted text-[15px]">{j.summary}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
