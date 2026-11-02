"use client";

import Link from "next/link";
import { useApp, useData } from "@/lib/store";
import { covers as genCovers, description, simulate } from "@/lib/ai";
import { PARTS } from "@/lib/sample-data";
import { ACK_WORDS, findSec, fmt, manuscriptWords, now, openRisks, RISKS } from "@/lib/status";
import type { AppData, Cover } from "@/lib/types";
import { AsyncButton, Icon, SampleTag, Seg, Stepper, TopBar } from "../ui";

type Check = { name: string; ok: boolean; head: string; body: string; isNew?: boolean };

function checks(d: AppData): Check[] {
  const R = d.integ.resolved;
  const ch3 = d.chapters[3];
  return [
    { name: "Book DNA alignment", ok: true, head: "Passes thesis test", body: "All paragraphs trace to the central thesis. Argument arc intact across 5 sections." },
    { name: "Structural coherence", ok: true, head: "Reader journey intact", body: "Opening → Problem → Insight → Application holds. Transitions are clean." },
    { name: "Claim & evidence audit", ok: !!R.cite, head: R.cite ? "All claims evidenced" : "1 unsupported claim", body: "Trust-erosion claim lacks an inline citation. Other claims are evidenced." },
    { name: "Rights & privacy", ok: true, head: "No flagged entities", body: "No identifiable people named without consent indicators. Declassified sources are clear." },
    { name: "Voice & AI-blandness", ok: true, head: "Voice score 91 / 100", body: "4 generic AI phrases replaced in the last pass. Prose matches the voice fingerprint." },
    { name: "Reader value", ok: !!(R.value && R.story), head: R.value && R.story ? "Application is concrete" : "Application section is weak", body: "The closing diagnostic gives no specific thing to observe or do." },
    {
      name: "Spec consistency",
      ok: !!R.drift,
      head: R.drift ? "Matches Book DNA" : "1 off-topic metaphor",
      body: `Genre, tone, word budget (${fmt(ch3.budget)}) and chapter count (${d.chapters.length - 1} of ${d.dna.chapters}) checked against Book DNA. ${R.drift ? "No drift found." : "One culinary metaphor flagged in 3.2."}`,
      isNew: true,
    },
  ];
}

