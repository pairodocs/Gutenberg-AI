"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp, useData } from "@/lib/store";
import { MODULES, modStatus, nextModule, overallPct } from "@/lib/status";
import { Icon, PageHead, SampleTag, TopBar } from "../ui";
import type { AppData, Route } from "@/lib/types";
import type { IconName } from "@/lib/status";

export function Library() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const router = useRouter();
  const filt = d.libFilter;
  const books = [
    { t: d.book.title, a: d.book.author, cat: d.dna.category, p: overallPct(d), bg: "#0f1f3d", fg: "#e8eefb", open: true },
    { t: "The Interpreter's Edge", a: "Sample author", cat: "Education", p: 100, bg: "#e7dccb", fg: "#3a2a18" },
    { t: "Signals Under Pressure", a: "Sample author", cat: "Military & government", p: 18, bg: "#2f4a3b", fg: "#e6efe9" },
  ].filter((b) => filt === "All" || (filt === "Completed" ? b.p === 100 : b.p < 100));
  const sample = () => toast("Sample book. Open Read the Room to explore the full workflow.");
  const newBook = () => toast("New book wizard starts at Book DNA. 9 of 10 books left this month.");
  return (
    <>
      <TopBar crumbs={<b>Library</b>}>
        <button className="btn primary" onClick={newBook}>
          <Icon name="plus" />
          New book
        </button>
      </TopBar>
      <main className="content">
        <PageHead
          title="Library"
          sub="Every book you are writing, with progress across all eight modules. The two sample titles show the completed and early-draft states."
          right={<input className="input" id="lib-search" placeholder="Search books" style={{ width: 220 }} />}
        />
        <div className="tabs" style={{ marginBottom: 22 }}>
          {(["All", "In progress", "Completed"] as const).map((f) => (
            <button key={f} className={filt === f ? "on" : ""} onClick={() => update((x) => { x.libFilter = f; })}>
              {f}
            </button>
          ))}
        </div>
        <div className="books">
          {books.map((b) => (
            <div key={b.t} className="card book">
              <div className="cover" style={{ background: b.bg, color: b.fg }}>
                <small>{b.cat}</small>
                <div>
                  <div className="rule" />
                  <h3 style={{ marginTop: 12 }}>{b.t}</h3>
                </div>
                <small style={{ letterSpacing: ".06em" }}>{b.a}</small>
              </div>
              <div className="meta">
                <div className="row between small">
                  <span className="num">{b.p}% complete</span>
                  {!b.open && <span className="pill mute">Sample</span>}
                </div>
                <div className="prog">
                  <i style={{ width: `${b.p}%` }} />
                </div>
                <div className="row between">
                  <button className="btn sm" onClick={() => (b.open ? router.push("/") : sample())}>
                    Open
                  </button>
                  <button className="btn sm ghost" onClick={sample}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filt !== "Completed" && (
            <button className="newbook" onClick={newBook}>
              <Icon name="plus" />
              <b>Start a new book</b>
              <span className="small">Uses 1 of 10 books this month</span>
            </button>
          )}
        </div>
      </main>
    </>
  );
}

export function CommandCenter() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const st = MODULES.map((m) => modStatus(d, m.id));
  const done = st.filter((x) => x.s === "done").length;
  const locked = st.filter((x) => x.s === "locked").length;
  return (
    <>
      <TopBar crumbs={<>Projects / <b>{d.book.title}</b></>}>
        <button
          className="btn"
          onClick={() => {
            update((x) => { x.unlockAll = true; });
            toast("All modules unlocked for this demo");
          }}
        >
          {d.unlockAll ? "All modules unlocked" : "Unlock all (demo)"}
        </button>
        <Link className="btn primary" href={`/${nextModule(d)}`}>
          Continue
        </Link>
      </TopBar>
      <main className="content">
        <PageHead eyebrow="Current project" title="Command center" right={<SampleTag />} />
        <div className="card hero" style={{ marginBottom: 24 }}>
          <div className="l stack" style={{ gap: 10 }}>
            <div className="row" style={{ gap: 14 }}>
              <div className="minicover" style={{ background: "#0f1f3d", width: 46, height: 64 }}>RtR</div>
              <div>
                <h2 style={{ fontSize: 20 }}>{d.book.title}</h2>
                <p className="muted small">
                  {d.book.author} · Nonfiction / Leadership · {d.dna.words} words · {d.dna.chapters} chapters
                </p>
              </div>
            </div>
            <p className="small" style={{ maxWidth: "56ch" }}>
              <b>Thesis:</b> {d.dna.thesis}
            </p>
            <div className="row">
              <span className={`pill ${locked ? "info" : "good"}`}>
                <i />
                {locked ? "On track, outline next" : "All modules open"}
              </span>
              <span className="faint small num">{overallPct(d)}% overall</span>
            </div>
          </div>
          <div className="r">
            <div className="stat"><b>{done}</b><span>Modules done</span></div>
            <div className="stat"><b>{d.vault.sources.length}</b><span>Sources</span></div>
            <div className="stat"><b>{locked}</b><span>Locked</span></div>
          </div>
        </div>
        <div className="section-title">
          <h2>Module workflow</h2>
          <p className="num">
            {MODULES.length} modules · {done} complete
          </p>
        </div>
        <div className="mods">
          {MODULES.map((m, i) => {
            const s = st[i];
            return (
              <div key={m.id} className={`card mod ${s.s}`}>
                <div className="n">{s.s === "done" ? "✓" : m.n}</div>
                <div>
                  <h3>
                    {m.label}
                    {m.isNew && <span className="pill new">New in v2</span>}
                  </h3>
                  <p>{m.desc}</p>
                </div>
                <div className="mp">
                  {s.s === "progress" && (
                    <>
                      <div className="prog"><i style={{ width: `${s.p}%` }} /></div>
                      <div className="faint small num" style={{ marginTop: 3 }}>{s.p}%</div>
                    </>
                  )}
                </div>
                <div className="act row" style={{ gap: 8 }}>
                  {s.s === "done" ? (
                    <>
                      <Link className="btn sm" href={`/${m.id}`}>Review</Link>
                      <span className="pill good"><Icon name="check" size={12} />Complete</span>
                    </>
                  ) : s.s === "locked" ? (
                    <span className="pill mute"><Icon name="lock" size={11} />Locked</span>
                  ) : (
                    <>
                      <Link className="btn sm primary" href={`/${m.id}`}>Continue</Link>
                      <span className="pill info">In progress</span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}

const TOOLS: { route: Route; title: string; desc: string; icon: IconName; set?: (x: AppData) => void }[] = [
  { route: "market", title: "Market analysis", desc: "Rank comparable titles for any topic and get a gap readout.", icon: "market", set: (x) => { x.market.tab = "comps"; } },
  { route: "market", title: "Title generator", desc: "Ten title and subtitle options with rationale and keyword checks.", icon: "spark", set: (x) => { x.market.tab = "titles"; } },
  { route: "outline", title: "Outline generator", desc: "A full chapter structure with word budgets from a one-line premise.", icon: "outline" },
  { route: "voice", title: "Persona generator", desc: "Build a voice fingerprint from your own writing samples.", icon: "voice", set: (x) => { x.voice.tab = "persona"; } },
  { route: "voice", title: "Author bio", desc: "Short, medium and long bios from your credentials.", icon: "book", set: (x) => { x.voice.tab = "bio"; } },
  { route: "export", title: "Cover generator", desc: "Four cover concepts from a title, category and tone.", icon: "export" },
];

export function ToolsHub() {
  const update = useApp((s) => s.update);
  const router = useRouter();
  return (
    <>
      <TopBar crumbs={<b>Tools hub</b>} />
      <main className="content">
        <PageHead
          title="Tools hub"
          sub="Each generator works on its own, without a book project. Send any result into a book when you are ready."
          right={<span className="pill new">New in v2</span>}
        />
        <div className="grid3">
          {TOOLS.map((t) => (
            <button
              key={t.title}
              className="tool"
              onClick={() => {
                if (t.set) update(t.set);
                router.push(`/${t.route}`);
              }}
            >
              <div className="ic"><Icon name={t.icon} /></div>
              <h3>{t.title}</h3>
              <p>{t.desc}</p>
              <span className="small" style={{ color: "var(--accent)", fontWeight: 500 }}>Open tool →</span>
            </button>
          ))}
        </div>
      </main>
    </>
  );
}
