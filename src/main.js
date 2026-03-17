import { CRISES, DIFFICULTY, stakeholderMeta, STAKEHOLDERS } from './data.js';
import { applyDecision, createGame, getAvailableDecisions, replayTimeline } from './engine.js';

const app = document.querySelector('#app');
const state = createGame({ crisisId: 'ransomware', difficulty: 'redline', seed: Date.now() % 100000 });

const audio = createAudio();
let tutorialVisible = true;
let replayOpen = false;

function render() {
  const crisis = CRISES[state.crisisId];
  app.innerHTML = `
    <div class="shell">
      <div class="scanlines"></div>
      <header class="topbar panel">
        <div>
          <div class="eyebrow">Cinematic corporate crisis strategy</div>
          <h1>CLAUSE &amp; DAGGER <span>Redline City</span></h1>
        </div>
        <div class="topbar-meta mono">
          <div><label>Scenario</label><strong>${crisis.title}</strong></div>
          <div><label>Day</label><strong>${Math.min(state.day, 7)} / 7</strong></div>
          <div><label>Slot</label><strong>${slotLabel(state.slot)}</strong></div>
          <div><label>Difficulty</label><strong>${DIFFICULTY[state.difficulty].label}</strong></div>
        </div>
      </header>
      <main class="layout ${state.done ? 'is-done' : ''}">
        <section class="ticker panel">
          <div class="section-header"><span>Event ticker</span><span class="mono">${state.ticker.length} logs</span></div>
          <div class="ticker-feed">
            ${state.ticker.slice(0, 12).map(item => `<article class="ticker-item ${item.type}"><span class="ticker-pip"></span><p>${item.text}</p></article>`).join('')}
          </div>
        </section>
        <section class="main-stack">
          <section class="decision-panel panel">
            <div class="section-header">
              <span>Decision panel</span>
              <div class="actions">
                <select id="scenario-select">${Object.values(CRISES).map(c => `<option value="${c.id}" ${c.id === state.crisisId ? 'selected' : ''}>${c.title}</option>`).join('')}</select>
                <select id="difficulty-select">${Object.entries(DIFFICULTY).map(([key, val]) => `<option value="${key}" ${key === state.difficulty ? 'selected' : ''}>${val.label}</option>`).join('')}</select>
                <button id="new-run">New run</button>
              </div>
            </div>
            <div class="scenario-summary">
              <h2>${crisis.subtitle}</h2>
              <p>${crisis.summary}</p>
            </div>
            <div class="card-grid">
              ${renderCards()}
            </div>
          </section>
          <section class="dashboard panel">
            <div class="dashboard-grid">
              <div>
                <div class="section-header"><span>Stakeholders</span><span class="mono">Confidence</span></div>
                ${STAKEHOLDERS.map(key => renderStakeholder(key)).join('')}
              </div>
              <div class="metrics">
                <div class="metric"><label>Legal exposure</label><strong>$${state.exposure.toFixed(1)}M</strong></div>
                <div class="metric"><label>Insurance</label><strong>${state.insurance}</strong></div>
                <div class="metric"><label>Privilege log</label><strong>${state.privilegeLog} items</strong></div>
                <div class="metric"><label>Outside counsel</label><strong>${state.outsideCounsel ? 'retained' : 'not retained'}</strong></div>
                <div class="metric"><label>Replay hash</label><strong class="mono small">${state.replayHash.slice(0, 48) || '—'}</strong></div>
                <div class="metric"><label>Timeline</label><strong>${state.timeline.length} entries</strong></div>
              </div>
            </div>
          </section>
        </section>
      </main>
      ${renderFooter()}
      ${tutorialVisible ? renderTutorial() : ''}
      ${replayOpen ? renderCaseFile() : ''}
    </div>
  `;
  bindEvents();
}

