import { BENCH_MODULES, JACK_COLOR, WIRE_COLORS, describeSocket } from './modules.js';
import { CIRCUITS } from './circuits.js';
import { checkHazards, getNextGuidedStep, validateCircuit } from './validator.js';
import { getHighlightRects } from './highlights.js';

// Bump APP_BUILD_VERSION whenever any schematic or panel layout changes so stale cached progress resets automatically.
const APP_BUILD_VERSION = '2026-12-31.1';
const STORAGE_KEY = 'stand_masini_electrice_verified_v2';

const MACHINE_OPTIONS = [
  { id: 'ms', label: 'Mașina sincronă', tag: 'MS / GS' },
  { id: 'mi', label: 'Mașina asincronă', tag: 'MI' },
  { id: 'mcc', label: 'Mașina de curent continuu', tag: 'MCC' }
];

const state = {
  filter: 'single',
  activeId: CIRCUITS[0].id,
  mode: 'practice', // 'practice' | 'guided' | 'solution'
  wireColor: 'red',
  selectedSocket: null,
  selectedMachines: [], // Chosen machine(s) in Examen mode: subset of ['ms', 'mi', 'mcc']
  examRefCollapsed: false,
  showStepHighlight: true,
  hintState: null, // { title, desc, from, to, highlight }
  hintsUsed: 0,
  wires: [], // { id, from, to, color }
  nextWireUid: 1,
  powered: { '400vca': false, '220vcc': false, '110vcc': false },
  avarieTripped: false,
  lastValidation: null,
  verifiedIds: loadVerified(),
  dimWires: false
};

const els = {
  appShell: document.querySelector('.app-shell'),
  sidebar: document.getElementById('sidebar'),
  btnToggleSidebar: document.getElementById('btn-toggle-sidebar'),
  circuitList: document.getElementById('circuit-list'),
  progressSummary: document.getElementById('progress-summary'),
  subtitle: document.getElementById('active-circuit-subtitle'),
  colorSwatches: document.getElementById('color-swatches'),
  btnUndo: document.getElementById('btn-undo'),
  btnClear: document.getElementById('btn-clear'),
  btnHint: document.getElementById('btn-hint'),
  btnVerify: document.getElementById('btn-verify'),
  toggleXray: document.getElementById('toggle-xray'),
  examSetupGrid: document.getElementById('exam-setup-grid'),
  examRefTitle: document.getElementById('exam-ref-title'),
  examRefSub: document.getElementById('exam-ref-sub'),
  examRefBody: document.getElementById('exam-ref-body'),
  examRefImg: document.getElementById('exam-ref-img'),
  refHighlightSvg: document.getElementById('ref-highlight-svg'),
  modalHighlightSvg: document.getElementById('modal-highlight-svg'),
  btnToggleHighlight: document.getElementById('btn-toggle-highlight'),
  btnExamZoom: document.getElementById('btn-exam-zoom'),
  btnExamImgZoom: document.getElementById('btn-exam-img-zoom'),
  btnExamToggleImg: document.getElementById('btn-exam-toggle-img'),
  examMachineCard: document.getElementById('exam-machine-card'),
  examMachineTitle: document.getElementById('exam-machine-title'),
  examMachineSub: document.getElementById('exam-machine-sub'),
  machinePicker: document.getElementById('machine-picker'),
  machinePickedStatus: document.getElementById('machine-picked-status'),
  hintBanner: document.getElementById('hint-banner'),
  hintTitle: document.getElementById('hint-title'),
  hintDesc: document.getElementById('hint-desc'),
  btnHintHighlight: document.getElementById('btn-hint-highlight'),
  btnHintDismiss: document.getElementById('btn-hint-dismiss'),
  guidedBanner: document.getElementById('guided-banner'),
  guidedStepTitle: document.getElementById('guided-step-title'),
  guidedStepDesc: document.getElementById('guided-step-desc'),
  btnAutoStep: document.getElementById('btn-auto-step'),
  statusBanner: document.getElementById('status-banner'),
  selectionHint: document.getElementById('selection-hint'),
  standStage: document.getElementById('stand-stage'),
  standRail: document.getElementById('stand-rail'),
  benchShelf: document.getElementById('bench-shelf'),
  wireLayer: document.getElementById('wire-layer'),
  infoTitle: document.getElementById('info-title'),
  infoModeTag: document.getElementById('info-mode-tag'),
  infoDesc: document.getElementById('info-desc'),
  infoNotes: document.getElementById('info-notes'),
  simReadings: document.getElementById('sim-readings'),
  simReadingsGrid: document.getElementById('sim-readings-grid'),
  wireCount: document.getElementById('wire-count'),
  wireEmpty: document.getElementById('wire-empty'),
  wireList: document.getElementById('wire-list'),
  btnOpenRef: document.getElementById('btn-open-ref'),
  refModal: document.getElementById('ref-modal'),
  refModalTitle: document.getElementById('ref-modal-title'),
  refModalSub: document.getElementById('ref-modal-sub'),
  refModalImg: document.getElementById('ref-modal-img'),
  btnCloseRef: document.getElementById('btn-close-ref')
};

function loadVerified() {
  try {
    // Clear legacy unversioned cache key if present
    localStorage.removeItem('stand_masini_electrice_verified_v1');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== APP_BUILD_VERSION || !Array.isArray(parsed.ids)) {
      localStorage.removeItem(STORAGE_KEY);
      return new Set();
    }
    return new Set(parsed.ids);
  } catch {
    return new Set();
  }
}

function saveVerified() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: APP_BUILD_VERSION, ids: [...state.verifiedIds] })
    );
  } catch {
    // Ignore storage errors in private browsing
  }
}

function getActiveCircuit() {
  return CIRCUITS.find(c => c.id === state.activeId) || CIRCUITS[0];
}

function colorHex(colorId) {
  return WIRE_COLORS.find(c => c.id === colorId)?.hex || '#1E242B';
}

function activeWires() {
  if (state.mode === 'solution') {
    const c = getActiveCircuit();
    return c.steps.map((s, idx) => ({
      id: `sol_${idx}`,
      from: s.from,
      to: s.to,
      color: s.color,
      readonly: true
    }));
  }
  return state.wires;
}

// ---------- UI helpers ----------
function renderColorSwatches() {
  els.colorSwatches.innerHTML = '';
  WIRE_COLORS.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn' + (state.wireColor === c.id ? ' is-active' : '');
    btn.setAttribute('aria-pressed', String(state.wireColor === c.id));
    btn.title = `${c.label} (tasta ${idx + 1})`;
    btn.innerHTML = `<span class="swatch-dot" style="background:${c.hex}" aria-hidden="true"></span><span>${c.label}</span><span class="swatch-key" aria-hidden="true">${idx + 1}</span>`;
    btn.addEventListener('click', () => {
      state.wireColor = c.id;
      renderColorSwatches();
    });
    els.colorSwatches.appendChild(btn);
  });
}

