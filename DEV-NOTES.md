# DEV-NOTES.md

## What worked
- Vanilla JS was the right call. The game is basically a deterministic state machine with a premium UI shell.
- Splitting the build into `data.js`, `engine.js`, and `main.js` kept the simulation logic clean and the interface expressive.
- Deterministic replay hashes made Phase 4 verification straightforward.
- The biggest gameplay improvement was adding real time scarcity: decisions now consume their stated slots plus coordination overhead, so you cannot take every good option.
- Scenario-specific strategic grading made the outcomes feel more like legal judgment, not generic arcade scoring.

## What broke
- `package.json` was corrupted during an earlier scripted edit and had to be rewritten cleanly.
- Early versions of the engine let the player take effectively every decision, which flattened the game into similar outcomes and failed the grade-coverage gate.
- The first grade formula was too narrow. All runs clustered in the middle. The fix was a mix of stronger strategic bonuses/penalties and real decision scarcity.
- Browser console initially showed a `favicon.ico` 404. Fixed by adding an inline SVG favicon to `index.html`.

## Verification notes
- Phase 1 gate is verified by `npm run verify:phase1`.
- Phase 2 gate is verified by `npm run verify:phase2`.
- Phase 4 gate is verified by `npm run verify:phase4`.
- Production build is verified by `npm run build`.
- Browser verification was done against the local Vite server at `http://127.0.0.1:4173/clause-and-dagger/`.
- Audio is intentionally lightweight Web Audio synthesis. Per the learnings file, automated verification cannot fully validate audio because `AudioContext` requires a user gesture.

## Gotchas
- GitHub Pages deploy needs the Vite base path set to `/clause-and-dagger/` and still requires an explicit deploy step; push alone is not enough.
- Replay verification depends on deterministic decision ordering and event timing. Any future randomness should be seeded.
- If you add richer animations, re-check viewport behavior. The current shell is tuned for desktop and tablet first.

## How to extend

### Add a new crisis
1. Add a new object to `CRISES` in `src/data.js`.
2. Define:
   - `title`, `subtitle`, `summary`
   - `openingTicker`
   - `initialExposure`, `insurance`, `startingStakeholders`
   - `decisions[]`
   - `scheduledEvents[]`
3. Add scenario-specific logic in `strategicOutcomeBonus()` inside `src/engine.js` so the grading reflects the actual strategic texture of that crisis.

### Add new decision cards
1. Add a new entry to the crisis `decisions[]` array.
2. Set:
   - `id`
   - `title`
   - `legal`
   - `time`
   - `impacts`
   - `risk`
   - `exposureDelta`
   - optional `requires` / `tags`
3. Re-run `npm run verify:phase1` and `npm run verify:phase2`.

### Add new stakeholder types
1. Add the key to `STAKEHOLDERS` and `stakeholderMeta` in `src/data.js`.
2. Update every `startingStakeholders`, `impacts`, and scheduled event effect object to include the new stakeholder.
3. Re-check grading logic in `finalizeGrade()`.
4. Re-test UI spacing in `src/main.js` because the dashboard is tightly composed.

## Future upgrade ideas
- Real branching follow-on events unlocked by prior decisions, not just scheduled conditional events.
- Better tutorial choreography with highlighted first moves.
- A proper exported case-file download button.
- Difficulty-specific copy changes, not just numerical pressure changes.
- Small ambient motion/sound pass once manual audio QA is available.
