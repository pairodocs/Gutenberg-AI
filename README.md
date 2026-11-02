# GutenbergAI v2

Author workspace for serious nonfiction: from Book DNA to a publication-ready export. v2 folds coauthor.ai's generation features into the beta's six-module workflow and adds a spec-consistency check that catches genre and metaphor drift.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Node 18.18 or newer. No API keys needed: every AI action runs on a deterministic mock (see below).

## Workflow

| # | Route | Module | Status in v2 |
|---|-------|--------|--------------|
| 1 | `/book-dna` | Book DNA: identity, positioning, locked specs | Expanded |
| 2 | `/market` | Market Intel: comp titles, gap readout, Title Lab | New |
| 3 | `/voice` | Author Voice: persona, samples, voice fingerprint, bio | New |
| 4 | `/vault` | Research Vault: files, URLs, text notes, chapter mapping | Expanded |
| 5 | `/outline` | Outline Architect: parts, budgets, Craft Sections | Expanded |
| 6 | `/studio` | Chapter Studio: generate section / rest of book, highlight agents, revision history | Expanded |
| 7 | `/integrity` | Integrity Engine: 7-point audit, risk register | Expanded (adds Spec consistency) |
| 8 | `/export` | Export Pack: assembly, exports, book description, cover studio | Expanded |

Workspace routes: `/` command center, `/library`, `/tools`. A Copilot drawer is available on every screen.

Unlock order is kept from the beta: Chapter Studio opens when the outline is approved, Integrity when a section is written, Export when the risk register is clear. "Unlock all (demo)" on the command center bypasses this.

## Code map

```
app/                 one route per module; each page.tsx sets its tab title
components/Shell.tsx sidebar, Copilot drawer, toast, ModuleGate (lock screen)
components/ui.tsx    Icon, TopBar, Stepper, Tabs, Seg, AsyncButton
components/views/    Workspace (library, command center, tools), Front (DNA, market, voice),
                     Build (vault, outline), Studio, Finish (integrity, export)
lib/types.ts         AppData and entity types
lib/sample-data.ts   "Read the Room" sample project
lib/store.ts         zustand store, persisted to localStorage ("gutenberg-ai-v2")
lib/status.ts        module defs, unlock rules, progress, risk register, word totals
lib/ai.ts            mock generators: the seam for a real model
```

## Replacing the mock AI

Every generator in `lib/ai.ts` returns the shape a real implementation needs. To go live, add a route handler (for example `app/api/generate/route.ts`) that calls your model with the Book DNA, voice fingerprint and mapped vault sources as context, then change each function body to call it. Keep two rules from the mock: the bio generator uses only facts from the bio fields, and author-story placeholders are never filled by the model.

## Sample data

Chapter titles for Ch 4–12, comp relevance scores and vault entries are placeholders. Replace them before any external demo. Clear the browser's site data (or `localStorage.removeItem("gutenberg-ai-v2")`) to reset the sample project.

## Fixed from the beta

- Tab title no longer reads "Create Next App".
- Every module reads the active project from one store, so Book DNA, Outline and Chapter Studio no longer render empty.
- The manuscript total is computed from its parts (the beta showed 65,420 against components summing to 68,420).
