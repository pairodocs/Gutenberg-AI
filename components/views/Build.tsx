"use client";

import { useRef, useState } from "react";
import { useApp, useData } from "@/lib/store";
import { craftSections, simulate } from "@/lib/ai";
import { PARTS } from "@/lib/sample-data";
import { fmt, manuscriptWords } from "@/lib/status";
import type { AppData, Source, SourceType } from "@/lib/types";
import { AsyncButton, Icon, PageHead, SampleTag, Seg, Stepper, Tabs, TopBar } from "../ui";
import Link from "next/link";

const TYPES: Record<AppData["vault"]["filter"], SourceType | null> = { All: null, PDF: "pdf", Links: "link", Audio: "audio", Notes: "notes" };
const tierCls = (t: string) =>
  t.startsWith("Peer") || t.startsWith("Gov") ? "good" : t.startsWith("Unver") ? "warn" : t.startsWith("Personal") ? "new" : t.startsWith("Pending") ? "mute" : "info";

export function ResearchVault() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const v = d.vault;
  const [url, setUrl] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const list = v.sources.filter((s) => !TYPES[v.filter] || s.type === TYPES[v.filter]);
  const processed = v.sources.filter((s) => s.st.startsWith("AI")).length;
  const mapped = new Set(v.sources.flatMap((s) => s.ch)).size;

  function addSource(t: string, o: string, type: SourceType, st: string) {
    const id = Math.max(-1, ...useApp.getState().data.vault.sources.map((s) => s.id)) + 1;
    update((x) => { x.vault.sources.unshift({ id, t, o, tier: "Pending review", type, ch: [], st }); });
    toast("Added to vault. Mapping to chapters…");
    setTimeout(() => {
      update((x) => {
        const s = x.vault.sources.find((y: Source) => y.id === id);
        if (s) { s.st = "AI-processed"; s.ch = [1 + (id % 12)]; s.tier = type === "link" ? "Unverified / opinion" : "Personal narrative"; }
      });
    }, 1600);
  }
  const fileType = (name: string): SourceType => (/\.pdf$/i.test(name) ? "pdf" : /\.(mp3|m4a|wav)$/i.test(name) ? "audio" : "notes");
  const addFiles = (files: FileList | null) => files && Array.from(files).forEach((f) => addSource(f.name, "Uploaded file", fileType(f.name), `Processing · ${(f.size / 1048576).toFixed(1)} MB`));

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / <b>Research Vault</b></>}>
        <AsyncButton className="btn ai" onRun={async () => { await simulate(1500); update((x) => { x.vault.sources.forEach((s) => { if (s.st.startsWith("Pending")) s.st = "AI-processed · reviewed"; }); }); toast("Synthesis done: 3 evidence gaps remain (Ch 4, Ch 11, Ch 12)"); }}>
          <Icon name="spark" />Run vault synthesis
        </AsyncButton>
        <Link className="btn primary" href="/outline">Continue to outline</Link>
      </TopBar>
      <main className="content">
        <Stepper current="vault" />
        <PageHead title="Research Vault" sub="Each source is parsed, its key claims extracted, its reliability tiered, and mapped to the chapters it supports." right={<SampleTag />} />
        <div className="grid3" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", marginBottom: 18 }}>
          {([[v.sources.length, "Sources ingested"], [processed, "AI-processed"], [`${mapped} / 12`, "Chapters mapped"], [3, "Evidence gaps"]] as const).map(([n, l]) => (
            <div key={l} className="card pad stat"><b>{n}</b><span>{l}</span></div>
          ))}
        </div>
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ padding: "0 12px" }}>
            <Tabs items={[["file", "Upload files"], ["url", "Add URL"], ["notes", "Add text / notes"]]} value={v.tab} newBadge={["notes"]} onChange={(t) => update((x) => { x.vault.tab = t; })} />
          </div>
          <div className="pad" style={{ paddingTop: 0 }}>
            {v.tab === "file" && (
              <label
                className={`dropzone${over ? " over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}
              >
                <Icon name="upload" size={22} style={{ color: "var(--fg-3)" }} />
                <b>Drop PDFs, transcripts or notes here</b>
                <span className="small muted">.pdf, .doc, .txt, .md, .csv, audio</span>
                <span className="btn sm">Browse files</span>
                <input ref={fileRef} type="file" id="vault-upload" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
              </label>
            )}
            {v.tab === "url" && (
              <div className="row">
                <input className="input" id="vault-url" placeholder="https://example.com/research" style={{ flex: 1, minWidth: 220 }} value={url} onChange={(e) => setUrl(e.target.value)} />
                <button className="btn primary" onClick={() => { if (!url.trim()) return; addSource(url.trim().replace(/^https?:\/\//, ""), "Web page", "link", "Processing · URL"); setUrl(""); }}><Icon name="plus" />Add</button>
              </div>
            )}
            {v.tab === "notes" && (
              <div className="stack" style={{ gap: 8 }}>
                <input className="input" id="vault-note-title" placeholder="Note title" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} />
                <textarea className="textarea" id="vault-note-body" placeholder="Paste research notes, interview excerpts or quotes" value={noteBody} onChange={(e) => setNoteBody(e.target.value)} />
                <button className="btn primary" style={{ alignSelf: "flex-start" }} onClick={() => {
                  if (!noteBody.trim()) return toast("Add some text first");
                  addSource(noteTitle.trim() || "Untitled note", "Author notes", "notes", `Processing · ${fmt(noteBody.trim().split(/\s+/).length)} words`);
                  setNoteTitle(""); setNoteBody("");
                }}><Icon name="plus" />Add to vault</button>
              </div>
            )}
          </div>
        </div>
        <div className="section-title">
          <h2>Source intelligence grid · <span className="num">{list.length}</span></h2>
          <Seg items={(Object.keys(TYPES) as AppData["vault"]["filter"][]).map((k) => [k, k] as [typeof k, string])} value={v.filter} onChange={(f) => update((x) => { x.vault.filter = f; })} />
        </div>
        <div className="srcgrid">
          {list.map((s) => (
            <div key={s.id} className="card src">
              <h4>{s.t}</h4>
              <div className="small muted">{s.o}</div>
              <div className="row" style={{ gap: 6 }}>
                <span className={`pill ${tierCls(s.tier)}`}>{s.tier}</span>
                {s.ch.map((c) => <span key={c} className="chtag">Ch {c}</span>)}
              </div>
              <div className="small faint">{s.st}</div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

export function OutlineArchitect() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const [crafting, setCrafting] = useState(false);
  const total = manuscriptWords(d);
  const [lo, hi] = d.dna.words.replace(/k/g, "").split("–").map((x) => Number(x) * 1000);
  const ok = total >= lo && total <= hi;
  const nCh = d.chapters.length - 1;

  async function craft() {
    setCrafting(true);
    for (const c of useApp.getState().data.chapters) {
      if (c.n && !c.secs.length) {
        await simulate(380);
        update((x) => { x.chapters[c.n].secs = craftSections(c); });
      }
    }
    setCrafting(false);
    toast("Sections crafted for every chapter");
  }

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / <b>Outline Architect</b></>}>
        <button className="btn ai" onClick={craft} disabled={crafting}>
          {crafting ? <><span className="spin" />Crafting…</> : <><Icon name="spark" />Craft sections</>}
        </button>
        <button className="btn primary" onClick={() => {
          if (d.chapters.some((c) => c.n && !c.secs.length)) return toast("Craft sections for every chapter before approving");
          update((x) => { x.outline.approved = true; });
          toast("Outline approved. Chapter Studio is unlocked.");
        }}>{d.outline.approved ? "Outline approved" : "Approve outline"}</button>
      </TopBar>
      <main className="content">
        <Stepper current="outline" />
        <PageHead title="Outline Architect" sub="Chapter structure and argument arc. Word budgets are checked live against the range locked in Book DNA." right={<SampleTag />} />
        {crafting && (
          <div className="warnbar" role="status">
            <Icon name="x" size={15} />
            <span><b>Do not leave this page.</b> Sections are being crafted; leaving loses unsaved work.</span>
          </div>
        )}
        <div className="card pad budget" style={{ marginBottom: 18 }}>
          <div>
            <div className="eyebrow">Word budget</div>
            <b className="num" style={{ fontSize: 20 }}>{fmt(total)}</b> <span className="muted small num">of {d.dna.words} target</span>
          </div>
          <div className="prog"><i style={{ width: `${Math.min(100, (total / hi) * 100)}%`, background: ok ? "var(--good)" : "var(--warn)" }} /></div>
          <span className={`pill ${ok ? "good" : "warn"}`}>{ok ? "Within spec" : "Outside Book DNA range"}</span>
          <span className={`pill ${nCh === d.dna.chapters ? "good" : "warn"}`}>{nCh} of {d.dna.chapters} chapters</span>
          <span className="pill mute">{d.dna.structure}</span>
        </div>
        <div className="kanban">
          {PARTS.map((p, pi) => {
            const chs = d.chapters.filter((c) => c.part === pi);
            const w = chs.reduce((a, c) => a + Number(c.budget), 0);
            return (
              <div key={p} className="col">
                <h3><span>{p}</span><span className="num">{fmt(w)}</span></h3>
                {chs.map((c) => (
                  <div key={c.n} className="card ch">
                    <h4>{c.n > 0 && <span className="faint num">Ch {c.n} · </span>}{c.title}</h4>
                    <div className="nums">
                      <span className="num">{c.secs.length || "–"} sections</span>
                      <span>·</span>
                      <input className="w" type="number" step={100} value={c.budget} aria-label={`Word budget for ${c.title}`} onChange={(e) => update((x) => { x.chapters[c.n].budget = Math.max(0, Number(e.target.value) || 0); })} />
                      <span>words</span>
                    </div>
                    {c.n > 0 && (c.secs.length ? (
                      <div className="subs">{c.secs.map((s) => <div key={s.id}><b>{s.id}</b>{s.t}</div>)}</div>
                    ) : (
                      <div className="small faint">Sections not crafted yet</div>
                    ))}
                  </div>
                ))}
                {pi > 0 && (
                  <button className="btn sm ghost" onClick={() => update((x) => { x.chapters.push({ n: x.chapters.length, title: "New chapter", part: pi, budget: 5000, secs: [] }); })}>
                    <Icon name="plus" />Add chapter
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
