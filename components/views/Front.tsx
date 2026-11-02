"use client";

import Link from "next/link";
import { useState } from "react";
import { useApp, useData } from "@/lib/store";
import { bios, fingerprint, positioning, simulate, titleOptions } from "@/lib/ai";
import { fmt } from "@/lib/status";
import type { AppData, BioLength } from "@/lib/types";
import { AsyncButton, Icon, PageHead, SampleTag, Seg, Stepper, Tabs, TopBar } from "../ui";

type Up = (fn: (d: AppData) => void) => void;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label>
        {label}
        {hint && <> <span>{hint}</span></>}
      </label>
      {children}
    </div>
  );
}

function Area({ label, hint, value, max, onChange }: { label: string; hint?: string; value: string; max?: number; onChange: (v: string) => void }) {
  return (
    <Field label={label} hint={hint}>
      <textarea className="textarea" rows={3} value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      {max && <div className="count num">{value.length} / {max}</div>}
    </Field>
  );
}

const CATEGORIES = ["Leadership & management", "Business strategy", "Memoir & biography", "Self-development", "History", "Science & technology", "Education", "Other nonfiction"];
const AUDIENCES = ["Mid-career professionals", "Executives & leaders", "Managers", "Entrepreneurs", "Educators", "Graduate students", "Military & government"];

