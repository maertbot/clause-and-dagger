import { createGame, getAvailableDecisions, applyDecision, simulateGame, replayTimeline } from '../src/engine.js';
import { CRISES, STAKEHOLDERS } from '../src/data.js';

const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const gradePolicies = ['balanced', 'board', 'trust', 'hardball', 'media'];

function phase1() {
  const deadEnds = [];
  const gradesByCrisis = {};
  let runs = 0;
  for (const crisisId of Object.keys(CRISES)) {
    gradesByCrisis[crisisId] = new Set();
    for (let seed = 1; seed <= 500; seed++) {
      const policy = gradePolicies[seed % gradePolicies.length];
      const result = simulateGame({ crisisId, seed, policy, difficulty: ['briefing','redline','blackout'][seed % 3] });
      if (!result.done || !result.final?.grade) deadEnds.push({ crisisId, seed });
      runs += 1;
    }
    for (const grade of findGradeCoverage(crisisId)) gradesByCrisis[crisisId].add(grade);
  }
  assert(deadEnds.length === 0, `Dead-end states found: ${JSON.stringify(deadEnds.slice(0, 3))}`);
  for (const [crisisId, grades] of Object.entries(gradesByCrisis)) {
    const letters = ['A','B','C','D','F'];
    assert(letters.every(letter => grades.has(letter)), `${crisisId} missing grade coverage: ${letters.filter(letter => !grades.has(letter)).join(', ')}`);
  }
  return { runs, gradesByCrisis: Object.fromEntries(Object.entries(gradesByCrisis).map(([k,v]) => [k, [...v].sort()])) };
}

function findGradeCoverage(crisisId) {
  const found = new Set();
  const difficulties = ['briefing', 'redline', 'blackout'];
  for (let seed = 1; seed <= 1000 && found.size < 5; seed++) {
    for (const difficulty of difficulties) {
      const game = createGame({ crisisId, seed, difficulty });
      const random = seeded(seed * 991 + difficulty.length * 17);
      while (!game.done) {
        const available = getAvailableDecisions(game);
        if (!available.length) break;
        const pick = available[Math.floor(random() * available.length)];
        applyDecision(game, pick.id);
      }
      found.add(game.final.grade);
    }
  }
  return found;
}

function seeded(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

function phase2() {
  for (const crisisId of Object.keys(CRISES)) {
    const game = createGame({ crisisId, seed: 42 });
    while (!game.done) {
      const available = getAvailableDecisions(game);
      if (!available.length) break;
      const card = available[0];
      const res = applyDecision(game, card.id);
      assert(res.ok, `Card failed to resolve: ${card.id}`);
      for (const key of STAKEHOLDERS) {
        assert(game.stakeholders[key] >= 0 && game.stakeholders[key] <= 100, `Stakeholder out of bounds for ${key}`);
      }
    }
    assert(game.done, `${crisisId} did not reach completion`);
  }
  return { crisesPlayable: Object.keys(CRISES).length };
}

function phase4() {
  for (let seed = 1; seed <= 10; seed++) {
    const run = simulateGame({ crisisId: 'ransomware', seed, policy: gradePolicies[seed % gradePolicies.length] });
    const replay = replayTimeline({ crisisId: run.crisisId, difficulty: run.difficulty, seed: run.seed, decisions: run.decisionsTaken });
    assert(run.timeline.filter(x => x.kind === 'decision').length === run.decisionsTaken.length, 'Case file timeline mismatch');
    assert(run.replayHash === replay.replayHash, `Replay mismatch on seed ${seed}`);
  }
  return { replaySeedsVerified: 10 };
}

const phase = process.argv[2];
const output = phase === 'phase1' ? phase1() : phase === 'phase2' ? phase2() : phase === 'phase4' ? phase4() : (() => { throw new Error('Unknown phase'); })();
console.log(JSON.stringify({ phase, output }, null, 2));
