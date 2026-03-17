# Clause & Dagger: Redline City — Build Spec

## What This Is
A cinematic corporate crisis strategy game. You play General Counsel at a mid-size company facing cascading crises: ransomware, labor disputes, product liability rumors, board panic, press heat, regulatory scrutiny. Your moves are legal/strategic decisions under time pressure. Think *Into the Breach* meets *Succession* in a browser.

## Why It's Personal
Matt is SVP/GC at Roseburg Forest Products. He negotiates deals, manages crises, and makes strategic calls under pressure for a living. This game channels his actual professional edge — legal strategy, stakeholder management, timing — into something strangers would still find compelling as a game.

## Design Principles
- **Matte black war room aesthetic** — dark UI, amber/red accents, clean typography, no clutter
- **Real legal concepts** — force majeure, D&O insurance, WARN Act, indemnification, privilege — used correctly, not handwaved
- **Time pressure is the game** — decisions have deadlines. Miss them and the crisis escalates automatically
- **Consequences cascade** — every decision creates ripple effects across stakeholders (board, employees, media, regulators, customers)
- **Information is incomplete** — you never have full facts. You're making calls with partial information, just like real life
- **Short sessions** — each crisis plays in 15-20 minutes. Not a 4-hour strategy game.

## Technical Architecture
- **Stack:** Vite + vanilla JS (no framework needed — this is a state machine with a UI)
- **State engine:** Crisis simulation as a directed graph with probabilistic outcomes
- **UI:** Single-page app with event ticker, decision panel, stakeholder dashboard, risk map
- **Deploy:** GitHub Pages at `maertbot.github.io/clause-and-dagger/`

## Game Mechanics

### Stakeholders (5 tracks, each 0-100 confidence)
- **Board** — want stability, hate surprises, care about liability
- **Employees** — want transparency, fear layoffs, respond to communication
- **Media** — want a story, amplify missteps, can be managed with strategic disclosure
- **Regulators** — want compliance, respond to cooperation or resistance
- **Customers** — want reliability, spook easily, recover slowly

### Crisis Types (3 playable scenarios for v1)

**1. "Iron Curtain" — Ransomware Attack**
- Systems down, production halted, customer data potentially exposed
- Decision space: pay ransom vs. rebuild, disclose immediately vs. investigate first, engage FBI, notify affected customers (when? how many?), board communication cadence
- Legal levers: cyber insurance claim, breach notification obligations (state-by-state), privilege over internal investigation, vendor liability

**2. "Sawdust & Subpoenas" — Product Liability Storm**
- Reports of structural failure in a product line, social media spreading fast
- Decision space: voluntary recall vs. wait for data, media response strategy, litigation hold, insurance tender, engineering investigation scope
- Legal levers: product liability exposure, recall procedures, document preservation, expert retention, insurance coverage disputes

**3. "The Walkout" — Labor Action**
- Key facility workforce threatening walkout over safety conditions
- Decision space: negotiate directly vs. through counsel, OSHA cooperation, temporary shutdown, replacement workers, public statement
- Legal levers: NLRA rights, WARN Act, OSHA compliance, injunctive relief, ULP charges

### Decision Cards
Each turn presents 2-4 decision options. Each has:
- **Title** (e.g., "Issue Press Release: Full Transparency")
- **Legal basis** (the clause/statute that applies)
- **Time cost** (some decisions take longer to execute)
- **Stakeholder impacts** (predicted, shown as +/- arrows on each track)
- **Risk** (some decisions have uncertain outcomes — die roll under the hood)

### Time System
- Each crisis spans ~7 game days
- Each day has 3 time slots (Morning, Afternoon, Evening)
- Some decisions take 1 slot, some take 2-3
- Events fire on schedule whether you're ready or not
- Crises escalate if unaddressed

### Scoring
- **Final confidence scores** across all 5 stakeholders
- **Legal exposure** remaining (dollars at risk)
- **Time efficiency** (did you resolve it quickly?)
- **Letter grade** (A through F) with a "case file" summary

## UI Design

### Layout (single screen, no scrolling)
```
┌─────────────────────────────────────────────────────────┐
│  CLAUSE & DAGGER          Day 3 / 7    ██████░░ 14:00   │
├──────────────────────┬──────────────────────────────────┤
│                      │                                  │
│   EVENT TICKER       │     DECISION PANEL               │
│   (scrolling feed    │     (2-4 cards with outcomes)    │
│   of incoming        │                                  │
│   events, news,      │     [Card 1]  [Card 2]          │
│   stakeholder        │     [Card 3]  [Card 4]          │
│   reactions)         │                                  │
│                      ├──────────────────────────────────┤
│                      │   STAKEHOLDER DASHBOARD          │
│                      │   Board ████████░░ 72            │
│                      │   Employees ██████░░░ 58         │
│                      │   Media ████░░░░░░ 35            │
│                      │   Regulators ███████░░ 65        │
│                      │   Customers ████████░ 78         │
├──────────────────────┴──────────────────────────────────┤
│  Legal Exposure: $14.2M  │  Privilege Log: 3 items      │
│  Insurance: $5M policy   │  Outside Counsel: retained   │
└─────────────────────────────────────────────────────────┘
```

### Visual Style
- Background: #0a0a0a (near-black)
- Accent: #d4a44c (warm amber for active elements)
- Alert: #c44d4d (muted red for warnings/escalations)
- Text: #e0ddd5 (warm off-white)
- Fonts: DM Mono for data, DM Sans for prose
- Cards: subtle border, hover glow, click feedback
- Event ticker: typewriter-style text entry, newest at top
- Stakeholder bars: smooth animated transitions

### Responsive
- Desktop-first (1200px+), but playable on tablet
- Mobile: stack layout vertically, cards become full-width

## Deployment
- Repo: `maertbot/clause-and-dagger`
- Deploy: `npm run build && npx gh-pages -d dist`
- Base path: `/clause-and-dagger/`

## Build Phases

### Phase 1: Crisis Engine (core simulation)
Build the state machine: stakeholders, events, decisions, time progression, outcome resolution.
**Test gate:** 500 seeded simulations complete with no dead-end states. Every crisis has at least one path to each letter grade.

### Phase 2: Decision Card System
Build the card UI: present decisions, show predicted impacts, resolve outcomes, update state.
**Test gate:** Every card has bounded, tested effects. No stakeholder score can go below 0 or above 100. All three crises playable to completion.

### Phase 3: Cinematic UI
Build the full war-room interface: event ticker, stakeholder dashboard, decision panel, timer, legal exposure tracker.
**Test gate:** 20-minute playthrough at >=55 FPS. All transitions animate smoothly. No layout overflow at any game state.

### Phase 4: Case File + Replay
Build the end-of-crisis debrief: letter grade, stakeholder final scores, key decisions timeline, case file export.
**Test gate:** Case file accurately reflects all decisions made. Replay hash matches original decision timeline in 10/10 seeded runs.

### Phase 5: Polish + Deploy
Sound design (subtle clicks, event chimes, crisis escalation tone), tutorial overlay for first crisis, three difficulty modes.
**Test gate:** Full playthrough of all 3 crises with no console errors. Deployed and accessible at live URL.

---

Read `/Users/maertbot/.openclaw/workspace/skills/compound-engineering/CODEX-LEARNINGS.md` before writing any code.

After building, create `DEV-NOTES.md` with what worked, what broke, gotchas, and how to extend (add new crises, new decision cards, new stakeholder types).
