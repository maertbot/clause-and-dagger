export const STAKEHOLDERS = ['board', 'employees', 'media', 'regulators', 'customers'];

export const stakeholderMeta = {
  board: { label: 'Board', color: '#d4a44c' },
  employees: { label: 'Employees', color: '#9c6bff' },
  media: { label: 'Media', color: '#c44d4d' },
  regulators: { label: 'Regulators', color: '#66a7ff' },
  customers: { label: 'Customers', color: '#67c587' },
};

const imp = (board, employees, media, regulators, customers) => ({ board, employees, media, regulators, customers });

export const DIFFICULTY = {
  briefing: { label: 'Briefing', pressure: 0.9, volatility: 0.9, exposure: 0.9 },
  redline: { label: 'Redline', pressure: 1, volatility: 1, exposure: 1 },
  blackout: { label: 'Blackout', pressure: 1.15, volatility: 1.12, exposure: 1.15 },
};

export const CRISES = {
  ransomware: {
    id: 'ransomware',
    title: 'Iron Curtain',
    subtitle: 'Ransomware Attack',
    summary: 'A coordinated ransomware strike freezes production, locks finance systems, and raises the specter of customer-data exposure.',
    openingTicker: [
      '03:07 — Plant control systems fail safe across two facilities.',
      '03:19 — Anonymous ransom note demands 430 BTC and threatens customer dumps.',
      '04:10 — CEO wants an answer before the board wakes up.'
    ],
    initialExposure: 18.4,
    insurance: '$5M cyber tower',
    startingStakeholders: { board: 62, employees: 58, media: 44, regulators: 52, customers: 65 },
    decisions: [
      { id: 'rw_war_room', title: 'Activate Privileged War Room', legal: 'Attorney-client privilege / incident response protocol', time: 1, impacts: imp(6, 2, -1, 5, 1), risk: 0.08, exposureDelta: -0.9, tags: ['privilege', 'investigation'], oddsText: 'High certainty', text: 'Route the investigation through counsel, preserve privilege, and impose an evidence lockdown.', unlocks: ['rw_fbi', 'rw_disclose_delayed'] },
      { id: 'rw_pay', title: 'Authorize Conditional Ransom Payment', legal: 'OFAC sanctions screen / fiduciary risk mitigation', time: 2, impacts: imp(-4, -6, -7, -9, 3), risk: 0.65, exposureDelta: -3.2, tags: ['ransom', 'speed'], oddsText: 'Volatile', text: 'If clean decryption keys arrive, downtime shortens. If not, you look weak and exposed.' },
      { id: 'rw_rebuild', title: 'Refuse Payment; Rebuild from Clean Backups', legal: 'Business judgment / records preservation', time: 2, impacts: imp(5, 3, 1, 4, -3), risk: 0.34, exposureDelta: -1.4, tags: ['integrity', 'operations'], oddsText: 'Moderate risk', text: 'Takes longer, but protects credibility with regulators and the board if execution holds.' },
      { id: 'rw_fbi', title: 'Bring in FBI + External Forensics', legal: 'Law enforcement coordination / forensic chain', time: 1, impacts: imp(3, -1, 0, 7, 2), risk: 0.16, exposureDelta: -1.2, tags: ['regulator', 'forensics'], requires: ['rw_war_room'], oddsText: 'High certainty', text: 'Signals seriousness and improves facts, but employees fear the situation is bigger than first disclosed.' },
      { id: 'rw_disclose_fast', title: 'Immediate Customer Disclosure', legal: 'State breach notification posture', time: 1, impacts: imp(-3, 5, 8, 4, 7), risk: 0.2, exposureDelta: 1.1, tags: ['disclosure', 'trust'], oddsText: 'Controlled risk', text: 'Transparency calms some constituencies but may outrun the facts.' },
      { id: 'rw_disclose_delayed', title: 'Hold Disclosure Pending Scope Validation', legal: 'Materiality / investigation exception', time: 1, impacts: imp(4, -3, -5, 2, -6), risk: 0.41, exposureDelta: -0.6, tags: ['delay', 'precision'], requires: ['rw_war_room'], oddsText: 'Moderate risk', text: 'Buys precision. If the leak widens before you speak, trust gets punished.' },
      { id: 'rw_board_cadence', title: 'Board Cadence: 6-Hour Updates', legal: 'Director oversight / D&O posture', time: 1, impacts: imp(8, 0, 0, 1, 0), risk: 0.05, exposureDelta: -0.4, tags: ['board'], oddsText: 'High certainty', text: 'Keeps the board from learning facts through rumor and curbs panic.' },
      { id: 'rw_vendor', title: 'Tender Claim Against Security Vendor', legal: 'MSA indemnity / negligence reservation', time: 1, impacts: imp(2, 0, -1, 3, 1), risk: 0.22, exposureDelta: -2.4, tags: ['indemnity', 'insurance'], oddsText: 'Moderate risk', text: 'Potential recovery later; optics are neutral now.' },
    ],
    scheduledEvents: [
      { day: 1, slot: 2, text: 'IT reports backups may be intact but restoration windows are unclear.', effects: imp(-1, -2, 1, 0, -1), exposureDelta: 0.7 },
      { day: 2, slot: 1, text: 'Trade press starts asking whether customer PII is involved.', effects: imp(-2, 0, 5, -1, -3), exposureDelta: 1.2 },
      { day: 3, slot: 2, text: 'Major customer threatens contract remedies if service restoration slips again.', effects: imp(-2, -1, 0, 0, -6), exposureDelta: 1.8 },
      { day: 5, slot: 1, text: 'State AG coalition requests preservation of forensic records and notice timing.', effects: imp(-2, 0, 0, -4, -1), exposureDelta: 1.1 },
      { day: 6, slot: 3, text: 'Anonymous screenshot of the ransom note reaches social media.', effects: imp(-3, -2, 6, 0, -4), exposureDelta: 1.4 },
    ],
  },
  liability: {
    id: 'liability',
    title: 'Sawdust & Subpoenas',
    subtitle: 'Product Liability Storm',
    summary: 'Structural failure rumors around a flagship product line are metastasizing faster than engineering can disprove them.',
    openingTicker: [
      '07:42 — Regional contractor posts collapsed truss footage to LinkedIn.',
      '08:03 — Plaintiffs firm says it is "investigating widespread failures."',
      '08:26 — Sales asks whether they should stop shipping.'
    ],
    initialExposure: 21.6,
    insurance: '$12M product tower',
    startingStakeholders: { board: 60, employees: 61, media: 40, regulators: 55, customers: 59 },
    decisions: [
      { id: 'pl_hold', title: 'Issue Litigation Hold', legal: 'Document preservation / spoliation risk', time: 1, impacts: imp(6, -1, 0, 6, 1), risk: 0.06, exposureDelta: -1.0, tags: ['hold', 'discipline'], oddsText: 'High certainty', text: 'Locks the record. Slight internal friction, major long-tail value.' },
      { id: 'pl_recall', title: 'Voluntary Limited Recall', legal: 'CPSC/industry recall protocol', time: 2, impacts: imp(3, 2, 5, 6, 8), risk: 0.28, exposureDelta: -4.0, tags: ['recall', 'trust'], oddsText: 'Moderate risk', text: 'Expensive, but can contain the wave if engineering facts support scope.' },
      { id: 'pl_wait', title: 'Delay Recall Pending Failure Analysis', legal: 'Business judgment / defect verification', time: 1, impacts: imp(1, -2, -4, -2, -5), risk: 0.47, exposureDelta: -0.9, tags: ['patience'], oddsText: 'Volatile', text: 'Preserves optionality if rumors are false. Punishing if more incidents appear.' },
      { id: 'pl_experts', title: 'Retain Independent Engineering Experts', legal: 'Expert retention / privileged investigation', time: 1, impacts: imp(3, 1, 1, 4, 2), risk: 0.14, exposureDelta: -1.8, tags: ['experts', 'privilege'], oddsText: 'High certainty', text: 'Raises confidence that later decisions are defensible and technically grounded.' },
      { id: 'pl_media', title: 'Measured Media Statement', legal: 'No-admission communications protocol', time: 1, impacts: imp(1, 3, 4, 1, 5), risk: 0.18, exposureDelta: 0.5, tags: ['media'], oddsText: 'Controlled risk', text: 'Shows a human pulse without conceding defect or causation.' },
      { id: 'pl_tender', title: 'Tender to Insurers + Suppliers', legal: 'Insurance notice / supply-chain indemnity', time: 1, impacts: imp(2, 0, -1, 2, 0), risk: 0.12, exposureDelta: -2.7, tags: ['insurance', 'indemnity'], oddsText: 'High certainty', text: 'Does not stop headlines, but moves dollars off your balance sheet later.' },
      { id: 'pl_ship_stop', title: 'Pause Shipments Pending QA Signoff', legal: 'Commercial reasonableness / recall containment', time: 1, impacts: imp(-2, -4, 2, 3, 6), risk: 0.22, exposureDelta: -2.0, tags: ['operations'], oddsText: 'Moderate risk', text: 'Customers appreciate caution; sales and plant teams do not.' },
      { id: 'pl_site_audit', title: 'Audit Field Installations', legal: 'Causation development / defense preparation', time: 2, impacts: imp(2, 0, -1, 4, 3), risk: 0.24, exposureDelta: -1.9, tags: ['field'], oddsText: 'Moderate risk', text: 'Can separate product defect from bad installation, if the facts cooperate.' },
    ],
    scheduledEvents: [
      { day: 1, slot: 3, text: 'Two more videos emerge, though one may show improper installation.', effects: imp(-1, 0, 4, 0, -3), exposureDelta: 0.8 },
      { day: 2, slot: 2, text: 'Retailer asks for written assurance before accepting new inventory.', effects: imp(-2, -1, 0, 0, -5), exposureDelta: 1.5 },
      { day: 4, slot: 1, text: 'Plaintiffs firm files a putative class complaint in federal court.', effects: imp(-4, 0, 3, -1, -2), exposureDelta: 2.6 },
      { day: 5, slot: 2, text: 'Engineering isolates a narrower failure mode than originally feared.', effects: imp(3, 1, -2, 2, 3), exposureDelta: -1.6 },
      { day: 6, slot: 2, text: 'Trade publication asks whether company emails show prior knowledge.', effects: imp(-3, -1, 5, -2, -2), exposureDelta: 1.4 },
    ],
  },
  labor: {
    id: 'labor',
    title: 'The Walkout',
    subtitle: 'Labor Action',
    summary: 'A safety dispute at a critical facility escalates toward a walkout with press cameras already circling the gate.',
    openingTicker: [
      '05:55 — Overnight injury report inflames an already tense safety dispute.',
      '06:12 — Worker committee threatens coordinated walkout by lunch.',
      '06:40 — Operations asks whether replacement crews can be staged.'
    ],
    initialExposure: 15.3,
    insurance: '$3M EPL / labor counsel retainer',
    startingStakeholders: { board: 57, employees: 46, media: 48, regulators: 54, customers: 63 },
    decisions: [
      { id: 'lb_listen', title: 'Direct Safety Listening Session', legal: 'Protected concerted activity / management communications', time: 1, impacts: imp(2, 8, 1, 2, 0), risk: 0.17, exposureDelta: -0.7, tags: ['empathy'], oddsText: 'Controlled risk', text: 'Builds trust quickly if leadership listens more than it lectures.' },
      { id: 'lb_counsel', title: 'Route Negotiations Through Labor Counsel', legal: 'NLRA strategy / ULP avoidance', time: 1, impacts: imp(4, -3, -1, 5, 1), risk: 0.14, exposureDelta: -1.3, tags: ['counsel'], oddsText: 'High certainty', text: 'Legally disciplined, but colder in tone.' },
      { id: 'lb_osha', title: 'Invite OSHA Cooperation', legal: 'OSHA corrective-action posture', time: 1, impacts: imp(1, 4, 2, 7, -1), risk: 0.2, exposureDelta: -1.8, tags: ['osha'], oddsText: 'Controlled risk', text: 'Signals seriousness and may reduce sanction intensity later.' },
      { id: 'lb_shutdown', title: 'Temporary Safety Shutdown', legal: 'Duty to provide safe workplace / WARN sensitivity', time: 2, impacts: imp(-2, 6, 3, 5, -5), risk: 0.25, exposureDelta: -1.4, tags: ['shutdown'], oddsText: 'Moderate risk', text: 'Expensive in the short run, but credible if safety facts are ugly.' },
      { id: 'lb_replace', title: 'Prepare Replacement Workers', legal: 'Economic strike response / NLRA risk', time: 2, impacts: imp(3, -9, -4, -3, 2), risk: 0.56, exposureDelta: -0.3, tags: ['hardball'], oddsText: 'Volatile', text: 'May preserve output. May also detonate the story and labor relations.' },
      { id: 'lb_statement', title: 'Public Statement: Safety First', legal: 'No-retaliation / public communications discipline', time: 1, impacts: imp(1, 2, 5, 2, 3), risk: 0.12, exposureDelta: 0.3, tags: ['statement'], oddsText: 'High certainty', text: 'Basic oxygen for the situation; does little unless backed by action.' },
      { id: 'lb_committee', title: 'Joint Safety Committee with Worker Reps', legal: 'NLRA-compliant consultative framework', time: 1, impacts: imp(0, 7, 1, 3, 1), risk: 0.18, exposureDelta: -1.0, tags: ['committee'], oddsText: 'Controlled risk', text: 'Can stabilize morale and produce visible milestones fast.' },
      { id: 'lb_warn', title: 'WARN Act Contingency Planning', legal: 'WARN analysis / shutdown contingency', time: 1, impacts: imp(5, -4, -1, 4, 0), risk: 0.12, exposureDelta: -0.9, tags: ['warn'], oddsText: 'High certainty', text: 'No one likes it, but the board and regulators prefer preparation to improvisation.' },
    ],
    scheduledEvents: [
      { day: 1, slot: 2, text: 'Local reporter arrives at the gate and starts interviewing family members.', effects: imp(-1, 0, 4, 0, -1), exposureDelta: 0.7 },
      { day: 2, slot: 1, text: 'Committee posts photos of allegedly unsafe equipment on Facebook.', effects: imp(-2, -3, 5, -1, -2), exposureDelta: 1.1 },
      { day: 3, slot: 3, text: 'A partial walkout begins in maintenance if no visible action is taken.', effects: imp(-2, -6, 2, -1, -3), exposureDelta: 1.7, requiresNot: ['lb_listen', 'lb_committee', 'lb_shutdown'] },
      { day: 5, slot: 1, text: 'OSHA indicates voluntary cooperation may narrow inspection scope.', effects: imp(2, 1, -1, 4, 0), exposureDelta: -1.0, requiresAny: ['lb_osha'] },
      { day: 6, slot: 2, text: 'Largest customer requests assurance of continuity and safety remediation.', effects: imp(-1, 0, 0, 0, -5), exposureDelta: 1.2 },
    ],
  },
};
