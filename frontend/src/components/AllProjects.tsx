"use client";

import { useState } from "react";
import home from "@/data/home.json";

const categoryLabel = (id: string) => home.projectCategories.find((c) => c.id === id)?.label ?? id;

/** Every project outside the featured Work grid, filterable by category. */
export default function AllProjects() {
  const [category, setCategory] = useState("all");
  const shown = home.projects.filter((p) => category === "all" || p.category === category);

  return (
    <section id="projects" className="scr !min-h-0 !pt-[120px]">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="h2 hd">
            All projects. <span className="muted">{home.projects.length} more, from 2017 on.</span>
          </h2>
          <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
            {home.projectCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                className="filter"
                aria-pressed={c.id === category}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="g3 mt-10">
          {shown.map((p) => {
            const inner = (
              <>
                <div className="mono muted flex justify-between gap-3 text-[12px]">
                  <span>
                    {p.org} · {categoryLabel(p.category)}
                  </span>
                  {p.url && <span aria-hidden="true">↗</span>}
                </div>
                <h3 className="hd !text-[22px]">{p.name}</h3>
                <p className="muted m-0 flex-1 text-[15px]">{p.description}</p>
                <div className="mono muted text-[12px]">{p.tools}</div>
              </>
            );
            return p.url ? (
              <a key={p.name} className="card lift proj" href={p.url} target="_blank" rel="noopener">
                {inner}
              </a>
            ) : (
              <div key={p.name} className="card proj">
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
