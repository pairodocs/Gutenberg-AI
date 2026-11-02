/**
 * AI layer. Every generator here is a deterministic mock so the prototype runs
 * with no API key. Each function has the signature a real implementation
 * needs: swap the body for a call to /api/generate (or a model SDK) and keep
 * the return shape. Generators only use what the author supplied; the bio
 * generator in particular never adds facts that are not in a field.
 */
import type { AppData, BioLength, Chapter, Cover, Fingerprint, Positioning, Route, Section, TitleOpt } from "./types";
import { CRAFT_POOL, GEN_POOL } from "./sample-data";
import { MODULES, nextModule, overallPct } from "./status";

export const simulate = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function positioning(): Positioning {
  return {
    usp: "Read the Room is the first leadership book to treat situational reading as a trainable, assessable skill. It draws on decades of interpreting and proficiency testing in rooms where a misread had real consequences.",
    diff: "Crucial Conversations and The Culture Map teach what to say and how cultures differ. This book owns the moment before anyone speaks: noticing what the room is already telling you, and checking that read before you act.",
    points: [
      "A four-channel model of any room: words, delivery, bodies, and what history makes unsayable",
      "Field stories from briefing rooms, negotiations and debriefs, each paired with a practice drill",
      "A self-assessment at the end of every chapter, modeled on proficiency testing",
      "Specific guidance for cross-cultural, high-pressure and hybrid rooms",
      "A repair protocol for the misreads you will still make",
    ],
    aud: "Mid-career and senior leaders in organizations where meetings carry real stakes, including military and government.",
    tone: "Authoritative and conversational; concrete, wry, never hyped.",
  };
}

const TITLES: [string, string, string, string, boolean?][] = [
  ["Read the Room", "How Leaders Catch the Signals Everyone Else Misses", 'Keeps your working title and adds a clear outcome; "leaders" and "signals" are strong search terms.', "leaders"],
  ["Read the Room", "The Unspoken Skill That Builds Trust and Saves Careers", "Mirrors the thesis directly: trust, decisions, careers.", "trust"],
  ["The Second Channel", "What Every Room Is Telling You Before Anyone Speaks", "A memorable concept title drawn from the four-channel model.", "room"],
  ["Read the Room", "A Field Manual for Situational Awareness in High-Stakes Meetings", '"Field manual" signals practicality and suits the military and government audience.', "situational awareness"],
  ["Before Anyone Speaks", "Reading Power, Mood and Intent in the Rooms That Matter", "Leads with the book's distinct moment, the read before the conversation.", "power"],
  ["Read the Room", "An Interpreter's Guide to the Signals Leaders Miss", "Puts your credential in the subtitle as the differentiator.", "interpreter"],
  ["The Room Is Talking", "How to Hear What Your Team Will Never Say Out Loud", "Strong hook; slightly softer on authority.", "team"],
  ["Read the Room", "Situational Reading for Leaders, from the Briefing Room to the Boardroom", "Spans the audience from defense to corporate.", "leaders"],
  ["Signal Fluency", "Reading the Room as a Learnable Leadership Skill", "Borrows proficiency language; strong for an academic-leaning audience.", "leadership skill"],
  ["Read the Room, Then Speak", "Crucial Moments Before Crucial Conversations", "Positions directly against the top comp, which risks reading as derivative.", "conversations", true],
];
export const titleOptions = (): TitleOpt[] =>
  TITLES.map(([t, s, why, kw, clash]) => ({ t, s, why, kw, clash: !!clash, len: `${t}: ${s}`.length }));

export const fingerprint = (): Fingerprint => ({
  stats: [["Avg sentence length", "16 words"], ["Register", "Professional, warm"], ["Concrete examples", "1 per 140 words"], ["Voice match target", "90+ / 100"]],
  moves: ["Opens on a specific moment, then states the principle", "Short declarative sentences; questions used sparingly", "Dry understatement instead of emphasis", "Domain terms explained once, then used plainly"],
  avoid: ["game-changer", "unlock", "delve", "journey", "in today's fast-paced world"],
});

