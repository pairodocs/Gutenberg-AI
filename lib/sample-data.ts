import type { AppData, Chapter, Source } from "./types";

/**
 * Sample project: "Read the Room".
 * Chapter titles for Ch 4–12, comp relevance scores and vault entries are
 * illustrative placeholders. Replace with real material before any external demo.
 */

export const PARTS = [
  "Front matter",
  "Part I · The Problem",
  "Part II · The Framework",
  "Part III · The Practice",
  "Part IV · The Outcome",
];

const PH = (s: string) => `<span class="placeholder">${s}</span>`;

export const PARAS = {
  intro: [
    "This book began in a briefing room where I understood every word and still missed the point. The translation was accurate. The meeting failed anyway, because the senior officer at the end of the table had already decided, and everyone else in the room knew it before I did.",
    "Thirty-five years of interpreting and proficiency testing taught me that language carries only part of the message. The rest travels through seating, silence, timing, and who looks at whom when a question lands. Leaders who learn to read that second channel make better decisions and keep the trust of the people around them.",
    "Read the Room is a field manual for that skill. It treats situational reading as something you can describe, practice, and assess, the same way we assess speaking proficiency, rather than a gift some people are born with.",
  ],
  "1.1": [
    "The meeting was scheduled for forty minutes. It ended in twelve. Nobody raised a voice, nobody walked out, and the decision that came out of it unraveled within a week.",
    PH("[AUTHOR STORY NEEDED: the DLI debrief anecdote]"),
    "Afterward, the briefer insisted the room had been with him. He had seen nods. What he had not seen was the deputy who stopped taking notes at minute four, or the colleague who pushed her chair back from the table when the budget slide appeared.",
  ],
  "1.2": [
    "A room is not a place. It is a temporary system of people, status, stakes, and history that forms when a group gathers and dissolves when it leaves. The same conference room holds a different room at 9:00 than it does at 4:30.",
    "Every room has four channels running at once: what is said, how it is said, what bodies are doing, and what the group's history makes unsayable. Most leaders monitor the first channel closely and the other three hardly at all.",
  ],
  "1.3": [
    "Expertise narrows attention. The more a leader knows about the content of a meeting, the more of their attention goes to the content, and the less is left for the people receiving it.",
    "This is not a character flaw. It is a predictable effect of load. The fix is structural: assign yourself, before the meeting starts, one specific thing to watch for that has nothing to do with your slides.",
  ],
  "3.1": [
    "Trust is spent faster than it is earned. A leader who misreads a room once can recover; a leader who misreads the same room three times is no longer trusted to read it at all, and people stop bringing them the signals they need.",
    "Teams experience misreads as a statement about priorities. When a leader pushes through visible resistance, the room concludes that its input was never wanted.",
  ],
  "3.2": [
    "Bad reads produce bad decisions in a specific way. The leader acts on the room they expected rather than the room in front of them, and the gap between the two becomes the gap between the decision and its execution.",
    "Think of trust like a recipe: leave out one ingredient and the whole dish fails. Leaders who skip the read before the decision are cooking without tasting.",
  ],
  "3.3": [
    "Careers rarely end in a single meeting. They end in a ledger of small misreads that nobody mentions until a promotion board, a reorganization, or a crisis makes the ledger visible.",
  ],
  "3.4": [
    "The hidden cost falls on the team. People spend energy managing a leader who cannot read them: pre-briefing allies, softening bad news, routing around the meeting entirely. That energy comes out of the work.",
  ],
  "3.5": [
    "Before you move on, think about how well you read rooms in general and whether this chapter describes you.",
  ],
} as Record<string, string[]>;

export const GEN_POOL = [
  "Every room broadcasts before anyone speaks. Seating, silence, and who checks a phone when the senior person talks all carry information. The leader's job is to collect that signal before acting on it.",
  "Most leaders treat this as instinct. It is a skill, and like any skill it can be described, practiced, and assessed. The discipline an interpreter uses to track register and intent across a language barrier applies just as well in a budget meeting or a change-of-command brief.",
  PH("[AUTHOR STORY NEEDED: a field moment that shows this in practice]"),
  "The practical test is simple. After the next meeting you lead, write down three things the room told you that no one said aloud. If the list is empty, the room was talking and you were not listening.",
];