function renderSidebar() {
  const list = CIRCUITS.filter(c => {
    if (state.filter === 'single') return c.isSingleMachine;
    if (state.filter === 'full') return !c.isSingleMachine;
    return true;
  });

  const groups = [
    { key: 'MS', label: 'Mașina sincronă (MS)' },
    { key: 'MI', label: 'Mașina de inducție (MI)' },
    { key: 'MCC', label: 'Mașina de curent continuu (MCC)' },
    { key: 'FULL', label: 'Scheme complete (2 mașini)' }
  ];

  els.circuitList.innerHTML = '';
  for (const g of groups) {
    const items = list.filter(c => c.category === g.key);
    if (!items.length) continue;

    const label = document.createElement('div');
    label.className = 'sidebar-group-label';
    label.textContent = g.label;
    els.circuitList.appendChild(label);

    for (const c of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'circuit-item' + (c.id === state.activeId ? ' is-active' : '');
      const verified = state.verifiedIds.has(c.id);
      btn.innerHTML = `
        <div class="circuit-item-top">
          <span class="circuit-code">${c.code}</span>
          ${verified ? '<span class="circuit-verified">Verificat</span>' : ''}
        </div>
        <span class="circuit-name">${c.title}</span>
        <span class="circuit-meta">${c.modeLabel} · ${c.steps.length} fire</span>
      `;
      btn.addEventListener('click', () => selectCircuit(c.id));
      els.circuitList.appendChild(btn);
    }
  }

  els.progressSummary.textContent = `${state.verifiedIds.size} din ${CIRCUITS.length} verificate (v${APP_BUILD_VERSION})`;
}

function createSocketEl({ id, label, color }) {
  const wrap = document.createElement('div');
  wrap.className = 'socket-wrap';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'socket-btn';
  btn.dataset.socketId = id;
  btn.style.setProperty('--socket-color', JACK_COLOR[color] || JACK_COLOR.grey);
  btn.setAttribute('aria-label', describeSocket(id));
  btn.title = describeSocket(id);
  btn.addEventListener('click', () => handleSocketClick(id));

  const count = document.createElement('span');
  count.className = 'socket-count';
  count.hidden = true;
  count.setAttribute('aria-hidden', 'true');

  const lbl = document.createElement('span');
  lbl.className = 'socket-lbl';
  lbl.textContent = label;

  wrap.append(btn, count, lbl);
  return wrap;
}

function renderAlimentarePanel() {
  const panel = document.createElement('section');
  panel.className = 'stand-panel panel-alimentare';
  panel.setAttribute('aria-label', 'Panoul Alimentare');

  panel.innerHTML = `<div class="panel-silk-title">Alimentare</div>`;
  const grid = document.createElement('div');
  grid.className = 'alim-grid';

  const supplies = [
    {
      key: '400vca',
      title: '400 Vca',
      sockets: [
        { id: 'ac_r', label: 'R', color: 'black' },
        { id: 'ac_s', label: 'S', color: 'red' },
        { id: 'ac_t', label: 'T', color: 'green' },
        { id: 'ac_n', label: 'N', color: 'blue' }
      ]
    },
    {
      key: '220vcc',
      title: '220 Vcc',
      sockets: [
        { id: 'dc220_p', label: '+', color: 'red' },
        { id: 'dc220_n', label: '−', color: 'blue' }
      ]
    },
    {
      key: '110vcc',
      title: '110 Vcc',
      sockets: [
        { id: 'dc110_p', label: '+', color: 'red' },
        { id: 'dc110_n', label: '−', color: 'blue' }
      ]
    }
  ];

  for (const sup of supplies) {
    const box = document.createElement('div');
    box.className = 'alim-box';

    const title = document.createElement('div');
    title.className = 'alim-box-title';
    title.textContent = sup.title;

    const btnRow = document.createElement('div');
    btnRow.className = 'supply-btns';

    const isOn = Boolean(state.powered[sup.key]);
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'lamp-btn is-start' + (isOn ? ' is-on' : '');
    startBtn.textContent = 'ON';
    startBtn.setAttribute('aria-label', `Pornește alimentarea ${sup.title}`);
    startBtn.setAttribute('aria-pressed', String(isOn));
    startBtn.addEventListener('click', () => handleSupplyToggle(sup.key, true));

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'lamp-btn is-stop';
    stopBtn.textContent = 'OFF';
    stopBtn.setAttribute('aria-label', `Oprește alimentarea ${sup.title}`);
    stopBtn.addEventListener('click', () => handleSupplyToggle(sup.key, false));

    btnRow.append(startBtn, stopBtn);

    const status = document.createElement('span');
    status.className = 'supply-state' + (isOn ? ' is-on' : '');
    status.textContent = isOn ? 'Activ' : 'Oprit';

    const sockRow = document.createElement('div');
    sockRow.className = 'socket-row';
    for (const s of sup.sockets) sockRow.appendChild(createSocketEl(s));

    box.append(title, btnRow, status, sockRow);
    grid.appendChild(box);
  }

  // AVARIE mushroom button
  const avBox = document.createElement('div');
  avBox.className = 'alim-box';

  const avTitle = document.createElement('div');
  avTitle.className = 'alim-box-title';
  avTitle.textContent = 'Avarie';

  const avBtn = document.createElement('button');
  avBtn.type = 'button';
  avBtn.className = 'avarie-btn';
  avBtn.textContent = 'STOP';
  avBtn.setAttribute('aria-label', 'Oprire de avarie');
  avBtn.addEventListener('click', triggerAvarie);

  const avState = document.createElement('span');
  avState.className = 'avarie-status' + (state.avarieTripped ? ' is-tripped' : '');
  avState.textContent = state.avarieTripped ? 'Declanșat' : 'Pregătit';

  avBox.append(avTitle, avBtn, avState);
  grid.appendChild(avBox);

  panel.appendChild(grid);
  return panel;
}

function renderStatorDiagram(prefix) {
  const diagram = document.createElement('div');
  diagram.className = 'stator-diagram';

  const leftCol = document.createElement('div');
  leftCol.className = 'stator-col';
  leftCol.append(
    createSocketEl({ id: `${prefix}_u1`, label: 'U1', color: 'black' }),
    createSocketEl({ id: `${prefix}_v1`, label: 'V1', color: 'red' }),
    createSocketEl({ id: `${prefix}_w1`, label: 'W1', color: 'yellow' })
  );

  // Diagonal silkscreen coil connections matching the real Modmeca stand photo
  const svgWrap = document.createElement('div');
  svgWrap.innerHTML = `
    <svg class="stator-lines" viewBox="0 0 110 126" preserveAspectRatio="none" aria-hidden="true">
      <line x1="2" y1="20" x2="108" y2="63" stroke="#52606D" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="2" y1="63" x2="108" y2="106" stroke="#52606D" stroke-width="2"/>
      <line x1="2" y1="106" x2="108" y2="20" stroke="#52606D" stroke-width="2" stroke-dasharray="2 2"/>
    </svg>
  `;

  const rightCol = document.createElement('div');
  rightCol.className = 'stator-col';
  rightCol.append(
    createSocketEl({ id: `${prefix}_w2`, label: 'W2', color: 'black' }),
    createSocketEl({ id: `${prefix}_u2`, label: 'U2', color: 'red' }),
    createSocketEl({ id: `${prefix}_v2`, label: 'V2', color: 'yellow' })
  );

  diagram.append(leftCol, svgWrap, rightCol);
  // Keep `U1-U2` etc. visually legible with subtle phase legend in panel
  return diagram;
}

