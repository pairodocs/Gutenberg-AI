export type ModuleId =
  | "book-dna"
  | "market"
  | "voice"
  | "vault"
  | "outline"
  | "studio"
  | "integrity"
  | "export";

export type Route = ModuleId | "dashboard" | "library" | "tools";

export interface Section {
  id: string;
  t: string;
  /** Paragraphs as HTML strings; null means not yet written. */
  text: string[] | null;
}

export interface Chapter {
  n: number;
  title: string;
  part: number;
  budget: number;
  secs: Section[];
}

export interface Positioning {
  usp: string;
  diff: string;
  points: string[];
  aud: string;
  tone: string;
}

export interface BookDNA {
  tab: "identity" | "positioning" | "specs";
  title: string;
  category: string;
  topic: string;
  stance: string;
  standout: string;
  audience: string[];
  promise: string;
  thesis: string;
  tags: string[];
  positioning: Positioning | null;
  words: string;
  chapters: number;
  structure: string;
  tone: string;
  level: string;
  locked: boolean;
}

export interface Comp {
  t: string;
  a: string;
  rel: number;
  c: string;
  pin: boolean;
}

export interface TitleOpt {
  t: string;
  s: string;
  why: string;
  kw: string;
  clash: boolean;
  len: number;
}

export interface Fingerprint {
  stats: [string, string][];
  moves: string[];
  avoid: string[];
}

export interface Bio {
  background: string;
  education: string;
  pubs: string;
  achieve: string;
  affil: string;
  personal: string;
  web: string;
}

export type BioLength = "short" | "medium" | "long";

export type SourceType = "pdf" | "link" | "audio" | "notes";

export interface Source {
  id: number;
  t: string;
  o: string;
  tier: string;
  type: SourceType;
  ch: number[];
  st: string;
}

export interface Revision {
  k: number;
  agent: string;
  id: string;
  before: string | null;
  after: string;
  time: string;
  /** Section paragraphs before the change, for revert. */
  full: string[] | null;
  reverted?: boolean;
}

export interface Cover {
  bg: string;
  fg: string;
  al: "left" | "center";
  top: string;
  sub: string;
  style: "serif" | "serif-italic" | "sans-heavy" | "sans";
}

export interface ExportFile {
  name: string;
  kind: string;
  size: string;
  when: string;
}

export interface ChatMsg {
  u?: boolean;
  t: string;
}

export interface AppData {
  version: number;
  unlockAll: boolean;
  libFilter: "All" | "In progress" | "Completed";
  book: { title: string; subtitle: string; author: string };
  dna: BookDNA;
  market: {
    tab: "comps" | "titles";
    comps: Comp[];
    titles: TitleOpt[] | null;
    chosen: number | null;
    custom: string;
  };
  voice: {
    tab: "persona" | "bio";
    name: string;
    pen: boolean;
    inspired: string;
    desc: string;
    samples: { src: string; words: number }[];
    fingerprint: Fingerprint | null;
    bio: Bio;
    bios: Record<BioLength, string> | null;
    bioTab: BioLength;
  };
  vault: {
    filter: "All" | "PDF" | "Links" | "Audio" | "Notes";
    tab: "file" | "url" | "notes";
    sources: Source[];
  };
  outline: { approved: boolean };
  chapters: Chapter[];
  studio: { active: string; revs: Revision[]; revK: number };
  integ: { resolved: Record<string, boolean>; last: string };
  exp: {
    desc: { short: string; long: string; html: string } | null;
    descTab: "short" | "long" | "html";
    covers: Cover[] | null;
    cover: number;
    gen: Record<string, boolean>;
    hist: ExportFile[];
  };
  chat: { msgs: ChatMsg[] };
}