function renderCards() {
  if (state.done) {
    return `<div class="finished-state"><h3>Case file ready</h3><p>${state.final.summary}</p><div class="finished-actions"><button data-action="open-case">Open case file</button><button data-action="restart">Run it again</button></div></div>`;
  }
  const decisions = getAvailableDecisions(state);
  return decisions.map(card => `
    <button class="decision-card" data-decision="${card.id}">
      <div class="card-top"><span class="mono">${card.time} slot${card.time > 1 ? 's' : ''}</span><span class="risk ${riskClass(card.risk)}">${card.oddsText}</span></div>
      <h3>${card.title}</h3>
      <p>${card.text}</p>
      <div class="legal mono">${card.legal}</div>
      <div class="impact-row">${STAKEHOLDERS.map(key => renderArrow(key, card.impacts[key])).join('')}</div>
    </button>`).join('');
}

function renderStakeholder(key) {
  const meta = stakeholderMeta[key];
  const value = state.stakeholders[key];
  return `<div class="stakeholder"><div class="stakehead"><span>${meta.label}</span><strong class="mono">${value}</strong></div><div class="bar"><div class="fill" style="width:${value}%;--bar:${meta.color}"></div></div></div>`;
}

function renderArrow(key, value) {
  const meta = stakeholderMeta[key];
  const cls = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
  const glyph = value > 0 ? '↑' : value < 0 ? '↓' : '·';
  return `<span class="impact ${cls}" style="--impact:${meta.color}">${meta.label.slice(0, 3)} ${glyph}${Math.abs(value || 0)}</span>`;
}

function renderFooter() {
  return `<footer class="bottombar panel"><div class="status-pill">${state.done ? `Final grade ${state.final.grade}` : `Turn ${state.turn + 1} — ${slotLabel(state.slot)} / Day ${Math.min(state.day, 7)}`}</div><div class="footer-actions"><button id="tutorial-toggle">${tutorialVisible ? 'Hide tutorial' : 'Show tutorial'}</button><button id="case-file">Case file</button></div></footer>`;
}

function renderTutorial() {
  return `<aside class="tutorial panel"><div class="section-header"><span>War room brief</span><button data-action="dismiss-tutorial">×</button></div><ol><li>Choose a scenario and difficulty.</li><li>Play one decision card at a time. Time passes automatically.</li><li>Every move hits stakeholder confidence, exposure, and downstream events.</li><li>Your goal is a clean case file: low exposure, stable stakeholders, no surprises.</li></ol></aside>`;
}

function renderCaseFile() {
  const final = state.final || { grade: '—', summary: 'No finished run yet.', score: 0, average: 0 };
  return `<section class="case-file-overlay"><div class="case-file panel"><div class="section-header"><span>Case file</span><button data-action="close-case">×</button></div><div class="case-file-hero"><div><div class="eyebrow">Disposition</div><h2>${final.grade}</h2><p>${final.summary}</p></div><div class="score-grid mono"><div><label>Composite</label><strong>${final.score}</strong></div><div><label>Average confidence</label><strong>${final.average}</strong></div><div><label>Residual exposure</label><strong>$${state.exposure.toFixed(1)}M</strong></div></div></div><div class="case-columns"><div><h3>Decision timeline</h3><div class="timeline">${state.timeline.map(item => `<article><span class="mono">D${item.day}.${item.slot}</span><div><strong>${item.title || item.id}</strong><p>${item.kind === 'decision' ? item.legal : 'Event escalation'}</p></div></article>`).join('')}</div></div><div><h3>Export</h3><textarea readonly>${buildExport()}</textarea><button data-action="copy-export">Copy summary</button><button data-action="replay-run">Verify replay hash</button></div></div></div></section>`;
}

function buildExport() {
  const payload = {
    crisis: state.crisisId,
    difficulty: state.difficulty,
    seed: state.seed,
    grade: state.final?.grade,
    replayHash: state.replayHash,
    decisions: state.decisionsTaken,
    stakeholders: state.stakeholders,
    exposure: state.exposure,
  };
  return JSON.stringify(payload, null, 2);
}

