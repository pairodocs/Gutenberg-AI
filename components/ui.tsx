"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useApp, useData } from "@/lib/store";
import { MODULES, modStatus, type IconName } from "@/lib/status";
import type { ModuleId } from "@/lib/types";

const PATHS: Record<IconName, string> = {
  lib: '<path d="M4 5h4v14H4zM10 5h4v14h-4zM16 6l3.5-1 2 13.5-3.5 1z"/>',
  dash: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12M17 3c0 6-10 6-10 12M7 21c0-2 2-3.5 5-4.5M17 21c0-2-2-3.5-5-4.5M8 7h8M8 12h8"/>',
  market: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  voice: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  vault: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  outline: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v3a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8M12 13v3"/>',
  studio: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  integrity: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  export: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  pin: '<path d="M12 17v5M9 3h6l-1 6 4 4H6l4-4z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
  book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h10"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
};

export function Icon({ name, size, className, style }: { name: IconName; size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      className={className}
      style={size ? { width: size, height: size, ...style } : style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
}

export function SampleTag() {
  return (
    <span className="sample">
      <Icon name="spark" size={12} />
      Sample data
    </span>
  );
}

export function TopBar({ crumbs, children }: { crumbs: ReactNode; children?: ReactNode }) {
  const setUI = useApp((s) => s.setUI);
  return (
    <header className="top">
      <button className="iconbtn menu-btn" onClick={() => setUI({ menu: true })} aria-label="Open navigation">
        <Icon name="menu" />
      </button>
      <div className="crumbs">{crumbs}</div>
      <div className="grow" />
      <div className="row" id="topacts">{children}</div>
    </header>
  );
}

export function Stepper({ current }: { current: ModuleId }) {
  const d = useData();
  return (
    <div className="stepper">
      {MODULES.map((m) => {
        const st = modStatus(d, m.id);
        const cls = [m.id === current ? "on" : "", st.s === "done" ? "done" : "", st.s === "locked" ? "locked" : ""].join(" ");
        return (
          <Link key={m.id} href={`/${m.id}`} className={cls}>
            <b>{st.s === "done" ? "✓" : m.n}</b>
            {m.label}
          </Link>
        );
      })}
    </div>
  );
}

/** Button that shows a spinner while an async action runs. */
export function AsyncButton({
  onRun,
  children,
  className = "btn",
  busyLabel = "Generating…",
  disabled,
  ...rest
}: {
  onRun: () => Promise<void> | void;
  children: ReactNode;
  className?: string;
  busyLabel?: string;
  disabled?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children">) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      {...rest}
      className={className}
      disabled={busy || disabled}
      onClick={async () => {
        setBusy(true);
        try {
          await onRun();
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? (
        <>
          <span className="spin" />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function PageHead({ title, sub, eyebrow, right }: { title: string; sub?: string; eyebrow?: string; right?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 style={eyebrow ? { marginTop: 4 } : undefined}>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Tabs<T extends string>({ items, value, onChange, newBadge = [] }: { items: [T, string][]; value: T; onChange: (v: T) => void; newBadge?: T[] }) {
  return (
    <div className="tabs">
      {items.map(([k, l]) => (
        <button key={k} className={value === k ? "on" : ""} onClick={() => onChange(k)}>
          {l}
          {newBadge.includes(k) && (
            <>
              {" "}
              <span className="pill new" style={{ marginLeft: 4 }}>
                v2
              </span>
            </>
          )}
        </button>
      ))}
    </div>
  );
}

export function Seg<T extends string | number>({ items, value, onChange, disabled }: { items: [T, string][]; value: T; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="seg">
      {items.map(([k, l]) => (
        <button key={String(k)} className={value === k ? "on" : ""} onClick={() => onChange(k)} disabled={disabled}>
          {l}
        </button>
      ))}
    </div>
  );
}