function renderMSPanel() {
  const panel = document.createElement('section');
  panel.className = 'stand-panel panel-machine';
  panel.setAttribute('aria-label', 'Panoul Mașina Sincronă');

  panel.innerHTML = `
    <div class="panel-silk-title">Mașina sincronă</div>
    <div class="nameplate-mini">
      <span>IP 23 · 1500 rot/min · 50 Hz · 19 kg</span>
      <span>Motor Y: 1 kW · 400 V · 1.75 A</span>
      <span>Gen Y: 1.2 kVA · Exc: 115 V / 1.15 A · 140 V / 1.40 A</span>
    </div>
  `;

  const body = document.createElement('div');
  body.className = 'machine-body';

  const exc = document.createElement('div');
  exc.className = 'excitation-block';
  exc.innerHTML = `<div class="silk-sub">Înfășurare excitație</div>`;

  const excRow = document.createElement('div');
  excRow.className = 'coil-row';
  const coil = document.createElement('div');
  coil.className = 'coil-symbol';
  excRow.append(
    createSocketEl({ id: 'ms_ex_p', label: '+', color: 'blue' }),
    coil,
    createSocketEl({ id: 'ms_ex_n', label: '−', color: 'blue' })
  );
  exc.appendChild(excRow);

  const statorLabel = document.createElement('div');
  statorLabel.className = 'silk-sub';
  statorLabel.textContent = 'Înfășurări stator (U1-U2, V1-V2, W1-W2)';

  body.append(exc, statorLabel, renderStatorDiagram('ms'));
  panel.appendChild(body);
  return panel;
}

function renderMIPanel() {
  const panel = document.createElement('section');
  panel.className = 'stand-panel panel-machine';
  panel.setAttribute('aria-label', 'Panoul Mașina Asincronă');

  panel.innerHTML = `
    <div class="panel-silk-title">Mașina asincronă</div>
    <div class="nameplate-mini">
      <span>3~ / 50 Hz</span>
      <span>Y: 400 V</span>
      <span>1500 rot/min</span>
    </div>
  `;

  const body = document.createElement('div');
  body.className = 'machine-body';
  const statorLabel = document.createElement('div');
  statorLabel.className = 'silk-sub';
  statorLabel.textContent = 'Înfășurări stator (U1-U2, V1-V2, W1-W2)';
  body.append(statorLabel, renderStatorDiagram('mi'));
  panel.appendChild(body);
  return panel;
}

function renderMCCPanel() {
  const panel = document.createElement('section');
  panel.className = 'stand-panel panel-machine';
  panel.setAttribute('aria-label', 'Panoul Mașina de Curent Continuu');

  panel.innerHTML = `
    <div class="panel-silk-title">Mașina de curent continuu</div>
    <div class="nameplate-mini">
      <span>IP 23 · 17 kg · Mn: 9 Nm</span>
      <span>Motor: 1200 rpm · 1.12 kW · 220 V · 6.15 A</span>
      <span>Gen: 1500 rpm · 1.25 kW · 220 V · 5.7 A</span>
    </div>
  `;

  const windings = [
    { label: 'Indus', a: { id: 'mcc_a1', label: '+', color: 'red' }, b: { id: 'mcc_a2', label: '−', color: 'blue' } },
    { label: 'Excitație paralel', a: { id: 'mcc_f1', label: '+', color: 'red' }, b: { id: 'mcc_f2', label: '−', color: 'blue' } },
    { label: 'Excitație serie 1', a: { id: 'mcc_s1_1', label: '+', color: 'red' }, b: { id: 'mcc_s1_2', label: '−', color: 'blue' } },
    { label: 'Excitație serie 2', a: { id: 'mcc_s2_1', label: '+', color: 'red' }, b: { id: 'mcc_s2_2', label: '−', color: 'blue' } }
  ];

  const wrap = document.createElement('div');
  wrap.className = 'mcc-windings';

  for (const w of windings) {
    const row = document.createElement('div');
    row.className = 'mcc-row';

    const lbl = document.createElement('div');
    lbl.className = 'silk-sub';
    lbl.textContent = w.label;

    const coilRow = document.createElement('div');
    coilRow.className = 'coil-row';
    const coil = document.createElement('div');
    coil.className = 'coil-symbol';
    coilRow.append(createSocketEl(w.a), coil, createSocketEl(w.b));

    row.append(lbl, coilRow);
    wrap.appendChild(row);
  }

  panel.appendChild(wrap);
  return panel;
}

function renderModmecaPanel() {
  const circuit = getActiveCircuit();
  const isLive = isCircuitPoweredValidly(circuit);

  const panel = document.createElement('section');
  panel.className = 'stand-panel panel-modmeca';
  panel.setAttribute('aria-label', 'Modul Modmeca');

  panel.innerHTML = `<div class="panel-silk-title">Modmeca</div>`;

  const screen = document.createElement('div');
  screen.className = 'modmeca-screen';
  screen.innerHTML = `
    <div class="modmeca-row">
      <span>n</span>
      <strong>${isLive ? circuit.simReadings.rpm : '----'}</strong>
      <span>rpm</span>
    </div>
    <div class="modmeca-row">
      <span>M</span>
      <strong>${isLive ? circuit.simReadings.torque : '---'}</strong>
      <span>Nm</span>
    </div>
  `;

  const note = document.createElement('p');
  note.className = 'modmeca-note';
  note.textContent = isLive ? 'Valori simulate' : 'Oprit';

  const sockRow = document.createElement('div');
  sockRow.className = 'socket-row';
  sockRow.append(
    createSocketEl({ id: 'mod_n', label: 'n', color: 'green' }),
    createSocketEl({ id: 'mod_m', label: 'M', color: 'blue' })
  );

  panel.append(screen, note, sockRow);
  return panel;
}

function requiredMachines(circuit) {
  return circuit.machinePanels.filter(m => m !== 'modmeca');
}

function machineLabel(id) {
  const opt = MACHINE_OPTIONS.find(m => m.id === id);
  return opt ? `${opt.label} (${opt.tag})` : id.toUpperCase();
}

function socketBelongsToMachine(socketId) {
  if (socketId.startsWith('ms_')) return 'ms';
  if (socketId.startsWith('mi_')) return 'mi';
  if (socketId.startsWith('mcc_')) return 'mcc';
  return null;
}