function bindEvents() {
  document.querySelectorAll('[data-decision]').forEach((button) => button.onclick = () => {
    audio.unlock();
    const id = button.dataset.decision;
    const res = applyDecision(state, id);
    if (res.ok) audio.tick(res.swung ? 'alert' : 'click');
    if (state.done) audio.tick('resolve');
    render();
  });

  document.querySelector('#new-run')?.addEventListener('click', () => resetGame());
  document.querySelector('#scenario-select')?.addEventListener('change', (e) => resetGame({ crisisId: e.target.value }));
  document.querySelector('#difficulty-select')?.addEventListener('change', (e) => resetGame({ difficulty: e.target.value }));
  document.querySelector('#tutorial-toggle')?.addEventListener('click', () => { tutorialVisible = !tutorialVisible; render(); });
  document.querySelector('#case-file')?.addEventListener('click', () => { replayOpen = true; render(); });
  document.querySelector('[data-action="dismiss-tutorial"]')?.addEventListener('click', () => { tutorialVisible = false; render(); });
  document.querySelector('[data-action="close-case"]')?.addEventListener('click', () => { replayOpen = false; render(); });
  document.querySelector('[data-action="open-case"]')?.addEventListener('click', () => { replayOpen = true; render(); });
  document.querySelector('[data-action="restart"]')?.addEventListener('click', () => resetGame());
  document.querySelector('[data-action="copy-export"]')?.addEventListener('click', async () => { await navigator.clipboard.writeText(buildExport()); });
  document.querySelector('[data-action="replay-run"]')?.addEventListener('click', () => { const replay = replayTimeline({ crisisId: state.crisisId, difficulty: state.difficulty, seed: state.seed, decisions: state.decisionsTaken }); alert(replay.replayHash === state.replayHash ? 'Replay hash verified.' : 'Replay mismatch detected.'); });
}

function resetGame(overrides = {}) {
  const fresh = createGame({
    crisisId: overrides.crisisId || document.querySelector('#scenario-select')?.value || state.crisisId,
    difficulty: overrides.difficulty || document.querySelector('#difficulty-select')?.value || state.difficulty,
    seed: (Date.now() + Math.floor(Math.random() * 999)) % 100000,
  });
  Object.keys(state).forEach(key => delete state[key]);
  Object.assign(state, fresh);
  replayOpen = false;
  render();
}

function slotLabel(slot) {
  return ['Morning', 'Afternoon', 'Evening'][slot - 1] || 'After hours';
}

function riskClass(risk) {
  if (risk >= 0.45) return 'hot';
  if (risk >= 0.22) return 'warm';
  return 'cool';
}

function createAudio() {
  let context;
  const notes = { click: 220, alert: 140, resolve: 310 };
  const unlock = () => {
    if (context || typeof window.AudioContext === 'undefined') return;
    context = new window.AudioContext();
  };
  const tick = (kind) => {
    if (!context) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = kind === 'alert' ? 'square' : 'triangle';
    osc.frequency.value = notes[kind] || 180;
    gain.gain.value = 0.01;
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.15);
    osc.stop(context.currentTime + 0.16);
  };
  return { unlock, tick };
}

