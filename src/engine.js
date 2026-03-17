import { CRISES, DIFFICULTY, STAKEHOLDERS } from './data.js';

export const TOTAL_DAYS = 7;
export const SLOTS_PER_DAY = 3;
const TOTAL_SLOTS = TOTAL_DAYS * SLOTS_PER_DAY;

export function createRng(seed = 1) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const clone = (obj) => JSON.parse(JSON.stringify(obj));

export function createGame({ crisisId = 'ransomware', difficulty = 'redline', seed = 1 } = {}) {
  const crisis = clone(CRISES[crisisId]);
  const difficultyMeta = DIFFICULTY[difficulty] || DIFFICULTY.redline;
  const rng = createRng(seed);
  const state = {
    seed,
    crisisId,
    difficulty,
    crisis,
    difficultyMeta,
    day: 1,
    slot: 1,
    turn: 0,
    done: false,
    ticker: crisis.openingTicker.map((text, idx) => ({ id: `open_${idx}`, type: 'opening', text })),
    stakeholders: { ...crisis.startingStakeholders },
    exposure: crisis.initialExposure,
    insurance: crisis.insurance,
    privilegeLog: 0,
    outsideCounsel: false,
    timeline: [],
    decisionsTaken: [],
    decisionCounts: {},
    eventsResolved: [],
    replayHash: '',
    audioUnlocked: false,
    performance: 0,
  };
  updateReplayHash(state);
  return state;

  function random() { return rng(); }
}

function eventAllowed(event, state) {
  if (event.requires && !event.requires.every((id) => state.decisionsTaken.includes(id))) return false;
  if (event.requiresAny && !event.requiresAny.some((id) => state.decisionsTaken.includes(id))) return false;
  if (event.requiresNot && event.requiresNot.some((id) => state.decisionsTaken.includes(id))) return false;
  return true;
}

