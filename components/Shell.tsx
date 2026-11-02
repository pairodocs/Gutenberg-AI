"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp, useData } from "@/lib/store";
import { MODULES, unlocked, type IconName } from "@/lib/status";
import { COPILOT_SUGGEST, copilotReply, simulate } from "@/lib/ai";
import type { ModuleId, Route } from "@/lib/types";
import { Icon, Stepper, TopBar } from "./ui";

export function routeOf(pathname: string): Route {
  const seg = pathname.split("/")[1] || "dashboard";
  return seg as Route;
}

function NavLink({ href, label, icon, tag, lock, on }: { href: string; label: string; icon: IconName; tag?: string; lock?: boolean; on: boolean }) {
  return (
    <Link href={href} className={on ? "on" : ""}>
      <Icon name={icon} />
      {label}
      {tag && <span className="tag">{tag}</span>}
      {lock && <Icon name="lock" className="lock" />}
    </Link>
  );
}

function Sidebar() {
  const d = useData();
  const { menu } = useApp((s) => s.ui);
  const route = routeOf(usePathname());
  const used = 1;
  const limit = 10;
  return (
    <aside className={`side${menu ? " open" : ""}`}>
      <div className="brand">
        <b>GutenbergAI</b>
        <span>Author workspace · v2</span>
      </div>
      <nav className="nav">
        <div className="nav-label">Workspace</div>
        <NavLink href="/library" label="Library" icon="lib" on={route === "library"} />
        <NavLink href="/" label="Command center" icon="dash" on={route === "dashboard"} />
        <NavLink href="/tools" label="Tools hub" icon="tools" tag="new" on={route === "tools"} />
        <div className="nav-label">Book modules</div>
        {MODULES.map((m) => (
          <NavLink key={m.id} href={`/${m.id}`} label={m.label} icon={m.icon} tag={m.isNew ? "new" : undefined} lock={!unlocked(d, m.id)} on={route === m.id} />
        ))}
      </nav>
      <div className="usage">
        <div className="row between">
          <span>Books this month</span>
          <span className="num">
            {used} / {limit}
          </span>
        </div>
        <div className="bar">
          <i style={{ width: `${(used / limit) * 100}%` }} />
        </div>
        <small>6 bonus books remaining</small>
      </div>
      <div className="me">
        <div className="avatar">JF</div>
        <div>
          Dr. J. Franke
          <br />
          <small style={{ color: "var(--navy-dim)" }}>Author plan</small>
        </div>
      </div>
    </aside>
  );
}

function Copilot() {
  const d = useData();
  const update = useApp((s) => s.update);
  const setUI = useApp((s) => s.setUI);
  const route = routeOf(usePathname());
  const [pending, setPending] = useState(false);
  const [text, setText] = useState("");
  const msgsRef = useRef<HTMLDivElement>(null);
  const label =
    MODULES.find((m) => m.id === route)?.label ?? (route === "dashboard" ? "Command center" : route === "library" ? "Library" : "Tools hub");

  useEffect(() => {
    msgsRef.current?.scrollTo({ top: msgsRef.current.scrollHeight });
  }, [d.chat.msgs.length, pending]);

  async function ask(q: string) {
    if (!q.trim()) return;
    update((x) => x.chat.msgs.push({ u: true, t: q }));
    setPending(true);
    await simulate(700);
    const reply = copilotReply(route, q, useApp.getState().data);
    update((x) => x.chat.msgs.push({ t: reply }));
    setPending(false);
  }

  return (
    <>
      <div className="scrim" onClick={() => setUI({ copilot: false })} />
      <aside className="drawer" role="dialog" aria-label="Copilot">
        <header>
          <div style={{ flex: 1 }}>
            <b>Copilot</b>
            <small>Read the Room · {label}</small>
          </div>
          <button className="iconbtn" onClick={() => setUI({ copilot: false })} aria-label="Close" style={{ color: "#fff" }}>
            <Icon name="x" />
          </button>
        </header>
        <div className="msgs" ref={msgsRef}>
          {!d.chat.msgs.length && (
            <div className="msg a">I know this book&apos;s Book DNA, outline and vault, and I see which module you&apos;re in. Ask anything about the book.</div>
          )}
          {d.chat.msgs.map((m, i) =>
            m.u ? (
              <div key={i} className="msg u">
                {m.t}
              </div>
            ) : (
              <div key={i} className="msg a" dangerouslySetInnerHTML={{ __html: m.t }} />
            ),
          )}
          {pending && (
            <div className="msg a">
              <span className="spin" />
            </div>
          )}
        </div>
        <div className="suggest">
          {(COPILOT_SUGGEST[route] || []).map((s) => (
            <button key={s} onClick={() => ask(s)}>
              {s}
            </button>
          ))}
        </div>
        <form
          className="compose"
          onSubmit={(e) => {
            e.preventDefault();
            const q = text;
            setText("");
            ask(q);
          }}
        >
          <textarea
            className="textarea"
            id="copilot-input"
            autoFocus
            value={text}
            placeholder="Ask me anything about your book"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const q = text;
                setText("");
                ask(q);
              }
            }}
          />
          <button className="btn primary" type="submit">
            Send
          </button>
        </form>
      </aside>
    </>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const ui = useApp((s) => s.ui);
  const setUI = useApp((s) => s.setUI);
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    setUI({ menu: false });
    window.scrollTo(0, 0);
  }, [pathname, setUI]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setUI({ copilot: false, menu: false });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setUI]);

  // Persisted state lives in localStorage, so render the workspace only on the client.
  if (!mounted) return <div className="app" aria-busy="true" />;

  return (
    <>
      <div className="app">
        <Sidebar />
        <div className="main">{children}</div>
      </div>
      <button className="fab" onClick={() => setUI({ copilot: !ui.copilot })} aria-label="Open Copilot">
        <Icon name="chat" />
        <span>Copilot</span>
      </button>
      {ui.menu && !ui.copilot && <div className="scrim" onClick={() => setUI({ menu: false })} />}
      {ui.copilot && <Copilot />}
      {ui.toast && (
        <div className="toast" role="status">
          {ui.toast}
        </div>
      )}
    </>
  );
}

/** Wraps a module page: shows the lock screen until the previous step is done. */
export function ModuleGate({ id, children }: { id: ModuleId; children: ReactNode }) {
  const d = useData();
  const update = useApp((s) => s.update);
  const toast = useApp((s) => s.toast);
  const router = useRouter();
  const m = MODULES.find((x) => x.id === id)!;
  if (unlocked(d, id)) return <>{children}</>;
  const prev =
    id === "studio"
      ? "Approve the outline in Outline Architect"
      : id === "integrity"
        ? "Write at least one section in Chapter Studio"
        : "Resolve every open item in the Integrity risk register";
  const prevRoute = id === "studio" ? "/outline" : id === "integrity" ? "/studio" : "/integrity";
  return (
    <>
      <TopBar crumbs={<>Read the Room / <b>{m.label}</b></>} />
      <main className="content">
        <Stepper current={id} />
        <div className="card lockscreen">
          <Icon name="lock" />
          <h2 style={{ fontSize: 18 }}>{m.label} is locked</h2>
          <p className="muted" style={{ maxWidth: "46ch" }}>
            {prev} to open this module. The beta&apos;s unlock order is kept in v2.
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={() => router.push(prevRoute)}>
              Go to the previous step
            </button>
            <button
              className="btn primary"
              onClick={() => {
                update((x) => {
                  x.unlockAll = true;
                });
                toast("All modules unlocked for this demo");
              }}
            >
              Unlock all modules for this demo
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
