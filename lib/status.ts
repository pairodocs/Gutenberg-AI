import type { AppData, ModuleId, Section } from "./types";

export interface ModuleDef {
  id: ModuleId;
  n: number;
  label: string;
  icon: IconName;
  desc: string;
  isNew?: boolean;
}

export type IconName =
  | "lib" | "dash" | "dna" | "market" | "voice" | "vault" | "outline" | "studio"
  | "integrity" | "export" | "tools" | "lock" | "spark" | "pin" | "trash" | "plus"
  | "check" | "x" | "upload" | "stop" | "book" | "menu" | "chat";

export const MODULES: ModuleDef[] = [
  { id: "book-dna", n: 1, label: "Book DNA", icon: "dna", desc: "Identity, positioning and locked specs that drive every AI decision downstream" },
  { id: "market", n: 2, label: "Market Intel", icon: "market", desc: "Comp-title analysis, gap readout and the Title Lab", isNew: true },
  { id: "voice", n: 3, label: "Author Voice", icon: "voice", desc: "Persona, writing samples, voice fingerprint and bio variants", isNew: true },
  { id: "vault", n: 4, label: "Research Vault", icon: "vault", desc: "Sources, citations and evidence organized by chapter" },
  { id: "outline", n: 5, label: "Outline Architect", icon: "outline", desc: "Parts, chapters, word budgets and crafted sections" },
  { id: "studio", n: 6, label: "Chapter Studio", icon: "studio", desc: "Section-by-section and whole-book generation with highlight agents" },
  { id: "integrity", n: 7, label: "Integrity Engine", icon: "integrity", desc: "7-point audit including the new spec consistency check" },
  { id: "export", n: 8, label: "Export Pack", icon: "export", desc: "Manuscript, launch pack, book description and cover studio" },
];

export const allSecs = (d: AppData): Section[] => d.chapters.flatMap((c) => c.secs);

export function findSec(d: AppData, id: string) {
  for (const c of d.chapters) for (const s of c.secs) if (s.id === id) return { c, s };
  return null;
}

export interface RiskItem {
  k: string;
  type: string;
  what: string;
  where: string;
  detail: string;
  act: string;
  isNew?: boolean;
}

export const RISKS: RiskItem[] = [
  { k: "cite", type: "Unsupported claim", what: "Missing citation for the trust-erosion claim", where: "Section 3.1 · paragraph 1", detail: "The claim that trust is spent faster than it is earned has no inline citation. The 2025 HBR study in the vault is the recommended source.", act: "Add citation" },
  { k: "story", type: "Missing human input", what: "Unresolved author story placeholder", where: "Section 1.1 · paragraph 2", detail: "An [AUTHOR STORY NEEDED] block remains. The DLI debrief anecdote is the chapter's emotional anchor and cannot be generated.", act: "Write story" },
  { k: "value", type: "Weak reader value", what: "Section 3.5 application prompt is abstract", where: "Section 3.5 · closing block", detail: "The diagnostic asks a conceptual question but gives no concrete self-assessment action.", act: "Strengthen it" },
  { k: "drift", type: "Spec drift", what: "Culinary metaphor outside Book DNA category", where: "Section 3.2 · paragraph 2", detail: "\"Think of trust like a recipe\" and \"cooking without tasting\" introduce food imagery in a leadership book. This is the drift pattern seen in coauthor.ai's demo.", act: "Rewrite passage", isNew: true },
];

export const openRisks = (d: AppData) => RISKS.filter((r) => !d.integ.resolved[r.k]).length;

export function unlocked(d: AppData, id: ModuleId): boolean {
  if (d.unlockAll) return true;
  if (id === "studio") return d.outline.approved;
  if (id === "integrity") return d.outline.approved && allSecs(d).some((s) => s.text);
  if (id === "export") return d.outline.approved && openRisks(d) === 0;
  return true;
}

export type Status = { s: "done" | "progress" | "locked"; p?: number };

export function modStatus(d: AppData, id: ModuleId): Status {
  const secs = allSecs(d);
  const written = secs.filter((s) => s.text).length;
  switch (id) {
    case "book-dna":
    case "market":
      return { s: "done" };
    case "voice":
      return d.voice.fingerprint && d.voice.bios ? { s: "done" } : { s: "progress", p: d.voice.fingerprint || d.voice.bios ? 75 : 50 };
    case "vault":
      return { s: "progress", p: Math.round((d.vault.sources.filter((x) => x.st.startsWith("AI")).length / d.vault.sources.length) * 100) };
    case "outline": {
      if (d.outline.approved) return { s: "done" };
      const crafted = d.chapters.filter((c) => c.secs.length).length;
      return { s: "progress", p: Math.round((crafted / d.chapters.length) * 100) };
    }
    case "studio":
      if (!unlocked(d, "studio")) return { s: "locked" };
      return written === secs.length ? { s: "done" } : { s: "progress", p: Math.round((written / secs.length) * 100) };
    case "integrity":
      if (!unlocked(d, "integrity")) return { s: "locked" };
      return openRisks(d) === 0 ? { s: "done" } : { s: "progress", p: Math.round((1 - openRisks(d) / RISKS.length) * 100) };
    case "export":
      if (!unlocked(d, "export")) return { s: "locked" };
      return { s: "progress", p: Object.keys(d.exp.gen).length ? 66 : 20 };
  }
}

export function overallPct(d: AppData) {
  const st = MODULES.map((m) => modStatus(d, m.id));
  return Math.round(st.reduce((a, x) => a + (x.s === "done" ? 100 : x.p || 0), 0) / MODULES.length);
}

export function nextModule(d: AppData): ModuleId {
  const m = MODULES.find((x) => modStatus(d, x.id).s === "progress");
  return m ? m.id : "export";
}

/** Word total computed from parts, never typed (fixes the beta's 65,420 vs 68,420 mismatch). */
export const ACK_WORDS = 600;
export const manuscriptWords = (d: AppData) => d.chapters.reduce((a, c) => a + Number(c.budget || 0), 0) + ACK_WORDS;

export const fmt = (n: number) => Number(n).toLocaleString("en-US");
export const now = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
