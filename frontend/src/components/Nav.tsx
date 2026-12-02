import site from "@/data/site.json";

export default function Nav() {
  return (
    <header className="nav">
      <div className="wrap">
        <a href="#top" className="hd flex items-center gap-3 text-[16px] font-semibold tracking-[-.01em]">
          <span className="mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {site.shortName}
        </a>
        <nav className="navlinks" aria-label="Primary">
          {site.nav.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="btn btn-light px-5 text-[14px]" href="#contact">
          Get in touch
        </a>
      </div>
    </header>
  );
}