function checkMachineSelection(circuit) {
  if (state.mode !== 'practice') return { ok: true };
  const req = requiredMachines(circuit);
  const picked = state.selectedMachines;

  if (picked.length === 0) {
    return {
      ok: false,
      kind: 'missing',
      title: 'Nu ai identificat încă mașina de pe stand.',
      details: [`Schema cere ${req.length === 1 ? '1 mașină' : '2 mașini'}. Alege mașina din panoul „Identifică mașina corectă” de deasupra standului.`]
    };
  }

  const reqSorted = [...req].sort().join(',');
  const pickedSorted = [...picked].sort().join(',');
  if (reqSorted !== pickedSorted) {
    const pickedNames = picked.map(machineLabel).join(' + ');
    const reqNames = req.map(machineLabel).join(' + ');
    return {
      ok: false,
      kind: 'wrong',
      title: 'EXAMEN PICAT: Mașină greșită!',
      details: [
        `Ai selectat: ${pickedNames}.`,
        `Schema cere: ${reqNames}.`,
        'La testul de laborator, alegerea mașinii greșite duce la picare directă.'
      ]
    };
  }
  return { ok: true };
}

function selectExamMachine(machineId) {
  const circuit = getActiveCircuit();
  const reqCount = requiredMachines(circuit).length;
  let next;

  if (reqCount === 1) {
    next = state.selectedMachines[0] === machineId ? [] : [machineId];
  } else {
    if (state.selectedMachines.includes(machineId)) {
      next = state.selectedMachines.filter(id => id !== machineId);
    } else if (state.selectedMachines.length < reqCount) {
      next = [...state.selectedMachines, machineId];
    } else {
      next = [...state.selectedMachines.slice(1), machineId];
    }
  }

  const removed = state.selectedMachines.filter(id => !next.includes(id));
  if (removed.length > 0) {
    // Drop wires attached to a machine panel that was just removed from the stand
    state.wires = state.wires.filter(w => {
      const m1 = socketBelongsToMachine(w.from);
      const m2 = socketBelongsToMachine(w.to);
      return !(removed.includes(m1) || removed.includes(m2));
    });
    if (state.selectedSocket && removed.includes(socketBelongsToMachine(state.selectedSocket))) {
      state.selectedSocket = null;
    }
  }

  state.selectedMachines = next;
  state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
  state.avarieTripped = false;
  state.hintState = null;
  hideStatus();
  renderExamSetup();
  renderStandPanels();
  renderBenchShelf();
  refreshStandState();
}

function renderHighlightOverlay(svgEl) {
  if (!svgEl) return;
  svgEl.innerHTML = '';
  if (state.mode !== 'guided' || !state.showStepHighlight) return;

  const circuit = getActiveCircuit();
  const next = getNextGuidedStep(circuit, state.wires);
  if (!next) return;

  const rects = getHighlightRects(circuit, next.step);
  if (!rects.length) return;

  const ns = 'http://www.w3.org/2000/svg';
  for (const [x, y, w, h] of rects) {
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', String(x));
    r.setAttribute('y', String(y));
    r.setAttribute('width', String(w));
    r.setAttribute('height', String(h));
    r.setAttribute('rx', '1.4');
    r.setAttribute('ry', '1.4');
    r.classList.add('ref-highlight-rect-px');
    svgEl.appendChild(r);
  }
}