/** Lowercase a leading common word, but leave titles and acronyms alone. */
const lc = (s: string) =>
  s && /^[A-Z][a-z]+\b/.test(s) && !/^(Full|Professor|Associate|Assistant|Dean|Director|Chief)\b/.test(s)
    ? s.charAt(0).toLowerCase() + s.slice(1)
    : s;
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export function bios(d: AppData): Record<BioLength, string> {
  const { name: n } = d.voice;
  const b = d.voice.bio;
  return {
    short: clean(`${n} is ${lc(b.background)}. ${b.achieve ? `He is a ${lc(b.achieve)}. He` : "He"} has spent decades reading rooms where the stakes were high. ${b.pubs ? `His books include ${b.pubs.replace(/ \(McGraw-Hill\)/g, "")}.` : ""}`),
    medium: clean(`${n} is ${lc(b.background)}. ${b.education ? `His degrees include ${b.education}.` : ""} ${b.achieve ? `He is a ${lc(b.achieve)}, and he` : "He"} has spent his career listening for what people mean as well as what they say. ${b.pubs ? `He is the author of ${b.pubs}.` : ""} ${b.affil ? `He also serves as a ${lc(b.affil)}.` : ""} ${b.personal ? `He ${lc(b.personal)}.` : ""}`),
    long: clean(`${n} is ${lc(b.background)}. ${b.education ? `His degrees include ${b.education}.` : ""} ${b.achieve ? `He is a ${lc(b.achieve)}, and he` : "He"} has spent his career in rooms where understanding the words was only half the job; the rest was reading power, mood and intent before anyone spoke. Read the Room distills that experience into a skill leaders can practice and assess. ${b.pubs ? `His previous books are ${b.pubs}.` : ""} ${b.affil ? `He serves as a ${lc(b.affil)}.` : ""} ${b.personal ? `He ${lc(b.personal)}.` : ""} ${b.web ? `Find him at ${b.web}.` : ""}`),
  };
}

export function craftSections(c: Chapter): Section[] {
  return (CRAFT_POOL[c.n] || ["Part one", "Part two", "Part three"]).map((t, j) => ({ id: `${c.n}.${j + 1}`, t, text: null }));
}

export function sectionText(c: Chapter, s: Section): string[] {
  const k = (c.n * 7 + s.id.length) % 2;
  const out = [GEN_POOL[0].replace("The leader's job", `In "${s.t.toLowerCase()}," the leader's job`), GEN_POOL[1]];
  if (k) out.push(GEN_POOL[2]);
  out.push(GEN_POOL[3]);
  return out;
}

export function brief(c: Chapter, s: Section) {
  if (!c.n) return "Open with the briefing-room moment, state the book's promise, and preview the four parts.";
  return `Advance "${c.title}" through ${s.t.toLowerCase()}; anchor it in one field story and one vault source.`;
}

export const AGENTS = ["Expand", "Tighten", "Add example", "Add citation", "Match my voice", "Simplify"] as const;
export type Agent = (typeof AGENTS)[number];

export function applyAgent(agent: Agent, before: string): string {
  let after = before;
  const trimEnd = before.replace(/\.?\s*$/, "");
  switch (agent) {
    case "Tighten":
      after = before.replace(/\b(really|very|just|actually|simply|quite|that)\s+/gi, "").replace(/\s{2,}/g, " ").replace(/,\s*and\s/g, " and ");
      break;
    case "Expand":
      after = `${trimEnd}. In practice, that means watching for it deliberately, the way an interpreter tracks register, rather than hoping to notice it.`;
      break;
    case "Add example":
      after = `${trimEnd}. Consider the deputy who stops taking notes four minutes into a briefing.`;
      break;
    case "Add citation":
      after = `${trimEnd} (Vault: 2025 HBR Leadership & Situational Awareness Study).`;
      break;
    case "Simplify":
      after = before.split(/(?<=[.;])\s+/).map((s) => s.split(",")[0].replace(/[;,]?\s*$/, "")).join(". ").replace(/\.\.+/g, ".");
      if (!/[.]$/.test(after.trim())) after += ".";
      break;
    case "Match my voice":
      after = before.replace(/\b(utilize|leverage)\b/gi, "use").replace(/\bin order to\b/gi, "to").replace(/!/g, ".").replace(/\bunlock\b/gi, "open");
      break;
  }
  return after === before ? before.trim() + " " : after;
}