export const CRAFT_POOL: Record<number, string[]> = {
  4: ["What is said", "How it is said", "What bodies do", "What history makes unsayable"],
  5: ["Establishing a baseline", "Spotting the shift", "Confirming the signal"],
  6: ["Formal and real authority", "Mapping alliances in real time", "When power changes mid-meeting"],
  7: ["High-context and low-context rooms", "Silence across cultures", "Interpreting through an interpreter", "Calibrating your read"],
  8: ["Stress narrows the room", "Reading under time pressure", "Crisis briefings"],
  9: ["What the camera hides", "Reading the chat channel", "Hybrid asymmetry"],
  10: ["Naming the misread", "The repair conversation", "Rebuilding the signal flow"],
  11: ["Teaching the read", "Shared observation habits", "Debriefs that capture signal"],
  12: ["Attention as leadership", "Your reading practice", "The room after you leave"],
};

const CH: [string, number, number, string[]][] = [
  ["Introduction: One Linguist's Serendipity", 0, 3820, []],
  ["The Room Nobody Reads", 1, 5200, ["The briefing that went sideways", 'What "the room" actually is', "Why smart leaders stop looking", "Signals, not hunches", "Your first read"]],
  ["Why Smart People Miss the Signal", 1, 5500, ["The expertise trap", "Talking past the signal", "Status blindness", "Culture as a filter"]],
  ["The Cost of Misreading", 1, 4800, ["Trust spent in seconds", "Decisions made on bad reads", "The career ledger", "Hidden costs to teams", "Measure your exposure"]],
  ["The Four Channels of a Room", 2, 5600, []],
  ["Baseline, Shift, Signal", 2, 5800, []],
  ["Power Maps", 2, 5600, []],
  ["Reading Across Cultures", 3, 5500, []],
  ["Rooms Under Pressure", 3, 5700, []],
  ["Virtual and Hybrid Rooms", 3, 5500, []],
  ["Repairing a Misread", 4, 5000, []],
  ["Building Teams That Read", 4, 4800, []],
  ["The Leader Who Notices", 4, 5000, []],
];

function chapters(): Chapter[] {
  return CH.map(([title, part, budget, secs], n) => ({
    n,
    title,
    part,
    budget,
    secs:
      n === 0
        ? [{ id: "0.1", t: "Introduction", text: PARAS.intro.slice() }]
        : secs.map((t, j) => {
            const id = `${n}.${j + 1}`;
            return { id, t, text: PARAS[id] ? PARAS[id].slice() : null };
          }),
  }));
}

const SRC: [string, string, string, Source["type"], number[], string][] = [
  ["2025 HBR Leadership & Situational Awareness Study", "Harvard Business Review", "Peer-reviewed", "pdf", [2, 4, 5], "AI-processed · 2.4 MB"],
  ["Podcast transcript: Conflict resolution in high-stakes rooms", "HBR IdeaCast · Ep. 892", "Primary interview", "audio", [3, 8], "AI-processed · 48 min"],
  ["Nonverbal communication in organizational settings", "Academic monograph", "Peer-reviewed", "pdf", [4, 5, 7], "AI-processed · 6.1 MB"],
  ["Reading power dynamics in executive meetings", "McKinsey Quarterly", "Industry report", "link", [6, 8, 10], "AI-processed · URL"],
  ["Personal field notes: DLI executive debrief sessions, 2019–2024", "Author's primary research", "Personal narrative", "notes", [1, 3, 9, 11], "AI-processed · 12,400 words"],
  ["Psychological safety and team signal fluency (2024)", "MIT Sloan Management Review", "Peer-reviewed", "link", [5, 9], "AI-processed · URL"],
  ["Emotional Intelligence, annotated personal copy", "Bantam Books", "Published book", "pdf", [2, 7, 8], "AI-processed · 8.8 MB"],
  ["Interview transcript: former briefing-room analyst, 2023", "Author-conducted interview · Confidential", "Primary interview", "notes", [1, 6], "AI-processed · 6,200 words"],
  ["Why leaders fail to read the room", "Forbes, March 2025", "Unverified / opinion", "link", [1, 3], "Pending review · URL"],
  ["Brainstorm: opening chapter hooks and narrative frames", "Author raw notes · Oct 2024", "Personal narrative", "notes", [1, 12], "Pending review · 3,100 words"],
  ["Communication failure analysis report, declassified 2021", "U.S. Department of Defense", "Government primary", "pdf", [3, 8, 10], "AI-processed · 3.9 MB"],
  ["Podcast: reading intent under pressure", "Long-form interview, 2024", "Primary interview", "audio", [7, 9], "AI-processed · 2h 14min"],
];