function renderExamSetup() {
  const isExam = state.mode === 'practice';
  const isGuided = state.mode === 'guided';
  const show = isExam || isGuided;

  els.examSetupGrid.hidden = !show;
  els.examSetupGrid.classList.toggle('is-guided-only', isGuided);
  els.examMachineCard.hidden = !isExam;
  els.btnHint.hidden = !isExam;
  els.btnToggleHighlight.hidden = !isGuided;
  if (!show) return;

  const circuit = getActiveCircuit();
  els.examRefTitle.textContent = isGuided ? 'Schema de montaj (zona pasului curent evidențiată)' : 'Schema de montaj';
  els.examRefSub.textContent = `${circuit.code} · ${circuit.refLabel}`;
  els.examRefImg.src = circuit.refImage;
  els.examRefImg.alt = `Schema de montaj ${circuit.title}`;
  els.examRefBody.hidden = state.examRefCollapsed;
  els.btnExamToggleImg.textContent = state.examRefCollapsed ? 'Afișează' : 'Ascunde';
  els.btnExamToggleImg.setAttribute('aria-expanded', String(!state.examRefCollapsed));
  els.btnToggleHighlight.textContent = state.showStepHighlight ? 'Highlight: Pornit' : 'Highlight: Oprit';
  els.btnToggleHighlight.setAttribute('aria-pressed', String(state.showStepHighlight));

  renderHighlightOverlay(els.refHighlightSvg);
  if (!els.refModal.hidden) {
    renderHighlightOverlay(els.modalHighlightSvg);
  }

  if (!isExam) return;

  const reqCount = requiredMachines(circuit).length;
  els.examMachineTitle.textContent = reqCount === 1
    ? 'Identifică mașina corectă (1 mașină)'
    : `Identifică mașinile corecte (${reqCount} mașini)`;

  els.machinePicker.innerHTML = '';
  for (const opt of MACHINE_OPTIONS) {
    const selected = state.selectedMachines.includes(opt.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'machine-pick-btn' + (selected ? ' is-selected' : '');
    btn.setAttribute('aria-pressed', String(selected));
    btn.innerHTML = `<span>${opt.label}</span><span class="machine-pick-tag">${selected ? 'Selectată' : opt.tag}</span>`;
    btn.addEventListener('click', () => selectExamMachine(opt.id));
    els.machinePicker.appendChild(btn);
  }

  if (state.selectedMachines.length === 0) {
    els.machinePickedStatus.textContent = `Alege ${reqCount === 1 ? 'mașina' : 'cele 2 mașini'} din listă pentru a afișa bornele pe stand.`;
  } else {
    els.machinePickedStatus.textContent = `Pe stand acum: ${state.selectedMachines.map(machineLabel).join(' + ')}.`;
  }
}

function renderStandPanels() {
  const circuit = getActiveCircuit();
  els.standRail.innerHTML = '';

  const shownMachines = state.mode === 'practice'
    ? state.selectedMachines
    : requiredMachines(circuit);

  const leftMachines = shownMachines.filter(m => m === 'ms' || m === 'mi');
  const rightMachines = shownMachines.filter(m => m === 'mcc');

  if (state.mode === 'practice' && shownMachines.length === 0) {
    const placeholder = document.createElement('section');
    placeholder.className = 'stand-panel panel-machine-empty';
    placeholder.setAttribute('aria-label', 'Mașină neselectată');
    placeholder.innerHTML = `
      <div class="panel-silk-title">Mașină neselectată</div>
      <p>Identifică mai întâi mașina corectă din caseta „Identifică mașina corectă” de deasupra.</p>
    `;
    els.standRail.appendChild(placeholder);
  }

  // Left side: MS or MI (matching the photo layout where MS/MI sits left of Alimentare)
  for (const m of leftMachines) {
    if (m === 'ms') els.standRail.appendChild(renderMSPanel());
    if (m === 'mi') els.standRail.appendChild(renderMIPanel());
  }

  // Center: Alimentare (always present!)
  els.standRail.appendChild(renderAlimentarePanel());

  // Right: MCC (when active in the exercise or picked in Examen mode)
  for (const m of rightMachines) {
    if (m === 'mcc') els.standRail.appendChild(renderMCCPanel());
  }

  // Far right: Modmeca (when used in the circuit)
  if (circuit.machinePanels.includes('modmeca')) {
    els.standRail.appendChild(renderModmecaPanel());
  }
}

function renderBenchShelf() {
  const circuit = getActiveCircuit();
  els.benchShelf.innerHTML = '';

  for (const modId of circuit.benchModules) {
    const mod = BENCH_MODULES[modId];
    if (!mod) continue;

    const card = document.createElement('section');
    card.className = `bench-mod kind-${mod.kind}`;
    card.setAttribute('aria-label', `${mod.title} ${mod.badge}`);

    card.innerHTML = `
      <div class="mod-header">
        <span class="mod-title">${mod.title}</span>
        <span class="mod-badge">${mod.badge}</span>
      </div>
      <p class="mod-sub">${mod.subtitle}</p>
    `;

    if (mod.groups) {
      for (const g of mod.groups) {
        const gDiv = document.createElement('div');
        gDiv.className = 'mod-group';
        const glbl = document.createElement('div');
        glbl.className = 'mod-group-label';
        glbl.textContent = g.label;
        const sRow = document.createElement('div');
        sRow.className = 'socket-row';
        for (const s of g.sockets) sRow.appendChild(createSocketEl(s));
        gDiv.append(glbl, sRow);
        card.appendChild(gDiv);
      }
    } else if (mod.sockets) {
      const sRow = document.createElement('div');
      sRow.className = 'socket-row';
      for (const s of mod.sockets) sRow.appendChild(createSocketEl(s));
      card.appendChild(sRow);
    }

    els.benchShelf.appendChild(card);
  }
}

// ---------- Wires SVG rendering ----------
function drawWires() {
  const wires = activeWires();
  const stageRect = els.standStage.getBoundingClientRect();

  els.wireLayer.classList.toggle('is-dimmed', state.dimWires);
  els.wireLayer.setAttribute('viewBox', `0 0 ${Math.max(1, stageRect.width)} ${Math.max(1, stageRect.height)}`);
  els.wireLayer.innerHTML = '';

  const counts = new Map();
  for (const w of wires) {
    counts.set(w.from, (counts.get(w.from) || 0) + 1);
    counts.set(w.to, (counts.get(w.to) || 0) + 1);
  }

  // Update socket selection, target hints, and stacked-lead counts
  const guided = state.mode === 'guided' ? getNextGuidedStep(getActiveCircuit(), state.wires) : null;
  const hintTarget = (state.mode === 'practice' && state.hintState && state.hintState.highlight && state.hintState.from)
    ? state.hintState
    : null;
  document.querySelectorAll('.socket-btn').forEach(btn => {
    const id = btn.dataset.socketId;
    btn.classList.toggle('is-selected', state.selectedSocket === id);
    const isTarget = Boolean(
      (guided && (guided.step.from === id || guided.step.to === id)) ||
      (hintTarget && (hintTarget.from === id || hintTarget.to === id))
    );
    btn.classList.toggle('is-target', isTarget);

    const cntEl = btn.parentElement?.querySelector('.socket-count');
    if (cntEl) {
      const c = counts.get(id) || 0;
      cntEl.hidden = c < 2;
      cntEl.textContent = String(c);
    }
  });

  const ns = 'http://www.w3.org/2000/svg';
  // Track how many plugs are already stacked into each socket so stacked banana plugs step cleanly outward
  const stackSeen = new Map();

  const nextStackSlot = (socketId) => {
    const s = stackSeen.get(socketId) || 0;
    stackSeen.set(socketId, s + 1);
    return s;
  };

  // Trims the clickable hit-zone away from both socket circles so clicking INSIDE a socket never removes a wire
  const buildTrimmedHitPath = (cablePathEl) => {
    const totalLen = cablePathEl.getTotalLength();
    if (totalLen < 24) return '';
    const margin = Math.min(24, totalLen * 0.28);
    const startLen = margin;
    const endLen = totalLen - margin;
    if (endLen <= startLen) return '';
    const samples = Math.max(8, Math.min(28, Math.floor((endLen - startLen) / 14)));
    let out = '';
    for (let i = 0; i <= samples; i++) {
      const t = startLen + ((endLen - startLen) * i) / samples;
      const pt = cablePathEl.getPointAtLength(t);
      out += `${i === 0 ? 'M' : ' L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }
    return out;
  };

  wires.forEach((w, idx) => {
    const fromBtn = els.standStage.querySelector(`.socket-btn[data-socket-id="${w.from}"]`);
    const toBtn = els.standStage.querySelector(`.socket-btn[data-socket-id="${w.to}"]`);
    if (!fromBtn || !toBtn) return;

    const r1 = fromBtn.getBoundingClientRect();
    const r2 = toBtn.getBoundingClientRect();

    const s1 = nextStackSlot(w.from);
    const s2 = nextStackSlot(w.to);

    // Subtle stepped offset mimics real 4mm stackable banana plugs plugged into each other
    const ox1 = s1 === 0 ? 0 : (s1 * 5.2);
    const oy1 = s1 === 0 ? 0 : (-s1 * 5.8);
    const ox2 = s2 === 0 ? 0 : (s2 * 5.2);
    const oy2 = s2 === 0 ? 0 : (-s2 * 5.8);

    const x1 = r1.left - stageRect.left + r1.width / 2 + ox1;
    const y1 = r1.top - stageRect.top + r1.height / 2 + oy1;
    const x2 = r2.left - stageRect.left + r2.width / 2 + ox2;
    const y2 = r2.top - stageRect.top + r2.height / 2 + oy2;

    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const spread = ((idx % 5) - 2) * 10;
    const sag = Math.min(115, 28 + dx * 0.12 + dy * 0.08) + Math.abs(spread) * 0.6;
    const mx = (x1 + x2) / 2 + spread;
    const my = Math.max(y1, y2) + sag * (dy < 80 ? 0.58 : 0.28);

    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const hex = colorHex(w.color);

    const g = document.createElementNS(ns, 'g');
    g.classList.add('wire-group');

    const shadow = document.createElementNS(ns, 'path');
    shadow.setAttribute('d', d);
    shadow.classList.add('wire-shadow');

    const cable = document.createElementNS(ns, 'path');
    cable.setAttribute('d', d);
    cable.setAttribute('stroke', hex);
    cable.classList.add('wire-cable');

    g.append(shadow, cable);

    // Draw stacked 4mm banana plug caps (with stepped stem back to the socket below when stacked!)
    for (const [cx, cy, slot] of [[x1, y1, s1], [x2, y2, s2]]) {
      if (slot > 0) {
        // Stem showing this plug is physically plugged into the back of the previous plug
        const px = cx - 5.2;
        const py = cy + 5.8;
        const stem = document.createElementNS(ns, 'line');
        stem.setAttribute('x1', px.toFixed(1));
        stem.setAttribute('y1', py.toFixed(1));
        stem.setAttribute('x2', cx.toFixed(1));
        stem.setAttribute('y2', cy.toFixed(1));
        stem.setAttribute('stroke', hex);
        stem.setAttribute('stroke-width', '7');
        stem.setAttribute('stroke-linecap', 'round');
        stem.classList.add('wire-plug');
        g.appendChild(stem);
      }

      const outer = document.createElementNS(ns, 'circle');
      outer.setAttribute('cx', cx.toFixed(1));
      outer.setAttribute('cy', cy.toFixed(1));
      outer.setAttribute('r', slot > 0 ? '6.2' : '5.2');
      outer.setAttribute('fill', hex);
      outer.setAttribute('stroke', '#FFFFFF');
      outer.setAttribute('stroke-width', '1.8');
      outer.classList.add('wire-plug');
      g.appendChild(outer);

      // Tiny rear banana jack hole on every plug so users can literally see it is stackable
      const hole = document.createElementNS(ns, 'circle');
      hole.setAttribute('cx', cx.toFixed(1));
      hole.setAttribute('cy', cy.toFixed(1));
      hole.setAttribute('r', '2.1');
      hole.setAttribute('fill', '#1B232B');
      hole.classList.add('wire-plug');
      g.appendChild(hole);
    }

    // Append group FIRST so cable.getTotalLength() / getPointAtLength() work accurately
    els.wireLayer.appendChild(g);

    if (!w.readonly) {
      const hitD = buildTrimmedHitPath(cable);
      if (hitD) {
        const hit = document.createElementNS(ns, 'path');
        hit.setAttribute('d', hitD);
        hit.classList.add('wire-hit');
        const title = document.createElementNS(ns, 'title');
        title.textContent = `Apasă pe cablu pentru a deconecta: ${describeSocket(w.from)} ↔ ${describeSocket(w.to)}`;
        hit.appendChild(title);
        hit.addEventListener('click', e => {
          e.stopPropagation();
          // Never remove a wire when the click lands inside any socket circle (even if a cable crosses over it)
          for (const sb of els.standStage.querySelectorAll('.socket-btn')) {
            const sr = sb.getBoundingClientRect();
            const cx = sr.left + sr.width / 2;
            const cy = sr.top + sr.height / 2;
            const rad = sr.width / 2 + 2;
            if (Math.hypot(e.clientX - cx, e.clientY - cy) <= rad) {
              handleSocketClick(sb.dataset.socketId);
              return;
            }
          }
          removeWire(w.id);
        });
        g.appendChild(hit);
      }
    }
  });
}

// ---------- Wire list & inspector ----------
function renderInspector() {
  const circuit = getActiveCircuit();
  const wires = activeWires();

  els.infoTitle.textContent = `${circuit.code}: ${circuit.title}`;
  els.infoModeTag.textContent = circuit.modeLabel;
  els.infoDesc.textContent = circuit.description;
  els.infoNotes.textContent = circuit.notes;

  els.wireCount.textContent = wires.length === 1 ? '1 fir' : `${wires.length} fire`;
  els.wireEmpty.hidden = wires.length > 0;
  els.wireList.innerHTML = '';

  wires.forEach((w, idx) => {
    const li = document.createElement('li');
    li.className = 'wire-item';

    const main = document.createElement('div');
    main.className = 'wire-item-main';
    main.innerHTML = `
      <span class="wire-color-bar" style="background:${colorHex(w.color)}" aria-hidden="true"></span>
      <span><strong>${idx + 1}.</strong> ${describeSocket(w.from)} ↔ ${describeSocket(w.to)}</span>
    `;

    li.appendChild(main);

    if (!w.readonly) {
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'wire-remove-btn';
      rm.textContent = '×';
      rm.setAttribute('aria-label', `Șterge firul ${idx + 1} între ${describeSocket(w.from)} și ${describeSocket(w.to)}`);
      rm.addEventListener('click', () => removeWire(w.id));
      li.appendChild(rm);
    }

    els.wireList.appendChild(li);
  });

  // Simulated readings block
  const showSim = isCircuitPoweredValidly(circuit);
  els.simReadings.hidden = !showSim;
  if (showSim) {
    els.simReadingsGrid.innerHTML = '';
    for (const m of circuit.simReadings.meters) {
      const box = document.createElement('div');
      box.className = 'reading-box';
      box.innerHTML = `<span>${m.label}</span><strong>${m.value}</strong>`;
      els.simReadingsGrid.appendChild(box);
    }
  }

  els.btnUndo.disabled = state.mode === 'solution' || state.wires.length === 0;
  els.btnClear.disabled = state.mode === 'solution' || state.wires.length === 0;
}

function renderHintBanner() {
  if (state.mode !== 'practice' || !state.hintState) {
    els.hintBanner.hidden = true;
    return;
  }
  els.hintBanner.hidden = false;
  els.hintTitle.textContent = state.hintState.title;
  els.hintDesc.textContent = state.hintState.desc;
  const canHighlight = Boolean(state.hintState.from && state.hintState.to);
  els.btnHintHighlight.hidden = !canHighlight;
  els.btnHintHighlight.textContent = state.hintState.highlight ? 'Ascunde marcajul' : 'Evidențiază bornele';
}

function triggerHint() {
  if (state.mode !== 'practice') return;
  const circuit = getActiveCircuit();
  const machineCheck = checkMachineSelection(circuit);

  if (!machineCheck.ok) {
    state.hintsUsed++;
    state.hintState = {
      title: `Hint #${state.hintsUsed}: Identificarea mașinii`,
      desc: machineCheck.kind === 'missing'
        ? 'Privește simbolul mașinii din schema de montaj: M / G în cerc cu excitație/indus este mașină de curent continuu (MCC); 3~ cu înfășurare pe rotor este mașină sincronă (MS/GS); 3~ fără excitație pe rotor este mașină asincronă (MI).'
        : 'Mașina aleasă acum nu corespunde simbolului din schema de montaj. Verifică din nou dacă are rotor cu excitație (MS/GS), rotor în scurtcircuit (MI) sau indus/colector (MCC).',
      from: null,
      to: null,
      highlight: false
    };
    refreshStandState();
    return;
  }

  const next = getNextGuidedStep(circuit, state.wires);
  if (!next) {
    state.hintState = {
      title: 'Hint: Montaj complet',
      desc: 'Toate legăturile necesare sunt conectate! Apasă „Verifică montajul” pentru rezultatul final.',
      from: null,
      to: null,
      highlight: false
    };
    refreshStandState();
    return;
  }

  state.hintsUsed++;
  state.hintState = {
    title: `Hint #${state.hintsUsed} (legătura ${next.index + 1} din ${next.total})`,
    desc: `${next.step.hint}`,
    from: next.step.from,
    to: next.step.to,
    highlight: false
  };
  refreshStandState();
}

function renderGuidedBanner() {
  if (state.mode !== 'guided') {
    els.guidedBanner.hidden = true;
    return;
  }

  const circuit = getActiveCircuit();
  const next = getNextGuidedStep(circuit, state.wires);
  els.guidedBanner.hidden = false;

  if (!next) {
    els.guidedStepTitle.textContent = 'Toate legăturile sunt conectate!';
    els.guidedStepDesc.textContent = 'Apasă „Verifică montajul” pentru validarea finală și apoi pornește alimentarea standului.';
    els.btnAutoStep.disabled = true;
  } else {
    els.guidedStepTitle.textContent = `Pasul ${next.index + 1} din ${next.total}`;
    els.guidedStepDesc.textContent = `${next.step.hint} (${describeSocket(next.step.from)} ↔ ${describeSocket(next.step.to)})`;
    els.btnAutoStep.disabled = false;
  }
}

function renderSelectionHint() {
  if (!state.selectedSocket) {
    els.selectionHint.hidden = true;
    return;
  }
  els.selectionHint.hidden = false;
  els.selectionHint.innerHTML = `
    <span>Bornă selectată: ${describeSocket(state.selectedSocket)}. Acum apasă pe a doua bornă (sau Esc pentru anulare).</span>
    <button type="button" class="btn btn-secondary" id="btn-cancel-sel" style="min-height:30px;padding:0 10px;">Anulează</button>
  `;
  document.getElementById('btn-cancel-sel')?.addEventListener('click', () => {
    state.selectedSocket = null;
    renderSelectionHint();
    drawWires();
  });
}

function showStatus(kind, title, items = []) {
  els.statusBanner.hidden = false;
  els.statusBanner.className = `status-banner is-${kind}`;
  const listHtml = items.length ? `<ul>${items.map(t => `<li>${t}</li>`).join('')}</ul>` : '';
  els.statusBanner.innerHTML = `<h3>${title}</h3>${listHtml}`;
}

function hideStatus() {
  els.statusBanner.hidden = true;
}

// ---------- Actions ----------
function isCircuitPoweredValidly(circuit) {
  if (state.avarieTripped) return false;
  if (state.mode === 'solution') return false;
  const anyOn = Object.values(state.powered).some(Boolean);
  if (!anyOn) return false;
  const res = validateCircuit(circuit, state.wires);
  return res.isValid;
}

function handleSocketClick(socketId) {
  if (state.mode === 'solution') {
    showStatus('warn', 'Ești în modul Soluție.', ['Treci în modul „Examen” sau „Pas cu pas” pentru a modifica firele.']);
    return;
  }

  if (!state.selectedSocket) {
    state.selectedSocket = socketId;
    renderSelectionHint();
    drawWires();
    return;
  }

  if (state.selectedSocket === socketId) {
    state.selectedSocket = null;
    renderSelectionHint();
    drawWires();
    return;
  }

  const from = state.selectedSocket;
  const to = socketId;
  const duplicate = state.wires.some(
    w => (w.from === from && w.to === to) || (w.from === to && w.to === from)
  );
  if (duplicate) {
    state.selectedSocket = null;
    showStatus('warn', 'Fir deja existent', [`Între ${describeSocket(from)} și ${describeSocket(to)} există deja o legătură.`]);
    renderSelectionHint();
    drawWires();
    return;
  }

  // Auto-use suggested wire color in guided mode for clean learning
  let color = state.wireColor;
  if (state.mode === 'guided') {
    const next = getNextGuidedStep(getActiveCircuit(), state.wires);
    if (next && ((next.step.from === from && next.step.to === to) || (next.step.from === to && next.step.to === from))) {
      color = next.step.color;
    }
  }

  state.wires.push({ id: `w_${state.nextWireUid++}`, from, to, color });
  state.selectedSocket = null;
  state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
  state.avarieTripped = false;
  if (state.hintState && state.hintState.from) {
    const next = getNextGuidedStep(getActiveCircuit(), state.wires);
    if (!next || next.step.from !== state.hintState.from || next.step.to !== state.hintState.to) {
      state.hintState = null;
    }
  }
  hideStatus();
  refreshStandState();
}

function removeWire(id) {
  state.wires = state.wires.filter(w => w.id !== id);
  state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
  state.avarieTripped = false;
  hideStatus();
  refreshStandState();
}

function handleSupplyToggle(key, turnOn) {
  if (!turnOn) {
    state.powered[key] = false;
    renderStandPanels();
    renderBenchShelf();
    renderInspector();
    requestAnimationFrame(drawWires);
    return;
  }

  const circuit = getActiveCircuit();
  const machineCheck = checkMachineSelection(circuit);
  if (!machineCheck.ok) {
    if (machineCheck.kind === 'wrong') {
      triggerAvarie([machineCheck.title, ...machineCheck.details]);
      return;
    }
    showStatus('warn', machineCheck.title, machineCheck.details);
    return;
  }

  const wires = activeWires();
  const hazards = checkHazards(wires);

  if (hazards.length > 0) {
    triggerAvarie(hazards);
    return;
  }

  if (!circuit.supplies.includes(key)) {
    const label = key === '400vca' ? '400 Vca' : key === '220vcc' ? '220 Vcc' : '110 Vcc';
    showStatus('warn', `Sursa ${label} nu este folosită în această schemă.`, [
      circuit.supplies.length
        ? `Această schemă utilizează: ${circuit.supplies.map(s => s.toUpperCase()).join(', ')}.`
        : 'Această schemă nu se alimentează de la sursele standului (este autoexcitată sau antrenată mecanic).'
    ]);
    return;
  }

  const res = validateCircuit(circuit, wires);
  if (!res.isValid) {
    const details = [
      ...res.shortMerged,
      ...res.stray,
      ...res.missing.slice(0, 5).map(m => m.message)
    ];
    if (res.missing.length > 5) {
      details.push(`...și încă ${res.missing.length - 5} noduri incomplete.`);
    }
    showStatus('error', 'Montajul nu este complet pentru punere sub tensiune.', details);
    return;
  }

  state.avarieTripped = false;
  state.powered[key] = true;
  state.verifiedIds.add(circuit.id);
  saveVerified();
  renderSidebar();
  showStatus('ok', `Alimentarea ${key.toUpperCase()} este pornită. Montajul este corect!`, [
    'Vezi valorile simulate pe panoul Modmeca și în secțiunea de mai jos.',
    ...(res.equivalentNotes || [])
  ]);
  renderStandPanels();
  renderBenchShelf();
  renderInspector();
  requestAnimationFrame(drawWires);
}

function triggerAvarie(reasons = null) {
  state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
  state.avarieTripped = true;
  if (Array.isArray(reasons) && reasons.length) {
    showStatus('error', 'AVARIE declanșată! Scurtcircuit detectat pe stand.', reasons);
  } else {
    showStatus('error', 'Oprire de avarie activată.', ['Toate sursele de alimentare (400 Vca, 220 Vcc, 110 Vcc) au fost decuplate.']);
  }
  renderStandPanels();
  renderBenchShelf();
  renderInspector();
  requestAnimationFrame(drawWires);
}

function runVerification() {
  const circuit = getActiveCircuit();
  const machineCheck = checkMachineSelection(circuit);
  if (!machineCheck.ok) {
    showStatus(
      machineCheck.kind === 'wrong' ? 'error' : 'warn',
      machineCheck.title,
      machineCheck.details
    );
    return;
  }

  const wires = activeWires();
  const res = validateCircuit(circuit, wires);

  if (res.isValid) {
    if (state.mode !== 'solution') {
      state.verifiedIds.add(circuit.id);
      saveVerified();
      renderSidebar();
    }
    const extra = circuit.supplies.length
      ? [`Acum poți porni butonul verde ON pentru ${circuit.supplies.map(s => s.toUpperCase()).join(' și ')} ca să testezi standul.`]
      : ['Această jumătate de schemă nu folosește surse CC/CA de pe panoul Alimentare (este corect conectată).'];
    if (state.mode === 'practice') {
      extra.push(`Hint-uri folosite: ${state.hintsUsed}.`);
    }
    if (res.equivalentNotes && res.equivalentNotes.length > 0) {
      extra.push(...res.equivalentNotes);
    }
    showStatus('ok', `Montaj corect! (${res.completedNets}/${res.totalNets} noduri electrice verificate)`, extra);
    return;
  }

  const msgs = [
    ...res.hazards,
    ...res.shortMerged,
    ...res.stray,
    ...res.missing.map(m => m.message)
  ];
  showStatus(
    res.hazards.length ? 'error' : 'warn',
    `Montaj incomplet sau greșit (${res.completedNets}/${res.totalNets} noduri corecte)`,
    msgs
  );
}

function selectCircuit(id) {
  state.activeId = id;
  state.wires = [];
  state.selectedSocket = null;
  state.selectedMachines = [];
  state.hintState = null;
  state.hintsUsed = 0;
  state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
  state.avarieTripped = false;
  hideStatus();
  fullRender();
}

function refreshStandState() {
  renderSelectionHint();
  renderHintBanner();
  renderGuidedBanner();
  if (state.mode === 'guided') {
    renderHighlightOverlay(els.refHighlightSvg);
    if (!els.refModal.hidden) renderHighlightOverlay(els.modalHighlightSvg);
  }
  renderInspector();
  drawWires();
}

function fullRender() {
  const circuit = getActiveCircuit();
  els.subtitle.textContent = `${circuit.code} · ${circuit.title} (${circuit.modeLabel})`;
  renderSidebar();
  renderExamSetup();
  renderStandPanels();
  renderBenchShelf();
  renderSelectionHint();
  renderHintBanner();
  renderGuidedBanner();
  renderInspector();
  requestAnimationFrame(drawWires);
}

// ---------- Modal ----------
let lastFocusedBeforeModal = null;

function openRefModal() {
  const circuit = getActiveCircuit();
  lastFocusedBeforeModal = document.activeElement;
  els.refModalTitle.textContent = `${circuit.code}: ${circuit.title}`;
  els.refModalSub.textContent = `Fișier original: ${circuit.refLabel}`;
  els.refModalImg.src = circuit.refImage;
  els.refModalImg.alt = `Schema originală ${circuit.title}`;
  renderHighlightOverlay(els.modalHighlightSvg);
  els.refModal.hidden = false;
  els.btnCloseRef.focus();
}

function closeRefModal() {
  if (els.refModal.hidden) return;
  els.refModal.hidden = true;
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
    lastFocusedBeforeModal.focus();
  }
}

