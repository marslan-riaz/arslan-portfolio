import home from "@/data/home.json";

export default function Toolkit() {
  return (
    <section id="toolkit" className="scr">
      <div className="wrap">
        <h2 className="h2 hd">
          Toolkit. <span className="muted">Applied AI on top of a full stack.</span>
        </h2>
        <div className="g3 mt-14 !gap-x-12 !gap-y-10">
          {home.skills.map((s) => (
            <div key={s.group}>
              <div className="flex items-center gap-2.5 font-medium">
                <span className={`h-2 w-2 rounded-full ${s.ai ? "bg-accent" : "bg-ink"}`} />
                {s.group}
              </div>
              <div className="muted mt-3 text-[15px] leading-[1.8]">{s.items}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