export const DATA_VERSION = 1;

export function initialData(): AppData {
  return {
    version: DATA_VERSION,
    unlockAll: false,
    libFilter: "All",
    book: { title: "Read the Room", subtitle: "", author: "Dr. Jack E. Franke" },
    dna: {
      tab: "identity",
      title: "Read the Room",
      category: "Leadership & management",
      topic: "Reading the unspoken signals in high-stakes rooms",
      stance: "Situational reading is a trainable, assessable skill, not a personality trait.",
      standout:
        "Written by a career interpreter and proficiency tester who has spent decades in rooms where a misread had real consequences.",
      audience: ["Mid-career professionals", "Executives & leaders", "Military & government"],
      promise:
        "Readers learn to notice what a room is telling them, who holds power, what goes unsaid, when the mood turns, and adjust before it costs them.",
      thesis: "Misreading the room destroys trust, derails decisions, and ends careers.",
      tags: ["Situational awareness", "Trust", "Decision quality", "Cross-cultural rooms", "Practical diagnostics", "Field stories"],
      positioning: null,
      words: "60k–70k",
      chapters: 12,
      structure: "Problem → Solution",
      tone: "Authoritative, conversational",
      level: "General professional",
      locked: true,
    },
    market: {
      tab: "comps",
      comps: [
        { t: "Crucial Conversations", a: "Patterson, Grenny, McMillan, Switzler", rel: 86, c: "#9a3b2f", pin: true },
        { t: "The Culture Map", a: "Erin Meyer", rel: 82, c: "#2f5b8a", pin: true },
        { t: "Never Split the Difference", a: "Chris Voss with Tahl Raz", rel: 74, c: "#1f1f1f", pin: false },
        { t: "The Fearless Organization", a: "Amy C. Edmondson", rel: 71, c: "#3d6b4f", pin: false },
        { t: "Emotional Intelligence", a: "Daniel Goleman", rel: 63, c: "#6b4a8a", pin: false },
        { t: "Thanks for the Feedback", a: "Douglas Stone and Sheila Heen", rel: 52, c: "#8a6a2f", pin: false },
        { t: "Atomic Habits", a: "James Clear", rel: 14, c: "#5a5a5a", pin: false },
      ],
      titles: null,
      chosen: null,
      custom: "",
    },
    voice: {
      tab: "persona",
      name: "Dr. Jack E. Franke",
      pen: false,
      inspired: "Erin Meyer, Atul Gawande",
      desc: "Career interpreter and oral proficiency tester. Explains complex communication through concrete field moments, with dry humor and no hype.",
      samples: [
        { src: "One Linguist's Serendipity (essay)", words: 1240 },
        { src: "Speaking Portfolios introduction", words: 860 },
      ],
      fingerprint: null,
      bio: {
        background:
          "Full Professor of Russian at the Defense Language Institute Foreign Language Center; Acting Dean of Academic Affairs",
        education: "PhD, St. Petersburg State University; EdD, American College of Education; MA, MIIS",
        pubs: "Streetwise Russian (McGraw-Hill); Big Silver Book of Russian Verbs (McGraw-Hill)",
        achieve: "Certified ILR OPI tester with more than 1,300 assessments",
        affil: "CALICO Journal peer reviewer",
        personal: "Lives in Monterey, California",
        web: "",
      },
      bios: null,
      bioTab: "medium",
    },
    vault: {
      filter: "All",
      tab: "file",
      sources: SRC.map((s, id) => ({ id, t: s[0], o: s[1], tier: s[2], type: s[3], ch: s[4], st: s[5] })),
    },
    outline: { approved: false },
    chapters: chapters(),
    studio: { active: "1.1", revs: [], revK: 0 },
    integ: { resolved: {}, last: "3 minutes ago" },
    exp: {
      desc: null,
      descTab: "short",
      covers: null,
      cover: 0,
      gen: {},
      hist: [
        { name: "read-the-room_review-copy_v3.pdf", kind: "Review copy", size: "3.9 MB", when: "Today · 9:14 AM" },
        { name: "read-the-room_pub-candidate_v1.epub", kind: "Publication", size: "8.4 MB", when: "Yesterday · 4:51 PM" },
      ],
    },
    chat: { msgs: [] },
  };
}