const style = document.createElement('style');
style.textContent = `
  :root {
    --bg: #0a0a0a;
    --panel: rgba(19, 19, 20, 0.92);
    --line: rgba(212, 164, 76, 0.18);
    --amber: #d4a44c;
    --red: #c44d4d;
    --text: #e0ddd5;
    --muted: rgba(224, 221, 213, 0.62);
    --shadow: 0 18px 50px rgba(0,0,0,0.45);
  }
  * { box-sizing: border-box; }
  body { margin: 0; overflow: hidden; font-family: 'DM Sans', sans-serif; color: var(--text); background: radial-gradient(circle at top, rgba(212,164,76,0.08), transparent 26%), linear-gradient(180deg, #060606, #0a0a0a 35%, #090909); min-height: 100vh; }
  button, select, textarea { font: inherit; }
  .shell { max-width: 1440px; margin: 0 auto; height: 100vh; padding: 20px; position: relative; display: flex; flex-direction: column; }
  .scanlines { pointer-events: none; position: fixed; inset: 0; background: linear-gradient(transparent 0%, rgba(255,255,255,0.015) 50%, transparent 100%); background-size: 100% 4px; opacity: 0.35; }
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); backdrop-filter: blur(14px); }
  .topbar { display: flex; justify-content: space-between; align-items: end; padding: 18px 22px; margin-bottom: 18px; }
  .eyebrow { text-transform: uppercase; letter-spacing: 0.18em; font-size: 11px; color: var(--muted); }
  h1 { margin: 6px 0 0; font-size: clamp(30px, 5vw, 58px); line-height: 0.9; letter-spacing: -0.04em; }
  h1 span { display: block; color: var(--amber); font-size: 0.5em; letter-spacing: 0.05em; text-transform: uppercase; margin-top: 6px; }
  .topbar-meta { display: grid; grid-template-columns: repeat(2, minmax(120px, 1fr)); gap: 10px 18px; }
  .topbar-meta label, .metric label, .score-grid label { display: block; color: var(--muted); font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 3px; }
  .mono { font-family: 'DM Mono', monospace; }
  .small { font-size: 12px; }
  .layout { display: grid; grid-template-columns: 360px 1fr; gap: 18px; min-height: 0; flex: 1; }
  .main-stack { display: grid; grid-template-rows: 1fr auto; gap: 18px; min-height: 0; }
  .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.14em; font-size: 12px; color: var(--muted); }
  .ticker { padding: 18px; overflow: hidden; min-height: 0; }
  .ticker-feed { display: flex; flex-direction: column; gap: 10px; overflow: auto; max-height: 100%; }
  .ticker-item { display: grid; grid-template-columns: 8px 1fr; gap: 12px; padding: 14px; background: linear-gradient(135deg, rgba(255,255,255,0.02), transparent); border: 1px solid rgba(255,255,255,0.04); border-radius: 14px; animation: fadeIn 260ms ease; }
  .ticker-pip { margin-top: 6px; width: 8px; height: 8px; border-radius: 999px; background: var(--amber); box-shadow: 0 0 18px rgba(212,164,76,0.7); }
  .ticker-item.event .ticker-pip { background: var(--red); box-shadow: 0 0 18px rgba(196,77,77,0.7); }
  .ticker-item p { margin: 0; line-height: 1.4; }
  .decision-panel, .dashboard, .tutorial, .bottombar, .case-file { padding: 18px; }
  .actions, .footer-actions { display: flex; gap: 10px; }
  select, button { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: var(--text); padding: 10px 12px; border-radius: 12px; }
  button { cursor: pointer; transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease; }
  button:hover { transform: translateY(-1px); border-color: rgba(212,164,76,0.6); box-shadow: 0 0 0 1px rgba(212,164,76,0.18), 0 14px 28px rgba(0,0,0,0.24); }
  .scenario-summary { margin-bottom: 16px; max-width: 820px; }
  .scenario-summary h2 { margin: 0 0 8px; font-size: 28px; }
  .scenario-summary p { margin: 0; color: var(--muted); max-width: 70ch; }
  .card-grid { display: grid; grid-template-columns: repeat(2, minmax(240px, 1fr)); gap: 14px; }
  .decision-card { text-align: left; padding: 18px; min-height: 230px; background: linear-gradient(160deg, rgba(255,255,255,0.03), rgba(212,164,76,0.03)); border: 1px solid rgba(255,255,255,0.08); border-radius: 18px; display: flex; flex-direction: column; gap: 14px; }
  .card-top, .impact-row { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .decision-card h3 { margin: 0; font-size: 22px; }
  .decision-card p { margin: 0; color: var(--muted); line-height: 1.5; }
  .legal { color: var(--amber); font-size: 12px; line-height: 1.5; }
  .risk { padding: 4px 8px; border-radius: 999px; font-size: 11px; border: 1px solid currentColor; }
  .risk.cool { color: #77d69b; } .risk.warm { color: var(--amber); } .risk.hot { color: #ff8d8d; }
  .impact { font-size: 11px; padding: 5px 8px; border-radius: 999px; background: rgba(255,255,255,0.04); color: var(--impact); }
  .dashboard-grid { display: grid; grid-template-columns: 1.3fr 0.7fr; gap: 22px; }
  .stakeholder + .stakeholder { margin-top: 14px; }
  .stakehead { display: flex; justify-content: space-between; margin-bottom: 7px; }
  .bar { height: 12px; border-radius: 999px; overflow: hidden; background: rgba(255,255,255,0.06); }
  .fill { height: 100%; background: linear-gradient(90deg, color-mix(in oklab, var(--bar) 36%, #101010), var(--bar)); box-shadow: 0 0 18px color-mix(in oklab, var(--bar) 50%, transparent); transition: width 420ms ease; }
  .metrics { display: grid; gap: 12px; }
  .metric { padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); }
  .metric strong { font-size: 20px; }
  .bottombar { margin-top: 18px; display: flex; justify-content: space-between; align-items: center; }
  .status-pill { padding: 12px 14px; border-radius: 999px; background: rgba(212,164,76,0.08); color: var(--amber); }
  .tutorial { position: fixed; right: 20px; bottom: 92px; width: min(380px, calc(100vw - 40px)); z-index: 3; }
  .tutorial ol { margin: 0; padding-left: 18px; color: var(--muted); line-height: 1.6; }
  .finished-state { padding: 26px; border-radius: 20px; background: radial-gradient(circle at top left, rgba(212,164,76,0.12), rgba(255,255,255,0.02)); min-height: 260px; display: grid; place-items: center; text-align: center; }
  .finished-actions { display: flex; gap: 12px; }
  .case-file-overlay { position: fixed; inset: 0; background: rgba(5,5,5,0.78); display: grid; place-items: center; padding: 24px; z-index: 4; }
  .case-file { width: min(1080px, 100%); max-height: 92vh; overflow: auto; }
  .case-file-hero { display: grid; grid-template-columns: 1fr auto; gap: 18px; margin-bottom: 22px; }
  .case-file-hero h2 { font-size: 72px; margin: 0; color: var(--amber); }
  .score-grid { display: grid; grid-template-columns: repeat(3, minmax(120px, 1fr)); gap: 12px; }
  .score-grid > div, textarea { padding: 14px; border-radius: 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); }
  .case-columns { display: grid; grid-template-columns: 1.2fr 1fr; gap: 18px; }
  .timeline { display: grid; gap: 10px; }
  .timeline article { display: grid; grid-template-columns: 72px 1fr; gap: 12px; padding: 12px; border-radius: 14px; background: rgba(255,255,255,0.03); }
  textarea { width: 100%; min-height: 300px; color: var(--text); }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(6px);} to { opacity: 1; transform: translateY(0);} }
  @media (max-width: 1100px) { .layout, .case-columns, .dashboard-grid, .case-file-hero { grid-template-columns: 1fr; } .card-grid { grid-template-columns: 1fr; } }
  @media (max-width: 760px) { .shell { padding: 12px; } .topbar, .bottombar { flex-direction: column; align-items: stretch; gap: 12px; } .topbar-meta { grid-template-columns: repeat(2, 1fr);} .tutorial { left: 12px; right: 12px; width: auto; bottom: 12px; } }
`;
document.head.appendChild(style);
render();
