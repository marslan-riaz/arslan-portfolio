// Small UI mocks shown on the project cards in Work. Purely illustrative.

const shell = "flex-1 min-h-[300px] overflow-hidden rounded-[14px]";

/** Email Triage: an inbox being sorted into keep / archive / review. */
export function InboxThumb() {
  const mail = [
    { initials: "LK", color: "bg-[#cfe0cd]", from: "Legal", subject: "Contract draft, v3", tag: "keep", sorting: true },
    { initials: "NW", color: "bg-[#e4e3dd]", from: "Newsletter", subject: "Weekly digest", tag: "archive" },
    { initials: "??", color: "bg-[#f0d9b5]", from: "New sender", subject: "Invoice attached", tag: "review" },
  ];
  const totals = [
    { label: "keep", bar: "bg-accent", width: "w-[40%]" },
    { label: "archive", bar: "bg-bg", width: "w-[85%]" },
    { label: "review", bar: "bg-[#d9a85f]", width: "w-[20%]" },
  ];
  const row = "flex items-center gap-2.5 rounded-[10px] bg-white px-2.5 py-[9px]";
  const avatar = "grid h-[26px] w-[26px] flex-none place-items-center rounded-full";
  const text = "min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap";

  return (
    <div className={`${shell} flex flex-col gap-2.5 bg-paper p-4 text-[13px] text-bg`}>
      <div className="flex items-center justify-between">
        <span className="font-semibold">Inbox</span>
        <span className="mono inline-flex items-center gap-1.5 rounded-full bg-bg px-2.5 py-[3px] text-[10px] text-paper">
          <span className="sync h-1.5 w-1.5 rounded-full bg-accent" />
          triage on
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {mail.map((m) => (
          <div key={m.initials} className={`${row}${m.sorting ? " sorting" : ""}`}>
            <span className={`${avatar} ${m.color} text-[10px] font-semibold`}>{m.initials}</span>
            <span className={text}>
              <b className="font-semibold">{m.from}</b> <span className="text-[#5f605b]">{m.subject}</span>
            </span>
            <span className={`mono flex-none rounded-full px-2 py-0.5 text-[10px] ${m.color}`}>{m.tag}</span>
          </div>
        ))}
        <div className={`${row} border border-dashed border-[#cfcec7]`}>
          <span className={`${avatar} bg-bg text-accent`}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
            </svg>
          </span>
          <span className={text}>
            <b className="font-semibold">Trusted</b> <span className="text-[#5f605b]">Team update</span>
          </span>
          <span className="mono flex-none text-[10px] text-[#5f605b]">no model call</span>
        </div>
      </div>
      <div className="mono mt-auto grid grid-cols-3 gap-1.5 text-[10px]">
        {totals.map((t) => (
          <div key={t.label} className="rounded-[10px] bg-[#e4e3dd] p-2">
            <div>{t.label}</div>
            <div className={`mt-1.5 h-1 rounded-[2px] ${t.bar} ${t.width}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Forex Worldwide: a transfer screen with a rate lock and the Lambda steps behind it. */
export function TransferThumb() {
  const field = "flex items-center justify-between rounded-[10px] bg-white px-3 py-2.5";
  const amount = "hd text-[20px] font-semibold tracking-[-.02em]";
  const currency = "mono rounded-full px-2.5 py-1 text-[11px]";
  const step = "rounded-lg px-2 py-1.5";

  return (
    <div
      className={`${shell} flex flex-col justify-center gap-3.5 bg-[radial-gradient(80%_70%_at_50%_0%,#34332f_0%,#1f1f1e_75%)] p-[18px]`}
    >
      <div className="flex flex-col gap-2 rounded-xl bg-paper p-3.5 text-[13px] text-bg">
        <div className={field}>
          <div>
            <div className="text-[10px] text-[#5f605b]">You send</div>
            <div className={amount}>1,000.00</div>
          </div>
          <span className={`${currency} bg-bg text-paper`}>AED</span>
        </div>
        <div className={field}>
          <div>
            <div className="text-[10px] text-[#5f605b]">They receive</div>
            <div className={amount}>at live rate</div>
          </div>
          <span className={`${currency} bg-accent text-bg`}>PKR</span>
        </div>
        <div className="mono flex items-center gap-2 text-[10px] text-[#5f605b]">
          <span>rate locked</span>
          <span className="h-[3px] flex-1 overflow-hidden rounded-[2px] bg-[#e4e3dd]">
            <span className="lock block h-full bg-bg" />
          </span>
        </div>
      </div>
      {/* Geist Mono has no λ; fall back to the system monospace like the design does, not next/font's Arial-based fallback. */}
      <div className="grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-2 text-[10px] text-[#c9cbc4] [font-family:'Geist_Mono',monospace]">
        <span className={`${step} bg-[#2d302c]`}>λ quote</span>
        <div className="lane" />
        <span className={`${step} bg-[#2d302c]`}>λ verify</span>
        <div className="lane b" />
        <span className={`${step} bg-accent text-bg`}>λ send ✓</span>
      </div>
    </div>
  );
}

/** Vanilla: three calendars syncing into one phone app with mini-apps. */
export function CalendarThumb() {
  const sources = [
    { name: "Google", dot: "bg-[#4285f4]", delay: "" },
    { name: "Outlook", dot: "bg-[#0078d4]", delay: "[animation-delay:.8s]" },
    { name: "Apple", dot: "bg-bg", delay: "[animation-delay:1.6s]" },
  ];
  const events = [
    { title: "Standup", meta: "09:30 · Google", edge: "border-[#4285f4]" },
    { title: "Client call", meta: "13:00 · Outlook", edge: "border-[#0078d4]" },
    { title: "Dentist", meta: "17:45 · Apple", edge: "border-bg" },
  ];
  const apps = [
    { name: "Poll", color: "bg-[#cfe0cd]" },
    { name: "Notes", color: "bg-[#e4e3dd]" },
    { name: "Tasks", color: "bg-[#f0d9b5]" },
  ];

  return (
    <div className={`${shell} flex items-end justify-center gap-3.5 bg-sand px-[18px] pt-[18px] text-bg`}>
      <div className="mono flex flex-col gap-2 self-center text-[10px]">
        {sources.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-[9px] py-[5px]">
            <span className={`sync h-[7px] w-[7px] rounded-full ${s.dot} ${s.delay}`} />
            {s.name}
          </span>
        ))}
      </div>
      <div className="w-[170px] flex-none rounded-t-[24px] bg-bg px-2.5 pt-2.5">
        <div className="flex h-[270px] flex-col gap-1.5 rounded-t-2xl bg-paper px-2.5 py-3 text-[10px]">
          <div className="flex items-baseline justify-between">
            <span className="hd text-[14px] font-semibold">Today</span>
            <span className="mono text-[9px] text-[#5f605b]">3 calendars</span>
          </div>
          {events.map((e) => (
            <div key={e.title} className={`rounded-lg border-l-[3px] bg-white px-2 py-[7px] ${e.edge}`}>
              <div className="font-semibold">{e.title}</div>
              <div className="text-[#5f605b]">{e.meta}</div>
            </div>
          ))}
          <div className="mt-auto grid grid-cols-3 gap-[5px]">
            {apps.map((a) => (
              <div key={a.name} className={`grid aspect-square place-items-center rounded-lg text-[8px] ${a.color}`}>
                {a.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export const THUMBNAILS = { inbox: InboxThumb, transfer: TransferThumb, calendar: CalendarThumb };