export function IntegrityEngine() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const open = openRisks(d);
  const cs = checks(d);
  const warns = cs.filter((c) => !c.ok).length;
  const R = d.integ.resolved;

  function resolve(k: string) {
    update((x) => {
      x.integ.resolved[k] = true;
      if (k === "drift") {
        const f = findSec(x, "3.2");
        if (f?.s.text) f.s.text[1] = "Think of trust like a briefing that runs long: every minute past the point, the room spends a little more of it. Leaders who skip the read before the decision are briefing a room that has already left.";
        x.studio.revK += 1;
        x.studio.revs.push({ k: x.studio.revK, agent: "Rewrite passage", id: "3.2", before: null, after: "Off-topic metaphor replaced", time: now(), full: null });
      }
      if (k === "story") {
        const f = findSec(x, "1.1");
        if (f?.s.text) f.s.text[1] = '<span class="placeholder">[Author story added: DLI debrief, pending your edit]</span>';
      }
    });
    const left = open - 1;
    toast(left ? `${left} item${left > 1 ? "s" : ""} left` : "Risk register clear. Chapter 3 is green.");
  }

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / Ch 3 / <b>Integrity Engine</b></>}>
        <AsyncButton className="btn" busyLabel="Running…" onRun={async () => { await simulate(1100); update((x) => { x.integ.last = "just now"; }); toast("Audit re-run on Chapter 3"); }}>Re-run audit</AsyncButton>
        {open ? (
          <button className="btn primary" disabled>Approve and advance to export</button>
        ) : (
          <Link className="btn primary" href="/export">Approve and advance to export</Link>
        )}
      </TopBar>
      <main className="content">
        <Stepper current="integrity" />
        <div className="card risk" style={{ marginBottom: 18 }}>
          <div className={`riskdot ${open ? "y" : "g"}`}>{open ? "YELLOW" : "GREEN"}</div>
          <div>
            <div className="eyebrow">Chapter 3 · The Cost of Misreading · audit complete</div>
            <h2 style={{ fontSize: 18, marginTop: 4 }}>{open ? `Cleared with targeted revisions: ${open} item${open > 1 ? "s" : ""} need author action` : "Cleared for export"}</h2>
            <p className="small muted">Last run {d.integ.last} · 7-point audit · runs automatically after &quot;Generate rest of book&quot;</p>
          </div>
          <div className="tallies">
            <div className="stat"><b style={{ color: "var(--good)" }}>{7 - warns}</b><span>Passed</span></div>
            <div className="stat"><b style={{ color: "var(--warn)" }}>{warns}</b><span>Warnings</span></div>
            <div className="stat"><b>0</b><span>Blocked</span></div>
          </div>
        </div>
        <div className="section-title"><h2>7-point integrity audit</h2><SampleTag /></div>
        <div className="checks" style={{ marginBottom: 24 }}>
          {cs.map((c) => (
            <div key={c.name} className={`card check ${c.ok ? "" : "w"} ${c.isNew ? "newc" : ""}`}>
              <div className="row between">
                <span className={`pill ${c.ok ? "good" : "warn"}`}>{c.ok ? "Pass" : "Warning"}</span>
                {c.isNew && <span className="pill new">New in v2</span>}
              </div>
              <h4>{c.name}</h4>
              <b className="small">{c.head}</b>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="pad row between">
            <div>
              <h2 style={{ fontSize: 15 }}>Risk register</h2>
              <p className="small muted">Resolve every item to unlock green status and export.</p>
            </div>
            <span className={`pill ${open ? "warn" : "good"} num`}>{open} open</span>
          </div>
          <div className="tablewrap">
            <table>
              <thead><tr><th>Issue type</th><th>Finding</th><th>Details</th><th /></tr></thead>
              <tbody>
                {RISKS.map((r) => (
                  <tr key={r.k} className={R[r.k] ? "resolved" : ""}>
                    <td><span className={`pill ${r.isNew ? "new" : "warn"}`}>{r.type}</span></td>
                    <td><b className="what">{r.what}</b><div className="small faint">{r.where}</div></td>
                    <td className="small muted" style={{ minWidth: 260 }}>{r.detail}</td>
                    <td>{R[r.k] ? <span className="pill good">Resolved</span> : <button className="btn sm" data-risk={r.k} onClick={() => resolve(r.k)}>{r.act}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}

const FILES: Record<string, { name: string; kind: string; size: string }> = {
  review: { name: "read-the-room_review-copy_v4.pdf", kind: "Review copy", size: "4.2 MB" },
  pub: { name: "read-the-room_pub-candidate_v2.epub", kind: "Publication", size: "12.8 MB" },
  launch: { name: "read-the-room_launch-pack_v2.zip", kind: "Launch pack", size: "2.1 MB" },
};

const coverFont = (c: Cover): React.CSSProperties =>
  ({
    serif: { fontFamily: "var(--f-prose)" },
    "serif-italic": { fontFamily: "var(--f-prose)", fontStyle: "italic" },
    "sans-heavy": { fontFamily: "var(--f-ui)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "-.02em" },
    sans: { fontFamily: "var(--f-ui)", fontWeight: 600 },
  })[c.style] as React.CSSProperties;

export function ExportPack() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const e = d.exp;
  const open = openRisks(d);
  const total = manuscriptWords(d);
  const asm: [string, string, number | null][] = [
    ["Title page", `${d.book.title} · ${d.book.author}`, null],
    ["Copyright & AI disclosure", `AI-Use Revision Ledger · ${d.studio.revs.length} logged changes`, null],
    ["Table of contents", "Auto-generated · linked", null],
    ["Introduction", "One Linguist's Serendipity", d.chapters[0].budget],
    ...[1, 2, 3, 4].map((p): [string, string, number] => {
      const chs = d.chapters.filter((c) => c.part === p);
      return [PARTS[p], `Ch ${chs.map((c) => c.n).join(", ")}`, chs.reduce((a, c) => a + Number(c.budget), 0)];
    }),
    ["Bibliography & citations", `${d.vault.sources.length} vault sources · auto-formatted`, null],
    ["Acknowledgments", "", ACK_WORDS],
  ];

  const ExportCard = ({ k, title, sub, fmts, text, size }: { k: string; title: string; sub: string; fmts: string[]; text: string; size: string }) => (
    <div className="card pad stack" style={{ gap: 10 }}>
      <div><h3 style={{ fontSize: 14.5 }}>{title}</h3><p className="small muted">{sub}</p></div>
      <div className="chips">{fmts.map((f) => <span key={f} className="chip">{f}</span>)}</div>
      <p className="small muted">{text}</p>
      <div className="row between">
        <span className="faint small">Est. {size}</span>
        {e.gen[k] ? (
          <span className="pill good">Generated</span>
        ) : (
          <AsyncButton className="btn sm primary" data-export={k} disabled={k !== "review" && open > 0} onRun={async () => {
            await simulate(1400);
            update((x) => { x.exp.gen[k] = true; x.exp.hist.unshift({ ...FILES[k], when: `Today · ${now()}` }); });
            toast("Files generated. Downloads run in the production build.");
          }}>Generate files</AsyncButton>
        )}
      </div>
    </div>
  );

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / <b>Export Pack</b></>}>
        <button className="btn">Export settings</button>
        <button className="btn">Share project</button>
      </TopBar>
      <main className="content">
        <Stepper current="export" />
        <div className="card pad" style={{ marginBottom: 18, background: "var(--navy)", color: "#fff", borderColor: "var(--navy)" }}>
          <div className="row between">
            <div>
              <div className="eyebrow" style={{ color: "#9fc0ff" }}>Integrity engine · {open ? `${open} items open` : "all checks cleared"}</div>
              <h2 style={{ fontSize: 19, marginTop: 4 }}>{open ? "Review copy available; publication export unlocks at green" : "Manuscript approved for publication-ready export"}</h2>
            </div>
            <div className="row" style={{ gap: 24 }}>
              <div className="stat"><b>{open ? "6/7" : "7/7"}</b><span style={{ color: "#b8c7e6" }}>Checks passed</span></div>
              <div className="stat"><b>{d.chapters.length - 1}</b><span style={{ color: "#b8c7e6" }}>Chapters</span></div>
              <div className="stat"><b className="num">{fmt(total)}</b><span style={{ color: "#b8c7e6" }}>Words</span></div>
            </div>
          </div>
        </div>

        <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.4fr)", alignItems: "start", marginBottom: 22 }}>
          <div className="card assembly">
            <div className="pad" style={{ paddingBottom: 8 }}><h2 style={{ fontSize: 15 }}>Assembly file</h2><p className="small muted">Components stitched for export</p></div>
            <div className="list">
              {asm.map(([name, sub, w]) => (
                <div key={name} className="li">
                  <span style={{ color: "var(--good)" }}><Icon name="check" size={14} /></span>
                  <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{name}</b>{sub && <div className="small faint">{sub}</div>}</div>
                  <span className="w">{w != null ? `${fmt(w)} w` : "—"}</span>
                </div>
              ))}
              <div className="li" style={{ background: "var(--surface-2)" }}>
                <b>Total manuscript</b>
                <span className="w" style={{ color: "var(--fg)", fontWeight: 600 }}>{fmt(total)} words</span>
              </div>
            </div>
          </div>
          <div className="stack">
            <ExportCard k="review" title="Review copy" sub="For beta readers and editors" fmts={["PDF", "DOCX"]} text="Annotated review draft; DOCX with track changes, PDF with integrity flags as margin notes." size="4.2 MB" />
            <ExportCard k="pub" title="Publication candidate" sub="KDP and IngramSpark compliant" fmts={["Print-ready PDF", "EPUB 3.0"]} text="Bleed-ready 6×9 PDF and validated EPUB 3.0 with front matter and linked TOC." size="12.8 MB" />
            <ExportCard k="launch" title="Launch & disclosure pack" sub="Metadata, copy, bios and AI ledger" fmts={["ZIP bundle"]} text="ONIX 3.0 record, back-cover copy, short, medium and long bios from Author Voice, the AI-Use Revision Ledger and a press one-sheet." size="2.1 MB" />
          </div>
        </div>

        <div className="grid2" style={{ alignItems: "start" }}>
          <div className="card pad stack">
            <div className="row between">
              <div>
                <h2 style={{ fontSize: 15 }}>Book description <span className="pill new">v2</span></h2>
                <p className="small muted">Retail listing copy built from Book DNA positioning</p>
              </div>
              <AsyncButton className="btn ai" onRun={async () => { await simulate(1200); update((x) => { x.exp.desc = description(x); }); }}>
                <Icon name="spark" />{e.desc ? "Regenerate" : "Generate"}
              </AsyncButton>
            </div>
            {e.desc ? (
              <>
                <Seg items={[["short", "Short"], ["long", "Long"], ["html", "Amazon HTML"]]} value={e.descTab} onChange={(t) => update((x) => { x.exp.descTab = t; })} />
                <textarea
                  className="textarea"
                  id="book-description"
                  style={{ minHeight: 170, ...(e.descTab === "html" ? { fontFamily: "var(--f-mono)", fontSize: 12 } : {}) }}
                  value={e.desc[e.descTab]}
                  onChange={(ev) => update((x) => { x.exp.desc![x.exp.descTab] = ev.target.value; })}
                />
                <button className="btn sm" style={{ alignSelf: "flex-start" }} onClick={() => navigator.clipboard?.writeText(e.desc![e.descTab]).then(() => toast("Copied"), () => toast("Select the text to copy it"))}>Copy</button>
              </>
            ) : (
              <div className="faint small">Not generated yet.</div>
            )}
          </div>
          <div className="card pad stack">
            <div className="row between">
              <div>
                <h2 style={{ fontSize: 15 }}>Cover studio <span className="pill new">v2</span></h2>
                <p className="small muted">Four concepts from title, category and tone, or upload your own</p>
              </div>
              <AsyncButton className="btn ai" onRun={async () => { await simulate(1500); update((x) => { x.exp.covers = genCovers(); x.exp.cover = 0; }); }}>
                <Icon name="spark" />{e.covers ? "New concepts" : "Generate 4 concepts"}
              </AsyncButton>
            </div>
            {e.covers ? (
              <div className="covers">
                {e.covers.map((c, i) => (
                  <button key={i} className={e.cover === i ? "on" : ""} onClick={() => update((x) => { x.exp.cover = i; })} aria-label={`Cover concept ${i + 1}`}>
                    <div className="cover" style={{ background: c.bg, color: c.fg, textAlign: c.al }}>
                      <small>{c.top}</small>
                      <div><h3 style={coverFont(c)}>{d.book.title}</h3><div style={{ fontSize: 10, marginTop: 6, opacity: 0.8 }}>{c.sub}</div></div>
                      <small>Jack E. Franke</small>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="faint small">No concepts yet.</div>
            )}
            <label className="btn sm" style={{ alignSelf: "flex-start" }}>
              <Icon name="upload" />Upload cover
              <input type="file" accept="image/*" hidden id="cover-upload" onChange={(ev) => ev.target.files?.[0] && toast(`Cover uploaded: ${ev.target.files[0].name}`)} />
            </label>
          </div>
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <div className="pad" style={{ paddingBottom: 6 }}><h2 style={{ fontSize: 15 }}>Export history</h2></div>
          <div className="list">
            {e.hist.map((h, i) => (
              <div key={h.name + i} className="li small">
                <span className="chtag" style={{ fontSize: 11.5 }}>{h.name}</span>
                <span className="muted">{h.kind}</span>
                <span className="faint num" style={{ marginLeft: "auto" }}>{h.size} · {h.when}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
