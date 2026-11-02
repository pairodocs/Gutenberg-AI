"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp, useData } from "@/lib/store";
import { AGENTS, applyAgent, brief, sectionText, simulate, type Agent } from "@/lib/ai";
import { PARTS } from "@/lib/sample-data";
import { allSecs, findSec, now } from "@/lib/status";
import type { AppData } from "@/lib/types";
import { Icon, Stepper, TopBar } from "../ui";

function logRev(x: AppData, agent: string, id: string, before: string | null, after: string, full: string[] | null) {
  x.studio.revK += 1;
  x.studio.revs.push({ k: x.studio.revK, agent, id, before, after, time: now(), full });
}

export function ChapterStudio() {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const router = useRouter();
  const cur = findSec(d, d.studio.active) ?? findSec(d, "1.1")!;
  const secs = allSecs(d);
  const done = secs.filter((s) => s.text).length;

  const [extRev, setExtRev] = useState(0);
  const [gen, setGen] = useState<{ total: number; done: number; cur: string } | null>(null);
  const [writing, setWriting] = useState(false);
  const [focus, setFocus] = useState(false);
  const [bar, setBar] = useState<{ top: number; left: number } | null>(null);
  const stopRef = useRef(false);
  const rangeRef = useRef<Range | null>(null);
  const edRef = useRef<HTMLDivElement>(null);

  // React never manages the editor's children: its HTML is written here only when the
  // section changes or an AI action rewrites it, so typing never resets the caret.
  useLayoutEffect(() => {
    if (!edRef.current) return;
    const text = findSec(useApp.getState().data, cur.s.id)?.s.text;
    edRef.current.innerHTML = text ? text.map((p) => `<p>${p}</p>`).join("") : "";
  }, [cur.s.id, extRev]);

  const readEditor = () =>
    edRef.current ? Array.from(edRef.current.querySelectorAll("p")).map((p) => p.innerHTML).filter((x) => x.trim()) : [];

  function onInput() {
    const text = readEditor();
    const id = cur.s.id;
    update((x) => {
      const f = findSec(x, id);
      if (f) f.s.text = text.length ? text : null;
    });
  }

  function onMouseUp() {
    setTimeout(() => {
      const sel = window.getSelection();
      const ed = edRef.current;
      if (!ed || !sel || !sel.rangeCount || sel.isCollapsed || !ed.contains(sel.anchorNode)) return setBar(null);
      rangeRef.current = sel.getRangeAt(0).cloneRange();
      const r = rangeRef.current.getBoundingClientRect();
      setBar({ top: Math.max(8, r.top - 44), left: Math.max(8, Math.min(window.innerWidth - 470, r.left + r.width / 2 - 230)) });
    }, 10);
  }

  useEffect(() => {
    const hide = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".agentbar") && !t.closest("#editor")) setBar(null);
    };
    document.addEventListener("mousedown", hide);
    return () => document.removeEventListener("mousedown", hide);
  }, []);

  function runAgent(agent: Agent) {
    const ed = edRef.current;
    const range = rangeRef.current;
    if (!ed || !range) return;
    const fullBefore = cur.s.text ? cur.s.text.slice() : [];
    const before = range.toString();
    const after = applyAgent(agent, before);
    ed.focus();
    const sel = window.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand("insertText", false, after);
    const text = readEditor();
    const id = cur.s.id;
    update((x) => {
      const f = findSec(x, id);
      if (f) f.s.text = text;
      logRev(x, agent, id, before, after, fullBefore);
    });
    rangeRef.current = null;
    setBar(null);
    toast(`${agent} applied. Logged in revision history.`);
  }

  async function genSection() {
    setWriting(true);
    await simulate(900);
    const id = cur.s.id;
    update((x) => {
      const f = findSec(x, id)!;
      const prev = f.s.text ? f.s.text.slice() : null;
      f.s.text = sectionText(f.c, f.s);
      logRev(x, "Generate section", id, null, `${f.s.text.length} paragraphs written from brief, voice fingerprint and vault`, prev);
    });
    setExtRev((r) => r + 1);
    setWriting(false);
  }

  async function genRest() {
    const queue = allSecs(useApp.getState().data).filter((s) => !s.text).map((s) => s.id);
    if (!queue.length) return;
    stopRef.current = false;
    let n = 0;
    setGen({ total: queue.length, done: 0, cur: queue[0] });
    for (const id of queue) {
      if (stopRef.current) break;
      setGen({ total: queue.length, done: n, cur: id });
      await simulate(260);
      update((x) => {
        const f = findSec(x, id);
        if (f && !f.s.text) f.s.text = sectionText(f.c, f.s);
      });
      n++;
      setExtRev((r) => r + 1);
    }
    update((x) => {
      logRev(x, "Generate rest of book", "all", null, `${n} sections generated`, null);
      x.integ.last = "just now";
    });
    setGen(null);
    toast(stopRef.current ? `Stopped after ${n} sections` : `${n} sections written. Integrity audit ran automatically.`);
  }

  function revert(k: number) {
    const r = d.studio.revs.find((x) => x.k === k);
    if (!r || !r.full) return;
    update((x) => {
      const f = findSec(x, r.id);
      if (f) f.s.text = r.full!.length ? r.full : null;
      const rr = x.studio.revs.find((y) => y.k === k);
      if (rr) rr.reverted = true;
      x.studio.active = r.id;
    });
    setExtRev((v) => v + 1);
    toast("Reverted");
  }

  const fmtCmd = (cmd: string) => {
    document.execCommand(cmd);
    onInput();
  };

  return (
    <>
      <TopBar crumbs={<>{d.book.title} / Chapter Studio / <b>{cur.c.n ? `Ch ${cur.c.n}` : "Intro"}</b></>}>
        <button className="btn" onClick={() => setFocus((f) => !f)}>{focus ? "Exit focus mode" : "Focus mode"}</button>
        <button className="btn primary" onClick={() => { update((x) => { x.integ.last = "just now"; }); router.push("/integrity"); toast("Draft saved. Integrity audit complete."); }}>
          Save and run integrity check
        </button>
      </TopBar>
      <main className="content">
        <Stepper current="studio" />
        <div className="card genbar">
          {gen ? (
            <>
              <span className="spin" style={{ color: "var(--accent)" }} />
              <b className="small">Generating rest of book</b>
              <div className="prog"><i style={{ width: `${(gen.done / gen.total) * 100}%` }} /></div>
              <span className="small num">{gen.done} / {gen.total} sections</span>
              <button className="btn sm" onClick={() => { stopRef.current = true; }}><Icon name="stop" />Stop</button>
            </>
          ) : (
            <>
              <div>
                <b className="small">Structured writing, one section at a time</b>
                <div className="small muted">You are the author; generation follows your Book DNA, voice fingerprint and mapped sources. Select text to apply an agent.</div>
              </div>
              <div className="prog"><i style={{ width: `${(done / secs.length) * 100}%` }} /></div>
              <span className="small num">{done} / {secs.length} written</span>
              <button className="btn ai" onClick={genRest} disabled={done === secs.length}><Icon name="spark" />Generate rest of book</button>
            </>
          )}
        </div>

        <div className="studio" style={focus ? { gridTemplateColumns: "minmax(0,1fr)" } : undefined}>
          {!focus && (
            <div className="card tree">
              {d.chapters.map((c) => {
                const w = c.secs.filter((s) => s.text).length;
                return (
                  <div key={c.n}>
                    <div className="chap">
                      <span style={{ color: "var(--fg)" }}>{c.n ? `Ch ${c.n} · ` : ""}{c.title.replace("Introduction: ", "")}</span>
                      <span>{c.secs.length ? `${Math.round((w / c.secs.length) * 100)}%` : "–"}</span>
                    </div>
                    {c.secs.length ? (
                      c.secs.map((s) => (
                        <button key={s.id} className={`sec ${s.id === cur.s.id ? "on" : ""}`} data-sec={s.id} onClick={() => { setBar(null); update((x) => { x.studio.active = s.id; }); }}>
                          <span className={`dot ${s.text ? "w" : gen?.cur === s.id ? "g" : ""}`} />
                          <span>{c.n ? <span className="num faint">{s.id} </span> : null}{s.t}</span>
                        </button>
                      ))
                    ) : (
                      <div className="small faint" style={{ padding: "2px 8px 8px 24px" }}>Craft sections in the Outline</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="card editor-wrap">
            <div className="edbar">
              <button className="fmt" onMouseDown={(e) => e.preventDefault()} onClick={() => fmtCmd("bold")} aria-label="Bold">B</button>
              <button className="fmt" onMouseDown={(e) => e.preventDefault()} onClick={() => fmtCmd("italic")} aria-label="Italic"><i>I</i></button>
              <button className="fmt" onMouseDown={(e) => e.preventDefault()} onClick={() => fmtCmd("underline")} aria-label="Underline"><u>U</u></button>
              <button className="fmt" onMouseDown={(e) => e.preventDefault()} onClick={() => fmtCmd("strikeThrough")} aria-label="Strikethrough"><s>S</s></button>
              <div style={{ flex: 1 }} />
              <button className="btn sm ai" onClick={genSection} disabled={writing} data-testid="gen-section">
                {writing ? <><span className="spin" />Writing…</> : <><Icon name="spark" />{cur.s.text ? "Regenerate section" : "Generate section"}</>}
              </button>
            </div>
            <div className="ed-head">
              <div className="eyebrow">{cur.c.n ? `${PARTS[cur.c.part]} · Chapter ${cur.c.n}` : "Front matter"}</div>
              <h2>{cur.c.n ? `${cur.s.id} ${cur.s.t}` : cur.c.title}</h2>
              <p>Brief: {brief(cur.c, cur.s)}</p>
            </div>
            <div
              key={`${cur.s.id}-${extRev}`}
              ref={edRef}
              id="editor"
              className="editor"
              contentEditable
              suppressContentEditableWarning
              data-ph="Empty section. Generate it, or start writing."
              onInput={onInput}
              onMouseUp={onMouseUp}
              onKeyUp={(e) => e.shiftKey && e.key.startsWith("Arrow") && onMouseUp()}
            />
          </div>

          {!focus && (
            <div className="card revs">
              <div className="row between">
                <h3 style={{ fontSize: 13.5 }}>Agent revision history</h3>
                <span className="faint small num">{d.studio.revs.length}</span>
              </div>
              {d.studio.revs.length ? (
                d.studio.revs.slice().reverse().map((r) => (
                  <div key={r.k} className="rev">
                    <div className="row between">
                      <span className="pill new">{r.agent}</span>
                      <span className="faint">{r.id} · {r.time}</span>
                    </div>
                    {r.before ? (
                      <>
                        <del>{r.before.slice(0, 120)}</del>
                        <ins>{r.after.slice(0, 140)}</ins>
                      </>
                    ) : (
                      <span className="muted">{r.after}</span>
                    )}
                    {r.full && !r.reverted && (
                      <button className="btn sm" style={{ alignSelf: "flex-start" }} onClick={() => revert(r.k)}>Revert</button>
                    )}
                    {r.reverted && <span className="faint">Reverted</span>}
                  </div>
                ))
              ) : (
                <p className="small faint" style={{ marginTop: 8 }}>Every AI change lands here with before and after, and feeds the AI-Use Revision Ledger in Export.</p>
              )}
            </div>
          )}
        </div>
      </main>
      {bar && (
        <div className="agentbar" style={{ top: bar.top, left: bar.left }} onMouseDown={(e) => e.preventDefault()}>
          {AGENTS.map((a) => (
            <button key={a} onClick={() => runAgent(a)}>{a}</button>
          ))}
        </div>
      )}
    </>
  );
}