// ---------- Event wiring ----------
function init() {
  renderColorSwatches();

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach(b => {
        const active = b.dataset.filter === state.filter;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderSidebar();
    });
  });

  // Practice mode segmented buttons
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      state.selectedSocket = null;
      state.hintState = null;
      state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
      document.querySelectorAll('.seg-btn').forEach(b => {
        const active = b.dataset.mode === state.mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      hideStatus();
      renderExamSetup();
      renderStandPanels();
      renderBenchShelf();
      refreshStandState();
    });
  });

  els.btnToggleSidebar.addEventListener('click', () => {
    const collapsed = els.appShell.classList.toggle('sidebar-collapsed');
    els.btnToggleSidebar.setAttribute('aria-expanded', String(!collapsed));
    requestAnimationFrame(drawWires);
  });

  els.btnVerify.addEventListener('click', runVerification);
  els.btnHint.addEventListener('click', triggerHint);
  els.btnHintHighlight.addEventListener('click', () => {
    if (!state.hintState) return;
    state.hintState.highlight = !state.hintState.highlight;
    refreshStandState();
  });
  els.btnHintDismiss.addEventListener('click', () => {
    state.hintState = null;
    refreshStandState();
  });
  els.btnExamZoom.addEventListener('click', openRefModal);
  els.btnExamImgZoom.addEventListener('click', openRefModal);
  els.btnExamToggleImg.addEventListener('click', () => {
    state.examRefCollapsed = !state.examRefCollapsed;
    renderExamSetup();
    requestAnimationFrame(drawWires);
  });
  els.btnToggleHighlight.addEventListener('click', () => {
    state.showStepHighlight = !state.showStepHighlight;
    renderExamSetup();
  });

  els.btnUndo.addEventListener('click', () => {
    if (state.wires.length > 0) {
      state.wires.pop();
      state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
      hideStatus();
      refreshStandState();
    }
  });

  els.btnClear.addEventListener('click', () => {
    state.wires = [];
    state.selectedSocket = null;
    state.powered = { '400vca': false, '220vcc': false, '110vcc': false };
    state.avarieTripped = false;
    hideStatus();
    renderStandPanels();
    renderBenchShelf();
    refreshStandState();
  });

  els.btnAutoStep.addEventListener('click', () => {
    const next = getNextGuidedStep(getActiveCircuit(), state.wires);
    if (!next) return;
    state.wires.push({
      id: `w_${state.nextWireUid++}`,
      from: next.step.from,
      to: next.step.to,
      color: next.step.color
    });
    hideStatus();
    refreshStandState();
  });

  els.toggleXray.addEventListener('change', () => {
    state.dimWires = els.toggleXray.checked;
    drawWires();
  });

  els.btnOpenRef.addEventListener('click', openRefModal);
  els.btnCloseRef.addEventListener('click', closeRefModal);
  els.refModal.addEventListener('click', e => {
    if (e.target === els.refModal) closeRefModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!els.refModal.hidden) {
        closeRefModal();
      } else if (state.selectedSocket) {
        state.selectedSocket = null;
        renderSelectionHint();
        drawWires();
      }
      return;
    }
    // Shortcuts 1..5 switch active wire color quickly from anywhere
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= WIRE_COLORS.length) {
        state.wireColor = WIRE_COLORS[num - 1].id;
        renderColorSwatches();
      }
    }
  });

  // Keep sticky wire-color bar flush beneath topbar at any width/zoom
  const topbar = document.querySelector('.topbar');
  const syncTopbarHeight = () => {
    if (topbar) {
      document.documentElement.style.setProperty('--topbar-h', `${topbar.getBoundingClientRect().height}px`);
    }
  };
  syncTopbarHeight();
  if (topbar) {
    const topRo = new ResizeObserver(syncTopbarHeight);
    topRo.observe(topbar);
  }

  // Keep SVG cables perfectly glued on resize or layout reflow
  const ro = new ResizeObserver(() => requestAnimationFrame(drawWires));
  ro.observe(els.standStage);
  window.addEventListener('resize', () => requestAnimationFrame(drawWires));

  fullRender();
}

init();