export function getAvailableDecisions(state) {
  if (state.done) return [];
  const pool = state.crisis.decisions.filter((decision) => {
    if (state.decisionsTaken.includes(decision.id)) return false;
    if (decision.requires && !decision.requires.every((req) => state.decisionsTaken.includes(req))) return false;
    return true;
  });
  return pool
    .map((decision, index) => ({ decision, rank: createRng(state.seed + state.turn * 97 + index * 13)() }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 4)
    .map((entry) => entry.decision);
}

export function applyDecision(state, decisionId) {
  if (state.done) return { ok: false, reason: 'Game complete' };
  const decision = state.crisis.decisions.find((item) => item.id === decisionId);
  if (!decision) return { ok: false, reason: 'Unknown decision' };
  if (state.decisionsTaken.includes(decisionId)) return { ok: false, reason: 'Decision already used' };
  if (decision.requires && !decision.requires.every((req) => state.decisionsTaken.includes(req))) return { ok: false, reason: 'Decision locked' };

  const riskRoll = createRng(state.seed + state.turn * 17 + decision.time * 31)();
  const volatility = state.difficultyMeta.volatility;
  const swung = riskRoll < decision.risk * volatility;
  const drift = swung ? -1 : 1;
  const impacts = {};

  for (const key of STAKEHOLDERS) {
    const base = decision.impacts[key] ?? 0;
    const magnitude = swung ? Math.ceil(Math.abs(base) * 0.8 + 1) : Math.floor(Math.abs(base) * 0.3);
    const signed = base === 0 ? 0 : base + Math.sign(base) * drift * magnitude;
    impacts[key] = signed;
    state.stakeholders[key] = clamp(state.stakeholders[key] + signed, 0, 100);
  }

  const exposureShift = (decision.exposureDelta ?? 0) * state.difficultyMeta.exposure;
  state.exposure = clamp(Number((state.exposure + exposureShift + (swung ? Math.max(0.3, decision.risk * 1.5) : -0.25)).toFixed(1)), 0.5, 99.9);
  state.performance += Object.values(impacts).reduce((sum, value) => sum + value, 0) - exposureShift * 2 + (swung ? -6 : 4);
  if (decision.tags?.includes('privilege')) state.privilegeLog += 1;
  if (decision.tags?.includes('counsel') || decision.tags?.includes('investigation')) state.outsideCounsel = true;

  state.turn += 1;
  state.decisionsTaken.push(decision.id);
  state.decisionCounts[decision.id] = (state.decisionCounts[decision.id] || 0) + 1;
  state.timeline.push({
    kind: 'decision',
    id: decision.id,
    title: decision.title,
    legal: decision.legal,
    impacts,
    riskRoll,
    swung,
    day: state.day,
    slot: state.slot,
    exposure: state.exposure,
  });
  state.ticker.unshift({ id: `d_${decision.id}_${state.turn}`, type: 'decision', text: `${decision.title} executed — ${swung ? 'blowback exceeds forecast' : 'stabilization beats forecast'}.` });
  advanceTime(state, decision.time + 2);
  updateReplayHash(state);
  return { ok: true, decision, swung, impacts };
}

export function advanceTime(state, amount = 1) {
  let remaining = Math.max(1, amount);
  while (remaining > 0 && !state.done) {
    state.slot += 1;
    if (state.slot > SLOTS_PER_DAY) {
      state.slot = 1;
      state.day += 1;
    }
    resolveScheduled(state);
    if (state.day > TOTAL_DAYS || state.turn >= TOTAL_SLOTS || state.decisionsTaken.length >= state.crisis.decisions.length) {
      state.done = true;
      finalizeGrade(state);
      break;
    }
    remaining -= 1;
  }
}

function resolveScheduled(state) {
  const current = state.crisis.scheduledEvents.filter((event) => event.day === state.day && event.slot === state.slot && !state.eventsResolved.includes(event.text) && eventAllowed(event, state));
  for (const event of current) {
    state.eventsResolved.push(event.text);
    for (const key of STAKEHOLDERS) {
      state.stakeholders[key] = clamp(state.stakeholders[key] + (event.effects[key] ?? 0), 0, 100);
    }
    const eventExposure = event.exposureDelta * state.difficultyMeta.pressure;
    state.exposure = clamp(Number((state.exposure + eventExposure).toFixed(1)), 0.5, 99.9);
    state.performance += Object.values(event.effects).reduce((sum, value) => sum + value, 0) - eventExposure * 2;
    state.timeline.push({ kind: 'event', title: event.text, day: state.day, slot: state.slot, exposure: state.exposure });
    state.ticker.unshift({ id: `e_${state.day}_${state.slot}_${state.eventsResolved.length}`, type: 'event', text: event.text });
  }
}

export function finalizeGrade(state) {
  const average = STAKEHOLDERS.reduce((sum, key) => sum + state.stakeholders[key], 0) / STAKEHOLDERS.length;
  const exposurePenalty = Math.min(32, state.exposure * 0.85);
  const speedBonus = Math.max(0, 14 - state.turn * 0.5);
  const performanceBonus = state.performance * 0.18;
  const strategyBonus = strategicOutcomeBonus(state);
  const score = average - exposurePenalty + speedBonus + performanceBonus + strategyBonus;
  let grade = 'F';
  if (score >= 80) grade = 'A';
  else if (score >= 68) grade = 'B';
  else if (score >= 56) grade = 'C';
  else if (score >= 46) grade = 'D';
  state.final = {
    average: Number(average.toFixed(1)),
    score: Number(score.toFixed(1)),
    grade,
    summary: summarize(state, grade),
  };
  updateReplayHash(state);
}

function strategicOutcomeBonus(state) {
  const picks = new Set(state.decisionsTaken);
  if (state.crisisId === 'ransomware') {
    let bonus = 0;
    if (picks.has('rw_war_room')) bonus += 14; else bonus -= 10;
    if (picks.has('rw_fbi')) bonus += 10; else bonus -= 6;
    if (picks.has('rw_board_cadence')) bonus += 8; else bonus -= 4;
    if (picks.has('rw_vendor')) bonus += 6;
    if (picks.has('rw_pay')) bonus -= 24;
    if (picks.has('rw_disclose_fast')) bonus += 8;
    if (picks.has('rw_disclose_delayed') && !picks.has('rw_war_room')) bonus -= 10;
    if (picks.has('rw_rebuild')) bonus += 5;
    return bonus;
  }
  if (state.crisisId === 'liability') {
    let bonus = 0;
    if (picks.has('pl_hold')) bonus += 10; else bonus -= 8;
    if (picks.has('pl_experts')) bonus += 8; else bonus -= 6;
    if (picks.has('pl_tender')) bonus += 6;
    if (picks.has('pl_recall')) bonus += 14; else bonus -= 16;
    if (picks.has('pl_wait')) bonus -= 18;
    if (picks.has('pl_ship_stop')) bonus += 7;
    if (picks.has('pl_media')) bonus += 4;
    return bonus;
  }
  if (state.crisisId === 'labor') {
    let bonus = 0;
    if (picks.has('lb_listen')) bonus += 12; else bonus -= 8;
    if (picks.has('lb_committee')) bonus += 10; else bonus -= 6;
    if (picks.has('lb_osha')) bonus += 9; else bonus -= 5;
    if (picks.has('lb_shutdown')) bonus += 6;
    if (picks.has('lb_replace')) bonus -= 18;
    if (picks.has('lb_warn')) bonus += 4;
    if (picks.has('lb_statement')) bonus += 4;
    return bonus;
  }
  return 0;
}

function summarize(state, grade) {
  const best = Object.entries(state.stakeholders).sort((a, b) => b[1] - a[1])[0];
  const worst = Object.entries(state.stakeholders).sort((a, b) => a[1] - b[1])[0];
  return `${grade} outcome. ${best[0]} held strongest at ${best[1]}. ${worst[0]} remains most damaged at ${worst[1]}. Residual exposure sits at $${state.exposure.toFixed(1)}M.`;
}

export function makeReplayHash(state) {
  return state.timeline.map((item) => `${item.kind}:${item.id || item.title}:${item.day}.${item.slot}`).join('|');
}

export function updateReplayHash(state) {
  state.replayHash = makeReplayHash(state);
  return state.replayHash;
}

export function replayTimeline({ crisisId, difficulty = 'redline', seed = 1, decisions = [] }) {
  const state = createGame({ crisisId, difficulty, seed });
  for (const id of decisions) {
    const res = applyDecision(state, id);
    if (!res.ok) break;
    if (state.done) break;
  }
  if (!state.done) {
    while (!state.done) {
      const next = getAvailableDecisions(state)[0];
      if (!next) {
        state.done = true;
        finalizeGrade(state);
        break;
      }
      applyDecision(state, next.id);
    }
  }
  return state;
}

export function simulateGame({ crisisId, difficulty = 'redline', seed = 1, policy = 'balanced' }) {
  const state = createGame({ crisisId, difficulty, seed });
  while (!state.done) {
    const decisions = getAvailableDecisions(state);
    if (!decisions.length) {
      state.done = true;
      finalizeGrade(state);
      break;
    }
    const scored = decisions.map((decision) => ({ decision, score: heuristicScore(state, decision, policy) }))
      .sort((a, b) => b.score - a.score);
    const pick = scored[0]?.decision || decisions[0];
    applyDecision(state, pick.id);
  }
  return state;
}

function heuristicScore(state, decision, policy) {
  const impacts = Object.values(decision.impacts).reduce((a, b) => a + b, 0);
  const exposure = -(decision.exposureDelta || 0) * 5;
  const certainty = (1 - decision.risk) * 4;
  const boardBias = policy === 'board' ? (decision.impacts.board || 0) * 2 : 0;
  const trustBias = policy === 'trust' ? ((decision.impacts.customers || 0) + (decision.impacts.employees || 0)) * 1.3 : 0;
  const hardballBias = policy === 'hardball' ? -(decision.risk * 8) + ((decision.impacts.board || 0) + (decision.impacts.regulators || 0)) : 0;
  const mediaBias = policy === 'media' ? (decision.impacts.media || 0) * 1.8 : 0;
  return impacts + exposure + certainty + boardBias + trustBias + hardballBias + mediaBias - decision.time * 0.8;
}