/* ---------------- Book DNA ---------------- */
export function BookDNA() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const n = d.dna;
  const [tag, setTag] = useState("");
  const set = (k: keyof AppData["dna"], v: unknown) => update((x) => { (x.dna as unknown as Record<string, unknown>)[k] = v; if (k === "title") x.book.title = v as string; });
  const addTag = () => {
    if (!tag.trim()) return;
    update((x) => { x.dna.tags.push(tag.trim()); });
    setTag("");
  };
  const assist = async (k: "title" | "topic") => {
    await simulate(700);
    if (k === "topic") set("topic", "How leaders read unspoken signals in high-stakes rooms");
    toast("AI assist checked this field against your Book DNA");
  };

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / <b>Book DNA</b></>}>
        <span className={`pill ${n.locked ? "good" : "warn"}`}>{n.locked ? "Spec locked" : "Spec unlocked"}</span>
        <Link className="btn primary" href="/market">Save and continue</Link>
      </TopBar>
      <main className="content">
        <Stepper current="book-dna" />
        <PageHead title="Book DNA profile" sub="Every strong nonfiction book starts with total clarity on what it is, who it is for, and what it promises. This profile drives every AI decision downstream." />
        <Tabs items={[["identity", "Identity"], ["positioning", "Positioning"], ["specs", "Specs"]]} value={n.tab} newBadge={["positioning", "specs"]} onChange={(v) => set("tab", v)} />

        {n.tab === "identity" && (
          <div className="grid2">
            <div className="card pad stack">
              <div>
                <h2 style={{ fontSize: 15 }}>Project identity</h2>
                <p className="muted small">The foundational facts that define the project</p>
              </div>
              <Field label="Working title" hint="you can refine this in the Title Lab">
                <div className="row" style={{ flexWrap: "nowrap", gap: 6 }}>
                  <input className="input" id="dna-title" value={n.title} onChange={(e) => set("title", e.target.value)} />
                  <AsyncButton className="btn ai sm" busyLabel="" onRun={() => assist("title")} title="AI assist" aria-label="AI assist for title"><Icon name="spark" /></AsyncButton>
                </div>
              </Field>
              <Field label="Category">
                <select className="select" id="dna-category" value={n.category} onChange={(e) => set("category", e.target.value)}>
                  {CATEGORIES.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Book topic">
                <div className="row" style={{ flexWrap: "nowrap", gap: 6 }}>
                  <input className="input" id="dna-topic" value={n.topic} onChange={(e) => set("topic", e.target.value)} />
                  <AsyncButton className="btn ai sm" busyLabel="" onRun={() => assist("topic")} title="AI assist" aria-label="AI assist for topic"><Icon name="spark" /></AsyncButton>
                </div>
              </Field>
              <Field label="Target audience" hint="select all that apply">
                <div className="chips">
                  {AUDIENCES.map((a) => (
                    <button key={a} className={`chip ${n.audience.includes(a) ? "on" : ""}`} onClick={() => update((x) => { const i = x.dna.audience.indexOf(a); if (i < 0) x.dna.audience.push(a); else x.dna.audience.splice(i, 1); })}>
                      {a}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <div className="card pad stack">
              <div>
                <h2 style={{ fontSize: 15 }}>Book promise</h2>
                <p className="muted small">The contract you make with the reader on page one</p>
              </div>
              <Area label="Stance on topic" hint="optional" value={n.stance} onChange={(v) => set("stance", v)} />
              <Area label="What makes this book stand out" value={n.standout} onChange={(v) => set("standout", v)} />
              <Area label="Core promise" hint="what transformation does the reader undergo?" max={300} value={n.promise} onChange={(v) => set("promise", v)} />
              <Area label="Central thesis" hint="the one argument the book defends" max={500} value={n.thesis} onChange={(v) => set("thesis", v)} />
              <p className="small" style={{ background: "var(--accent-soft)", color: "var(--accent)", padding: "10px 12px", borderRadius: 7 }}>
                Your thesis is the evaluative spine of the Integrity Engine. Every claim in the manuscript is tested against it.
              </p>
            </div>
          </div>
        )}

        {n.tab === "positioning" && (
          <>
            <div className="card pad stack" style={{ marginBottom: 16 }}>
              <div className="row between">
                <div>
                  <h2 style={{ fontSize: 15 }}>Book focus</h2>
                  <p className="muted small">Pick at least 5 focus areas. They steer the positioning and the outline.</p>
                </div>
                <span className="faint small num">{n.tags.length} selected</span>
              </div>
              <div className="chips">
                {n.tags.map((t, i) => (
                  <span key={t + i} className="chip on">
                    {t}
                    <button className="x" onClick={() => update((x) => { x.dna.tags.splice(i, 1); })} aria-label={`Remove ${t}`}>×</button>
                  </span>
                ))}
              </div>
              <div className="row">
                <input className="input" id="dna-tag" placeholder="Add a focus tag and press Enter" style={{ flex: 1, minWidth: 200 }} value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} />
                <button className="btn" onClick={addTag}>Add</button>
                <AsyncButton className="btn ai" onRun={async () => { await simulate(1300); set("positioning", positioning()); }}>
                  <Icon name="spark" />Generate positioning with focus
                </AsyncButton>
              </div>
            </div>
            {n.positioning ? (
              <div className="grid2">
                <div className="card pad stack">
                  <div className="eyebrow">Unique selling proposition</div>
                  <textarea className="textarea" rows={4} value={n.positioning.usp} onChange={(e) => update((x) => { x.dna.positioning!.usp = e.target.value; })} />
                  <div className="eyebrow">Differentiation</div>
                  <textarea className="textarea" rows={5} value={n.positioning.diff} onChange={(e) => update((x) => { x.dna.positioning!.diff = e.target.value; })} />
                </div>
                <div className="card pad stack">
                  <div className="row between">
                    <div className="eyebrow">Key selling points</div>
                    <button className="btn sm" onClick={() => update((x) => { x.dna.positioning!.points.push("New selling point"); })}><Icon name="plus" />Add point</button>
                  </div>
                  <div className="stack" style={{ gap: 6 }}>
                    {n.positioning.points.map((pt, i) => (
                      <div key={i} className="row" style={{ gap: 6, flexWrap: "nowrap", alignItems: "flex-start" }}>
                        <span className="faint" style={{ paddingTop: 8 }}>•</span>
                        <textarea className="textarea" rows={2} style={{ minHeight: 0, padding: "6px 9px", flex: 1 }} value={pt} onChange={(e) => update((x) => { x.dna.positioning!.points[i] = e.target.value; })} />
                        <button className="iconbtn" onClick={() => update((x) => { x.dna.positioning!.points.splice(i, 1); })} aria-label="Delete point"><Icon name="trash" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="grid2" style={{ gap: 12 }}>
                    <div><div className="eyebrow">Proposed audience</div><p className="small" style={{ marginTop: 4 }}>{n.positioning.aud}</p></div>
                    <div><div className="eyebrow">Proposed tone</div><p className="small" style={{ marginTop: 4 }}>{n.positioning.tone}</p></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card pad" style={{ textAlign: "center", color: "var(--fg-2)" }}>No positioning yet. Generate it from your focus tags, then edit any line.</div>
            )}
          </>
        )}

        {n.tab === "specs" && (
          <div className="card pad stack">
            <div className="row between">
              <div>
                <h2 style={{ fontSize: 15 }}>Book specs</h2>
                <p className="muted small">Locked specs propagate to the Outline and are checked by Integrity point 7.</p>
              </div>
              <button className="btn" onClick={() => { set("locked", !n.locked); toast(n.locked ? "Specs unlocked for editing" : "Specs locked. Outline and Integrity now check against them."); }}>
                {n.locked ? "Unlock to edit" : "Lock specs"}
              </button>
            </div>
            <Field label="Word-count range">
              <Seg items={["20k–30k", "30k–40k", "40k–50k", "50k–60k", "60k–70k", "70k–80k"].map((w) => [w, w] as [string, string])} value={n.words} disabled={n.locked} onChange={(v) => set("words", v)} />
            </Field>
            <Field label="Number of chapters">
              <Seg items={[8, 9, 10, 11, 12, 13, 14, 15, 16].map((c) => [c, String(c)] as [number, string])} value={n.chapters} disabled={n.locked} onChange={(v) => set("chapters", v)} />
            </Field>
            <div className="grid3">
              {([["Structure", "structure", ["Problem → Solution", "Chronological", "Framework", "Narrative", "Q&A"]], ["Tone", "tone", ["Authoritative, conversational", "Academic", "Conversational", "Inspirational", "Pragmatic"]], ["Reading level", "level", ["General professional", "Executive", "Academic", "Introductory"]]] as const).map(([l, k, opts]) => (
                <Field key={k} label={l}>
                  <select className="select" id={`dna-${k}`} value={n[k]} disabled={n.locked} onChange={(e) => set(k, e.target.value)}>
                    {opts.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Field>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}

/* ---------------- Market Intel ---------------- */
export function MarketIntel() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const m = d.market;
  const [comp, setComp] = useState("");
  const [custom, setCustom] = useState(m.custom);
  const pinned = m.comps.filter((c) => c.pin);

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / <b>Market Intel</b></>}>
        <span className="pill new">New in v2</span>
        <Link className="btn primary" href="/voice">Save and continue</Link>
      </TopBar>
      <main className="content">
        <Stepper current="market" />
        <PageHead title="Market Intel" sub="See where the book sits among its competitors before you outline it, then pick a title that names the gap." />
        <Tabs items={[["comps", "Comp titles"], ["titles", "Title Lab"]]} value={m.tab} onChange={(v) => update((x) => { x.market.tab = v; })} />

        {m.tab === "comps" ? (
          <div className="grid2" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)", alignItems: "start" }}>
            <div className="card">
              <div className="pad row between" style={{ paddingBottom: 12 }}>
                <div>
                  <h2 style={{ fontSize: 15 }}>Comparable titles</h2>
                  <p className="muted small">Ranked by relevance to your Book DNA. Pin the ones you position against.</p>
                </div>
                <AsyncButton className="btn ai" onRun={async () => { await simulate(1200); update((x) => { x.market.comps.sort((a, b) => b.rel - a.rel); }); toast(`Analysis refreshed: ${m.comps.length} comps ranked by relevance`); }}>
                  <Icon name="spark" />Re-run analysis
                </AsyncButton>
              </div>
              <div className="list">
                {m.comps.map((c, i) => (
                  <div key={c.t + i} className={`li ${c.rel < 30 ? "dim" : ""}`}>
                    <div className="minicover" style={{ background: c.c }}>{c.t.split(" ").map((w) => w[0]).join("").slice(0, 3)}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 13.5 }}>{c.t}</b>
                      <div className="small muted">{c.a}</div>
                      {c.rel < 30 && <div className="small" style={{ color: "var(--warn)" }}>Low relevance: outside your category</div>}
                    </div>
                    <div className="rel">
                      <div className="prog"><i style={{ width: `${c.rel}%` }} /></div>
                      <div className="small faint num">{c.rel}% match</div>
                    </div>
                    <button className={`iconbtn ${c.pin ? "on" : ""}`} onClick={() => update((x) => { x.market.comps[i].pin = !c.pin; })} aria-label="Pin as positioning anchor" title="Pin as positioning anchor"><Icon name="pin" /></button>
                    <button className="iconbtn" onClick={() => update((x) => { x.market.comps.splice(i, 1); })} aria-label="Remove"><Icon name="trash" /></button>
                  </div>
                ))}
              </div>
              <div className="pad row" style={{ borderTop: "1px solid var(--line)" }}>
                <input className="input" id="comp-add" placeholder="Add a title manually" style={{ flex: 1, minWidth: 180 }} value={comp} onChange={(e) => setComp(e.target.value)} />
                <button className="btn" onClick={() => { if (!comp.trim()) return; update((x) => { x.market.comps.push({ t: comp.trim(), a: "Added manually", rel: 50, c: "#4b5563", pin: false }); }); setComp(""); }}>Add</button>
              </div>
            </div>
            <div className="card pad stack">
              <div className="eyebrow">Gap readout</div>
              <p style={{ fontSize: 13.5 }}>
                Your pinned comps ({pinned.length ? pinned.map((c) => c.t).join(", ") : "none yet"}) teach what to say in a hard conversation and how cultures differ. None of them teaches how to <b>read</b> a room before you speak, or gives a way to assess that skill.
              </p>
              <p className="small muted">This gap feeds the Differentiation field in Book DNA.</p>
              <div className="eyebrow" style={{ marginTop: 6 }}>Category signals</div>
              <div className="chips">
                <span className="chip">Practical frameworks</span>
                <span className="chip">Story-led chapters</span>
                <span className="chip">Self-assessment tools</span>
              </div>
              <div><SampleTag /></div>
            </div>
          </div>
        ) : (
          <div className="card pad stack">
            <div className="row between">
              <div>
                <h2 style={{ fontSize: 15 }}>Choose the title</h2>
                <p className="muted small">A strong title captures attention and states the book&apos;s value. Each option is checked for length, keywords and collisions with pinned comps.</p>
              </div>
              <AsyncButton className="btn ai" onRun={async () => { await simulate(1400); update((x) => { x.market.titles = titleOptions(); }); }}>
                <Icon name="spark" />{m.titles ? "Regenerate" : "Generate"} 10 title options
              </AsyncButton>
            </div>
            {m.titles ? (
              <div className="stack" style={{ gap: 8 }}>
                {m.titles.map((t, i) => (
                  <button key={i} className={`titleopt ${m.chosen === i ? "on" : ""}`} onClick={() => { update((x) => { x.market.chosen = i; x.book.title = t.t; x.book.subtitle = t.s; x.dna.title = t.t; }); toast(`Title set: ${t.t}: ${t.s}`); }}>
                    <b>{t.t}<span style={{ fontWeight: 400 }}>: {t.s}</span></b>
                    <span className="why">{t.why}</span>
                    <span className="checks">
                      <span className={`pill ${t.len <= 120 ? "good" : "warn"}`}>{t.len} characters</span>
                      <span className="pill good">Keyword: {t.kw}</span>
                      {t.clash ? <span className="pill warn">Close to a pinned comp</span> : <span className="pill good">No comp collision</span>}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="faint small">No options yet.</div>
            )}
            <div className="field" style={{ borderTop: "1px solid var(--line)", paddingTop: 14 }}>
              <label htmlFor="custom-title">Or enter a custom title</label>
              <div className="row">
                <input className="input" id="custom-title" placeholder="Title: Subtitle" style={{ flex: 1, minWidth: 200 }} value={custom} onChange={(e) => setCustom(e.target.value)} />
                <button className="btn" onClick={() => { const v = custom.trim(); if (!v) return; const [a, ...b] = v.split(":"); update((x) => { x.market.custom = v; x.book.title = a.trim(); x.dna.title = a.trim(); x.book.subtitle = b.join(":").trim(); }); toast("Custom title set"); }}>Use this title</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

/* ---------------- Author Voice ---------------- */
export function AuthorVoice() {
  const d = useData();
  const update: Up = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const v = d.voice;
  const [sample, setSample] = useState("");
  const [src, setSrc] = useState("");
  const f = v.fingerprint;
  const bioFields: [string, keyof AppData["voice"]["bio"]][] = [
    ["Professional background *", "background"], ["Education", "education"], ["Previous publications", "pubs"], ["Achievements", "achieve"],
    ["Affiliations", "affil"], ["Personal details", "personal"], ["Website / social", "web"],
  ];

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / <b>Author Voice</b></>}>
        <span className="pill new">New in v2</span>
        <Link className="btn primary" href="/vault">Save and continue</Link>
      </TopBar>
      <main className="content">
        <Stepper current="voice" />
        <PageHead title="Author Voice" sub="Teach the system how you write before it writes anything. The persona and bio flow into Chapter Studio and the Export launch pack." />
        <Tabs items={[["persona", "Persona & samples"], ["bio", "Author bio"]]} value={v.tab} onChange={(t) => update((x) => { x.voice.tab = t; })} />

        {v.tab === "persona" ? (
          <div className="grid2" style={{ alignItems: "start" }}>
            <div className="card pad stack">
              <Field label="Saved persona">
                <select className="select" id="persona-select"><option>Dr. Jack E. Franke, leadership register</option><option>Create new persona</option></select>
              </Field>
              <Field label="Author name">
                <div className="row" style={{ flexWrap: "nowrap" }}>
                  <input className="input" id="voice-name" value={v.name} onChange={(e) => update((x) => { x.voice.name = e.target.value; })} />
                  <button className={`chip ${v.pen ? "on" : ""}`} onClick={() => update((x) => { x.voice.pen = !x.voice.pen; })}>Pen name</button>
                </div>
              </Field>
              <Field label="Inspired by" hint="separate authors with commas">
                <input className="input" id="voice-inspired" value={v.inspired} onChange={(e) => update((x) => { x.voice.inspired = e.target.value; })} />
              </Field>
              <Area label="Author description" value={v.desc} onChange={(val) => update((x) => { x.voice.desc = val; })} />
              <Field label="Writing samples" hint="at least 200 words each">
                {v.samples.map((s, i) => (
                  <div key={i} className="row between" style={{ padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 7 }}>
                    <span className="small"><b>{s.src}</b> · <span className="num">{fmt(s.words)}</span> words</span>
                    <button className="iconbtn" onClick={() => update((x) => { x.voice.samples.splice(i, 1); })} aria-label="Remove sample"><Icon name="trash" /></button>
                  </div>
                ))}
                <textarea className="textarea" id="sample-in" placeholder="Paste a writing sample (200+ words)" value={sample} onChange={(e) => setSample(e.target.value)} />
                <div className="row">
                  <input className="input" id="sample-src" placeholder="Source (optional)" style={{ flex: 1 }} value={src} onChange={(e) => setSrc(e.target.value)} />
                  <button className="btn" onClick={() => {
                    const b = sample.trim();
                    if (!b) return toast("Paste a sample first");
                    const w = b.split(/\s+/).length;
                    update((x) => { x.voice.samples.push({ src: src.trim() || "Pasted sample", words: w }); });
                    setSample(""); setSrc("");
                    toast(w < 200 ? `Added. ${w} words is below the 200 recommended.` : "Sample added");
                  }}><Icon name="plus" />Add sample</button>
                </div>
              </Field>
            </div>
            <div className="card pad stack">
              <div className="row between">
                <div>
                  <h2 style={{ fontSize: 15 }}>Voice fingerprint</h2>
                  <p className="muted small">Chapter Studio writes to this; Integrity scores against it.</p>
                </div>
                <AsyncButton className="btn ai" onRun={async () => { await simulate(1300); update((x) => { x.voice.fingerprint = fingerprint(); }); }}>
                  <Icon name="spark" />{f ? "Re-analyze" : "Analyze samples"}
                </AsyncButton>
              </div>
              {f ? (
                <>
                  <div className="grid2" style={{ gap: 10 }}>
                    {f.stats.map(([k, val]) => (
                      <div key={k} style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 7 }}>
                        <div className="faint small">{k}</div>
                        <b className="num" style={{ fontSize: 16 }}>{val}</b>
                      </div>
                    ))}
                  </div>
                  <div className="eyebrow">Signature moves</div>
                  <ul style={{ margin: 0, paddingLeft: 18 }} className="small">{f.moves.map((x) => <li key={x}>{x}</li>)}</ul>
                  <div className="eyebrow">Avoid</div>
                  <div className="chips">{f.avoid.map((x) => <span key={x} className="chip">{x}</span>)}</div>
                </>
              ) : (
                <div className="faint small" style={{ padding: "20px 0" }}>Add samples, then analyze. The fingerprint is built only from the samples you provide.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid2" style={{ alignItems: "start" }}>
            <div className="card pad stack">
              <div className="row between">
                <h2 style={{ fontSize: 15 }}>Bio details</h2>
                <span className="faint small">Leave blank anything that does not apply</span>
              </div>
              <div className="grid2" style={{ gap: 12 }}>
                <Field label="Author name *"><input className="input" id="bio-name" value={v.name} onChange={(e) => update((x) => { x.voice.name = e.target.value; })} /></Field>
                <Field label="Author type">
                  <select className="select" id="bio-type" value={v.pen ? "Pen name" : "Personal name"} onChange={(e) => update((x) => { x.voice.pen = e.target.value === "Pen name"; })}>
                    <option>Personal name</option><option>Pen name</option>
                  </select>
                </Field>
                {bioFields.map(([l, k]) => (
                  <Field key={k} label={l}>
                    <input className="input" id={`bio-${k}`} value={v.bio[k]} onChange={(e) => update((x) => { x.voice.bio[k] = e.target.value; })} />
                  </Field>
                ))}
              </div>
              <AsyncButton className="btn ai" style={{ alignSelf: "flex-start" }} onRun={async () => { await simulate(1200); update((x) => { x.voice.bios = bios(x); }); }}>
                <Icon name="spark" />Generate biography
              </AsyncButton>
            </div>
            <div className="card pad stack">
              <div className="row between">
                <h2 style={{ fontSize: 15 }}>Biography variants</h2>
                <Seg<BioLength> items={[["short", "Short"], ["medium", "Medium"], ["long", "Long"]]} value={v.bioTab} onChange={(t) => update((x) => { x.voice.bioTab = t; })} />
              </div>
              {v.bios ? (
                <>
                  <textarea className="textarea" style={{ minHeight: 180, fontFamily: "var(--f-prose)", fontSize: 15 }} value={v.bios[v.bioTab]} onChange={(e) => update((x) => { x.voice.bios![x.voice.bioTab] = e.target.value; })} />
                  <div className="row between small">
                    <span className="faint num">{v.bios[v.bioTab].split(/\s+/).filter(Boolean).length} words</span>
                    <span className="pill good">Every claim traces to a field</span>
                  </div>
                </>
              ) : (
                <div className="faint small" style={{ padding: "20px 0" }}>Generate to create short, medium and long versions. Each line comes only from the fields on the left.</div>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