export function description(d: AppData) {
  const t = d.book.title + (d.book.subtitle ? `: ${d.book.subtitle}` : "");
  const n = d.voice.name;
  return {
    short: `Every room tells you what it thinks before anyone speaks. ${t} shows leaders how to read those signals, and act on them before a misread costs trust, decisions or careers.`,
    long: `Every room tells you what it thinks before anyone speaks. Most leaders miss it.\n\nIn ${t}, career interpreter and proficiency tester ${n} turns situational reading into a skill you can practice and measure. You will learn the four channels every room runs on, how to set a baseline and spot the shift, how power moves in real time, and how to repair the misreads you will still make.\n\nBuilt on field stories from briefing rooms, negotiations and debriefs, with a self-assessment in every chapter, this is a field manual for anyone whose meetings carry real stakes.`,
    html: `<p><b>Every room tells you what it thinks before anyone speaks.</b> Most leaders miss it.</p>\n<p>In <i>${t}</i>, career interpreter and proficiency tester ${n} turns situational reading into a skill you can practice and measure.</p>\n<ul>\n<li>The four channels every room runs on</li>\n<li>How to set a baseline and spot the shift</li>\n<li>How to repair a misread</li>\n</ul>`,
  };
}

export const covers = (): Cover[] => [
  { bg: "#0f1f3d", fg: "#e8eefb", al: "left", top: "Leadership", sub: "How leaders catch the signals", style: "serif" },
  { bg: "#efe6d6", fg: "#2a2118", al: "center", top: "A field manual", sub: "The unspoken skill", style: "serif-italic" },
  { bg: "#b23a2b", fg: "#fff4ef", al: "left", top: "Nonfiction", sub: "Before anyone speaks", style: "sans-heavy" },
  { bg: "#1f3b33", fg: "#e9f2ee", al: "center", top: "Situational reading", sub: "For high-stakes rooms", style: "sans" },
];

export const COPILOT_SUGGEST: Partial<Record<Route, string[]>> = {
  "book-dna": ["Sharpen my thesis", "Is my promise specific enough?"],
  market: ["How do I stand out from Crucial Conversations?", "Which comps should I pin?"],
  voice: ["What makes my voice distinctive?", "Shorten my bio"],
  vault: ["Where are my evidence gaps?", "Which sources are weakest?"],
  outline: ["Is Part II too long?", "Suggest a stronger Ch 6 title"],
  studio: ["Make 1.1 more vivid", "What story fits here?"],
  integrity: ["Explain the drift warning", "Fastest path to green"],
  export: ["Which export should I send to an agent?", "Write a back-cover hook"],
  dashboard: ["What should I do next?", "How far along am I?"],
  library: ["What should I do next?"],
  tools: ["Which tool should I start with?"],
};

export function copilotReply(route: Route, q: string, d: AppData): string {
  const ql = q.toLowerCase();
  if (ql.includes("next") || ql.includes("far along")) {
    const m = MODULES.find((x) => x.id === nextModule(d));
    return `You're at ${overallPct(d)}% overall. The next step is <b>${m?.label}</b>. ${d.outline.approved ? "" : "Approving the outline opens Chapter Studio."}`;
  }
  const A: Partial<Record<Route, string>> = {
    "book-dna": "Your thesis is strong because it names three consequences. To make it testable, tie each to a part of the book:<ul><li>trust → Part I</li><li>decisions → Part II</li><li>careers → Part IV</li></ul>",
    market: "Crucial Conversations teaches what to say once a conversation turns hard. Your book owns the moment <i>before</i> anyone speaks. Lead with that in the USP and pin it as your primary anchor.",
    voice: "From your samples: short declarative sentences, concrete field moments, and dry understatement. Generation will avoid hype words and rhetorical questions.",
    vault: "Chapters 4 and 12 have the thinnest support. Ch 12 relies only on raw brainstorm notes; add one published source before drafting it.",
    outline: 'Part II runs 17,000 words, the longest part. That fits a framework section, but Ch 5 at 5,800 is the heaviest chapter. Consider moving "Confirming the signal" into Ch 6.',
    studio: "Section 1.1 needs the DLI debrief story where the placeholder sits. Start with the clock: when the meeting ended, and the moment you knew it had failed.",
    integrity: "The drift check flagged a recipe metaphor in 3.2. It is harmless alone, but the same pattern pulled coauthor.ai's decluttering demo into cookbook territory. Swap it for a field or briefing-room image.",
    export: "Send the review copy (DOCX with track changes) to an agent. Save the publication candidate for after edits.",
  };
  return A[route] || `I'm working from Read the Room's Book DNA: <i>${d.dna.thesis}</i> Ask me about any module.`;
}
