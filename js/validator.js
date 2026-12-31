// Electrical netlist + topological equivalence validator using Union-Find.
// Stage 0: Always checks electrical hazards (direct supply shorts & low-Z branches across supply).
// Stage 1: Exact canonical netlist check (zero notes for standard schematic wiring).
// Stage 2: Full topological equivalence check across all 17 circuits:
//   - Any series order inside DC/AC loops (Kirchhoff KCL)
//   - Star (Y) on either side of 3-phase stator (U2-V2-W2 or U1-V1-W1)
//   - 3-phase permutations, TC1 on any phase, TU/Hz across any 2 phases, any 2 phases on MS-1
//   - True Delta (Δ) capacitor bank in any corner/polarity order
//   - Non-polarized 2-terminal swaps (resistors, K, TC, TU, Hz, CA, meters)
//   - Oscilloscope CH1/CH2/CH3 channel permutations (each signal on its own distinct channel)
//   - Strict rejection of shorts, voltmeter/TU in series, half-flipped star, missing/bypassed parts,
//     unused scope channels, or cross-merged loops.

import { describeSocket } from './modules.js';

class UnionFind {
  constructor() {
    this.parent = new Map();
  }
  find(x) {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root);
    let cur = x;
    while (cur !== root) {
      const next = this.parent.get(cur);
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

const SUPPLY_PAIRS = [
  { a: 'ac_r', b: 'ac_s', label: '400 Vca (fazele R și S)' },
  { a: 'ac_s', b: 'ac_t', label: '400 Vca (fazele S și T)' },
  { a: 'ac_r', b: 'ac_t', label: '400 Vca (fazele R și T)' },
  { a: 'ac_r', b: 'ac_n', label: '400 Vca (R și N)' },
  { a: 'ac_s', b: 'ac_n', label: '400 Vca (S și N)' },
  { a: 'ac_t', b: 'ac_n', label: '400 Vca (T și N)' },
  { a: 'dc220_p', b: 'dc220_n', label: '220 Vcc (+ și −)' },
  { a: 'dc110_p', b: 'dc110_n', label: '110 Vcc (+ și −)' }
];

const LOW_Z_BRANCHES = [
  { name: 'A1', p: 'a1_p', n: 'a1_n' },
  { name: 'A2', p: 'a2_p', n: 'a2_n' },
  { name: 'A3', p: 'a3_p', n: 'a3_n' },
  { name: 'TC1', p: 'tc1_in', n: 'tc1_out' },
  { name: 'TC2', p: 'tc2_in', n: 'tc2_out' },
  { name: 'CA I1', p: 'ca_i1_in', n: 'ca_i1_out' },
  { name: 'CA I2', p: 'ca_i2_in', n: 'ca_i2_out' }
];

const PERMS_3 = [
  [0, 1, 2], [0, 2, 1],
  [1, 0, 2], [1, 2, 0],
  [2, 0, 1], [2, 1, 0]
];

export function checkHazards(wires) {
  const hazards = [];
  const ufDirect = new UnionFind();
  for (const w of wires) ufDirect.union(w.from, w.to);

  for (const pair of SUPPLY_PAIRS) {
    if (ufDirect.connected(pair.a, pair.b)) {
      hazards.push(`Scurtcircuit direct pe sursa ${pair.label}.`);
    }
  }

  // Ammeters and current transducers have near-zero internal resistance: flag if directly across supply
  const ufLowZ = new UnionFind();
  for (const w of wires) ufLowZ.union(w.from, w.to);
  for (const br of LOW_Z_BRANCHES) ufLowZ.union(br.p, br.n);

  for (const pair of SUPPLY_PAIRS) {
    if (!ufDirect.connected(pair.a, pair.b) && ufLowZ.connected(pair.a, pair.b)) {
      hazards.push(`Pericol! Un ampermetru sau traductor de curent este legat direct în paralel pe sursa ${pair.label}.`);
    }
  }

  return hazards;
}

function buildUF(wires) {
  const uf = new UnionFind();
  const touched = new Set();
  for (const w of wires) {
    uf.union(w.from, w.to);
    touched.add(w.from);
    touched.add(w.to);
  }
  return { uf, touched };
}

function evaluateNets(nets, uf, touched, hazards) {
  const missing = [];
  const shortMerged = [];
  const expectedSockets = new Set();

  for (const net of nets) {
    for (const n of net.nodes) expectedSockets.add(n);
    const base = net.nodes[0];
    const disconnected = net.nodes.slice(1).filter(n => !uf.connected(base, n));
    if (disconnected.length > 0) {
      const missingDesc = disconnected.map(describeSocket).join(', ');
      missing.push({
        netName: net.name,
        message: `Lipsește legătura pentru „${net.name}” (${missingDesc} neconectat la ${describeSocket(base)}).`
      });
    }
  }

  for (let i = 0; i < nets.length; i++) {
    for (let j = i + 1; j < nets.length; j++) {
      const netA = nets[i];
      const netB = nets[j];
      if (uf.connected(netA.nodes[0], netB.nodes[0])) {
        shortMerged.push(`Legătură greșită între „${netA.name}” și „${netB.name}”.`);
      }
    }
  }

  const stray = [];
  for (const s of touched) {
    if (!expectedSockets.has(s)) {
      stray.push(`Bornă nefolosită în această schemă: ${describeSocket(s)}.`);
    }
  }

  const completedNets = nets.length - missing.length;
  const totalNets = nets.length;
  const isValid =
    hazards.length === 0 &&
    missing.length === 0 &&
    shortMerged.length === 0 &&
    stray.length === 0;

  return {
    isValid,
    hazards,
    missing,
    shortMerged,
    stray,
    completedNets,
    totalNets,
    equivalentNotes: []
  };
}

// ==========================================================
// Topological Equivalence Primitives
// ==========================================================

// Checks that `elements` (array of [socketA, socketB]) form ONE exact simple series path
// between root `startSock` and root `endSock` (in ANY order, either terminal orientation).
function checkSeriesChain(uf, startSock, endSock, elements, { allowClosedLoop = false } = {}) {
  const startRoot = uf.find(startSock);
  const endRoot = uf.find(endSock);
  if (!allowClosedLoop && startRoot === endRoot) return { ok: false };

  const deg = new Map();
  const adj = new Map();
  const addVert = v => {
    if (!deg.has(v)) deg.set(v, 0);
    if (!adj.has(v)) adj.set(v, []);
  };
  addVert(startRoot);
  addVert(endRoot);

  for (let i = 0; i < elements.length; i++) {
    const [a, b] = elements[i];
    const ra = uf.find(a);
    const rb = uf.find(b);
    if (ra === rb) return { ok: false };
    addVert(ra);
    addVert(rb);
    deg.set(ra, deg.get(ra) + 1);
    deg.set(rb, deg.get(rb) + 1);
    adj.get(ra).push({ to: rb, edge: i });
    adj.get(rb).push({ to: ra, edge: i });
  }

  if (startRoot === endRoot) {
    if (elements.length < 2) return { ok: false };
    for (const d of deg.values()) {
      if (d !== 2) return { ok: false };
    }
  } else {
    for (const [v, d] of deg.entries()) {
      if (v === startRoot || v === endRoot) {
        if (d !== 1) return { ok: false };
      } else {
        if (d !== 2) return { ok: false };
      }
    }
  }

  const visited = new Set([startRoot]);
  const q = [startRoot];
  let edgesSeen = 0;
  while (q.length) {
    const cur = q.shift();
    for (const nxt of adj.get(cur) || []) {
      edgesSeen++;
      if (!visited.has(nxt.to)) {
        visited.add(nxt.to);
        q.push(nxt.to);
      }
    }
  }
  if (edgesSeen / 2 !== elements.length) return { ok: false };
  return { ok: true, roots: visited };
}

// Checks that 2-terminal element (a, b) is connected strictly in parallel across (p, q).
function checkParallel(uf, a, b, p, q) {
  const ra = uf.find(a);
  const rb = uf.find(b);
  const rp = uf.find(p);
  const rq = uf.find(q);
  if (ra === rb || rp === rq) return false;
  return (ra === rp && rb === rq) || (ra === rq && rb === rp);
}

// Checks Star (Y) stator on either right (U2-V2-W2) or left (U1-V1-W1).
function checkStarStator(uf, prefix) {
  const u1 = `${prefix}_u1`, v1 = `${prefix}_v1`, w1 = `${prefix}_w1`;
  const u2 = `${prefix}_u2`, v2 = `${prefix}_v2`, w2 = `${prefix}_w2`;

  const trySide = (neutrals, lives, side) => {
    const nr = uf.find(neutrals[0]);
    if (uf.find(neutrals[1]) !== nr || uf.find(neutrals[2]) !== nr) return null;
    const liveRoots = lives.map(s => uf.find(s));
    if (new Set(liveRoots).size !== 3) return null;
    if (liveRoots.includes(nr)) return null;
    return { side, neutralRoot: nr, lives, liveRoots };
  };

  return trySide([u2, v2, w2], [u1, v1, w1], 'right') || trySide([u1, v1, w1], [u2, v2, w2], 'left');
}

// Checks 1-to-1 match between 3 terminals A and 3 terminals B:
// mode: 'direct' | 'with_tc1' | 'with_trusa3'
function checkThreePhase(uf, groupA, groupB, mode = 'direct') {
  const rA = groupA.map(s => uf.find(s));
  const rB = groupB.map(s => uf.find(s));
  if (new Set(rA).size !== 3 || new Set(rB).size !== 3) return null;

  if (mode === 'direct') {
    for (const perm of PERMS_3) {
      if (rA[0] === rB[perm[0]] && rA[1] === rB[perm[1]] && rA[2] === rB[perm[2]]) {
        return { perm };
      }
    }
    return null;
  }

  if (mode === 'with_tc1') {
    const tIn = uf.find('tc1_in');
    const tOut = uf.find('tc1_out');
    if (tIn === tOut) return null;
    for (const perm of PERMS_3) {
      for (let tcIdx = 0; tcIdx < 3; tcIdx++) {
        let ok = true;
        for (let i = 0; i < 3; i++) {
          const a = rA[i];
          const b = rB[perm[i]];
          if (i === tcIdx) {
            const matchTC = (a === tIn && b === tOut) || (a === tOut && b === tIn);
            if (!matchTC || a === b) ok = false;
          } else {
            if (a !== b) ok = false;
          }
        }
        if (ok) {
          const otherA = rA.filter((_, i) => i !== tcIdx);
          if (!otherA.includes(tIn) && !otherA.includes(tOut)) {
            return { perm, tcIdx };
          }
        }
      }
    }
    return null;
  }

  if (mode === 'with_trusa3') {
    const chs = [
      [uf.find('t3_in1'), uf.find('t3_out1')],
      [uf.find('t3_in2'), uf.find('t3_out2')],
      [uf.find('t3_in3'), uf.find('t3_out3')]
    ];
    for (const [ci, co] of chs) if (ci === co) return null;
    if (new Set(chs.map(c => c[0])).size !== 3) return null;
    if (new Set(chs.map(c => c[1])).size !== 3) return null;

    for (const swapDir of [false, true]) {
      const sideIn = chs.map(c => (swapDir ? c[1] : c[0]));
      const sideOut = chs.map(c => (swapDir ? c[0] : c[1]));
      const setA = new Set(rA);
      const setB = new Set(rB);
      const matchIn = sideIn.every(x => setA.has(x));
      const matchOut = sideOut.every(x => setB.has(x));
      if (matchIn && matchOut && rA.every(x => !setB.has(x))) {
        return { swapDir };
      }
    }
    return null;
  }

  return null;
}

// Checks true Delta (Δ) connection of C1, C2, C3 whose 3 vertices are the 3 given phase roots.
function checkDeltaCaps(uf, phaseRoots) {
  if (new Set(phaseRoots).size !== 3) return false;
  const pSet = new Set(phaseRoots);
  const caps = [
    [uf.find('c1_1'), uf.find('c1_2')],
    [uf.find('c2_1'), uf.find('c2_2')],
    [uf.find('c3_1'), uf.find('c3_2')]
  ];
  const pairs = new Set();
  for (const [a, b] of caps) {
    if (a === b) return false;
    if (!pSet.has(a) || !pSet.has(b)) return false;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    pairs.add(key);
  }
  return pairs.size === 3;
}

// Checks that 2-terminal meter (a, b) sits strictly across ANY 2 of the 3 given phase roots.
function checkAcrossAnyTwoPhases(uf, a, b, phaseRoots) {
  const ra = uf.find(a);
  const rb = uf.find(b);
  if (ra === rb) return false;
  const pSet = new Set(phaseRoots);
  return pSet.has(ra) && pSet.has(rb);
}

// Checks that each required signal spec (socket ID or array of allowed alternatives)
// connects to its own distinct oscilloscope channel among CH1/CH2/CH3, disjoint from power nodes,
// and that NO unused oscilloscope channel (and NO unused candidate signal socket) is touched.
function checkScopeSignals(uf, touched, signalSpecs, forbiddenRoots = []) {
  const channels = ['sc_ch1', 'sc_ch2', 'sc_ch3'];
  const chRoots = channels.map(c => uf.find(c));
  const usedChannels = new Set();
  const signalRoots = [];
  const usedSockets = new Set();

  for (const spec of signalSpecs) {
    const candidates = Array.isArray(spec) ? spec : [spec];
    let matchedCh = -1;
    let matchedSig = null;
    for (const sig of candidates) {
      const sr = uf.find(sig);
      const idx = chRoots.findIndex((cr, i) => cr === sr && !usedChannels.has(i));
      if (idx !== -1) {
        matchedCh = idx;
        matchedSig = sig;
        signalRoots.push(sr);
        break;
      }
    }
    if (matchedCh === -1) return null;
    usedChannels.add(matchedCh);
    usedSockets.add(matchedSig);
  }

  // Reject any wire attached to an unused scope channel
  for (let i = 0; i < channels.length; i++) {
    if (!usedChannels.has(i) && touched.has(channels[i])) return null;
  }

  // Reject unused alternative signal sockets (e.g. both mod_n and mod_m wired when only 1 is needed)
  for (const spec of signalSpecs) {
    if (Array.isArray(spec)) {
      for (const sig of spec) {
        if (!usedSockets.has(sig) && touched.has(sig)) return null;
      }
    }
  }

  if (new Set(signalRoots).size !== signalSpecs.length) return null;
  const forb = new Set(forbiddenRoots);
  for (const sr of signalRoots) {
    if (forb.has(sr)) return null;
  }
  return { signalRoots };
}

function checkOnlyAllowedSockets(touched, allowedList) {
  const allowed = new Set(allowedList);
  for (const s of touched) {
    if (!allowed.has(s)) return false;
  }
  return true;
}

function areSetsDisjoint(a, b) {
  for (const x of a) if (b.has(x)) return false;
  return true;
}

// ==========================================================
// Reusable Subcircuit Topological Verifiers
// ==========================================================

function verifyMS1(uf, touched) {
  const allowed = [
    'ac_r', 'ac_s', 'ac_t',
    'tr_p1', 'tr_p2', 'tr_p3', 'tr_s1', 'tr_s2', 'tr_s3',
    'ca_i1_in', 'ca_i1_out', 'ca_i2_in', 'ca_i2_out', 'ca_v1', 'ca_v2',
    'ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2',
    'ms_ex_p', 'ms_ex_n', 'a1_p', 'a1_n'
  ];
  if (!checkOnlyAllowedSockets(touched, allowed)) return null;

  const prim = checkThreePhase(uf, ['ac_r', 'ac_s', 'ac_t'], ['tr_p1', 'tr_p2', 'tr_p3'], 'direct');
  if (!prim) return null;
  const primRoots = new Set(['ac_r', 'ac_s', 'ac_t'].map(s => uf.find(s)));

  const star = checkStarStator(uf, 'ms');
  if (!star) return null;

  const secSocks = ['tr_s1', 'tr_s2', 'tr_s3'];
  const secRoots = secSocks.map(s => uf.find(s));
  if (new Set(secRoots).size !== 3) return null;

  const caBranches = [
    [uf.find('ca_i1_in'), uf.find('ca_i1_out')],
    [uf.find('ca_i2_in'), uf.find('ca_i2_out')]
  ];
  if (caBranches[0][0] === caBranches[0][1] || caBranches[1][0] === caBranches[1][1]) return null;

  let matchedSecPair = null;
  let matchedStatorPair = null;
  for (let sA = 0; sA < 3 && !matchedStatorPair; sA++) {
    for (let sB = sA + 1; sB < 3 && !matchedStatorPair; sB++) {
      for (let mA = 0; mA < 3 && !matchedStatorPair; mA++) {
        for (let mB = mA + 1; mB < 3 && !matchedStatorPair; mB++) {
          const secPair = [secRoots[sA], secRoots[sB]];
          const stPair = [star.liveRoots[mA], star.liveRoots[mB]];
          const freeSec = secRoots[3 - sA - sB];
          const freeSt = star.liveRoots[3 - mA - mB];

          for (const [sa, sb, ma, mb] of [
            [secPair[0], secPair[1], stPair[0], stPair[1]],
            [secPair[0], secPair[1], stPair[1], stPair[0]]
          ]) {
            const matchBranch = (br, x, y) => (br[0] === x && br[1] === y) || (br[0] === y && br[1] === x);
            const ok1 = matchBranch(caBranches[0], sa, ma) && matchBranch(caBranches[1], sb, mb);
            const ok2 = matchBranch(caBranches[0], sb, mb) && matchBranch(caBranches[1], sa, ma);
            if ((ok1 || ok2) && sa !== ma && sb !== mb && !touched.has(secSocks[3 - sA - sB]) && !touched.has(star.lives[3 - mA - mB])) {
              if (!secPair.includes(freeSt) && !stPair.includes(freeSec)) {
                matchedSecPair = secPair;
                matchedStatorPair = stPair;
                break;
              }
            }
          }
        }
      }
    }
  }
  if (!matchedStatorPair) return null;

  const v1 = uf.find('ca_v1'), v2 = uf.find('ca_v2');
  const vOk = (v1 === matchedStatorPair[0] && v2 === matchedStatorPair[1]) ||
              (v1 === matchedStatorPair[1] && v2 === matchedStatorPair[0]);
  if (!vOk) return null;

  const rotor = checkSeriesChain(uf, 'ms_ex_p', 'ms_ex_n', [['a1_p', 'a1_n']]);
  if (!rotor.ok) return null;

  const secStRoots = new Set([...matchedSecPair, ...matchedStatorPair, star.neutralRoot]);
  if (!areSetsDisjoint(primRoots, secStRoots)) return null;
  if (!areSetsDisjoint(primRoots, rotor.roots)) return null;
  if (!areSetsDisjoint(secStRoots, rotor.roots)) return null;

  const notes = [];
  if (star.side === 'left') notes.push('Ai făcut steaua (Y) pe U1-V1-W1 (echivalent electric pe mașină trifazată simetrică).');
  notes.push('Montaj echivalent electric valid pentru metoda Dalton-Cameron (2 faze alimentate prin Chauvin Arnoux, a 3-a liberă, rotor scurtcircuitat prin A1).');
  return notes;
}

function verifyMS2(uf, touched) {
  const allowed = [
    'ac_r', 'ac_s', 'ac_t',
    'ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2',
    'ms_ex_p', 'ms_ex_n', 'a1_p', 'a1_n', 'r330_1', 'r330_2', 'v_p', 'v_n',
    'tc1_in', 'tc1_out', 'tc1_sig', 'mod_n', 'mod_m', 'sc_ch1', 'sc_ch2', 'sc_ch3'
  ];
  if (!checkOnlyAllowedSockets(touched, allowed)) return null;

  const star = checkStarStator(uf, 'ms');
  if (!star) return null;
  const tp = checkThreePhase(uf, ['ac_r', 'ac_s', 'ac_t'], star.lives, 'with_tc1');
  if (!tp) return null;

  const rotor = checkSeriesChain(uf, 'ms_ex_p', 'ms_ex_n', [['a1_p', 'a1_n'], ['r330_1', 'r330_2']]);
  if (!rotor.ok) return null;
  if (!checkParallel(uf, 'v_p', 'v_n', 'ms_ex_p', 'ms_ex_n')) return null;

  const statorRoots = new Set([...['ac_r', 'ac_s', 'ac_t'].map(s => uf.find(s)), ...star.liveRoots, star.neutralRoot, uf.find('tc1_in'), uf.find('tc1_out')]);
  if (!areSetsDisjoint(statorRoots, rotor.roots)) return null;

  const scope = checkScopeSignals(uf, touched, ['tc1_sig', ['mod_n', 'mod_m']], [...statorRoots, ...rotor.roots]);
  if (!scope) return null;

  const notes = [];
  if (star.side === 'left') notes.push('Ai făcut steaua (Y) pe U1-V1-W1 (echivalent electric).');
  notes.push('Montaj echivalent electric valid (TC1 în serie pe o fază, rotor pe A1 + 330 Ω cu V în paralel, semnale pe osciloscop).');
  return notes;
}

function verifyMS3Sub(uf) {
  const star = checkStarStator(uf, 'ms');
  if (!star) return null;
  const tp = checkThreePhase(uf, star.lives, ['ld_1', 'ld_2', 'ld_3'], 'direct');
  if (!tp) return null;
  const exc = checkSeriesChain(uf, 'dc110_p', 'dc110_n', [['a3_p', 'a3_n'], ['ms_ex_p', 'ms_ex_n'], ['r330_1', 'r330_2']]);
  if (!exc.ok) return null;

  const statorRoots = new Set([...star.liveRoots, star.neutralRoot]);
  if (!areSetsDisjoint(statorRoots, exc.roots)) return null;
  return {
    roots: new Set([...statorRoots, ...exc.roots]),
    notes: star.side === 'left'
      ? ['Ai făcut steaua (Y) pe U1-V1-W1 și conexiuni echivalente pentru GS în sarcină.']
      : ['Conexiuni echivalente electrice valide pentru GS în sarcină (ordinea în serie a excitației / ordinea fazelor la sarcină).']
  };
}

function verifyMS4Sub(uf) {
  const star = checkStarStator(uf, 'ms');
  if (!star) return null;
  const tp = checkThreePhase(uf, ['ac_r', 'ac_s', 'ac_t'], star.lives, 'direct');
  if (!tp) return null;
  const exc = checkSeriesChain(uf, 'dc110_p', 'dc110_n', [['a3_p', 'a3_n'], ['ms_ex_p', 'ms_ex_n'], ['r330_1', 'r330_2']]);
  if (!exc.ok) return null;

  const statorRoots = new Set([...star.liveRoots, star.neutralRoot]);
  if (!areSetsDisjoint(statorRoots, exc.roots)) return null;
  return {
    roots: new Set([...statorRoots, ...exc.roots]),
    notes: star.side === 'left'
      ? ['Ai făcut steaua (Y) pe U1-V1-W1 și conexiuni echivalente pentru MS.']
      : ['Conexiuni echivalente electrice valide pentru motorul sincron (MS).']
  };
}

function verifyMI1(uf, touched) {
  const allowed = [
    'ac_r', 'ac_s', 'ac_t',
    'mi_u1', 'mi_v1', 'mi_w1', 'mi_u2', 'mi_v2', 'mi_w2',
    'tc1_in', 'tc1_out', 'tc1_sig', 'tu_1', 'tu_2', 'tu_sig',
    'mod_n', 'sc_ch1', 'sc_ch2', 'sc_ch3'
  ];
  if (!checkOnlyAllowedSockets(touched, allowed)) return null;

  const star = checkStarStator(uf, 'mi');
  if (!star) return null;
  const tp = checkThreePhase(uf, ['ac_r', 'ac_s', 'ac_t'], star.lives, 'with_tc1');
  if (!tp) return null;

  const supplyRoots = ['ac_r', 'ac_s', 'ac_t'].map(s => uf.find(s));
  const tuOk = checkAcrossAnyTwoPhases(uf, 'tu_1', 'tu_2', star.liveRoots) ||
               checkAcrossAnyTwoPhases(uf, 'tu_1', 'tu_2', supplyRoots);
  if (!tuOk) return null;

  const powerRoots = new Set([...supplyRoots, ...star.liveRoots, star.neutralRoot, uf.find('tc1_in'), uf.find('tc1_out')]);
  const scope = checkScopeSignals(uf, touched, ['tc1_sig', 'tu_sig', 'mod_n'], [...powerRoots]);
  if (!scope) return null;

  const notes = [];
  if (star.side === 'left') notes.push('Ai făcut steaua (Y) pe U1-V1-W1 (echivalent electric).');
  notes.push('Montaj echivalent electric valid (TC1 în serie pe o fază, TU în paralel între 2 faze, semnale pe 3 canale distincte ale osciloscopului).');
  return notes;
}

function verifyMI2Sub(uf) {
  const star = checkStarStator(uf, 'mi');
  if (!star) return null;
  if (!checkDeltaCaps(uf, star.liveRoots)) return null;
  if (!checkAcrossAnyTwoPhases(uf, 'hz_1', 'hz_2', star.liveRoots)) return null;
  const tr = checkThreePhase(uf, star.lives, ['ld_1', 'ld_2', 'ld_3'], 'with_trusa3');
  if (!tr) return null;
  const roots = new Set([
    ...star.liveRoots, star.neutralRoot,
    ...['ld_1', 'ld_2', 'ld_3', 't3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3'].map(s => uf.find(s))
  ]);
  return {
    roots,
    notes: ['Conexiuni echivalente valide pentru GI autonom (stea Y stator, condensatoare Δ, Hz între 2 faze, trusă 3~ și sarcină rezistivă).']
  };
}

function verifyMI3Sub(uf) {
  const star = checkStarStator(uf, 'mi');
  if (!star) return null;
  const tr = checkThreePhase(uf, ['ac_r', 'ac_s', 'ac_t'], star.lives, 'with_trusa3');
  if (!tr) return null;
  const supplyRoots = ['ac_r', 'ac_s', 'ac_t'].map(s => uf.find(s));
  const hzOk = checkAcrossAnyTwoPhases(uf, 'hz_1', 'hz_2', star.liveRoots) ||
               checkAcrossAnyTwoPhases(uf, 'hz_1', 'hz_2', supplyRoots);
  if (!hzOk) return null;
  const roots = new Set([...supplyRoots, ...star.liveRoots, star.neutralRoot]);
  return {
    roots,
    notes: ['Conexiuni echivalente valide pentru GI la rețea (400 Vca prin trusa 3~ spre stator Y și Hz între 2 faze).']
  };
}

function verifyMCC1(uf, touched) {
  const allowed = [
    'dc110_p', 'dc110_n', 'dc220_p', 'dc220_n',
    'mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2',
    'r330_1', 'r330_2', 'r1500_1', 'r1500_2', 'k_1', 'k_2',
    'a1_p', 'a1_n', 'a2_p', 'a2_n', 'v_p', 'v_n',
    'tc1_in', 'tc1_out', 'tc1_sig', 'mod_n', 'sc_ch1', 'sc_ch2', 'sc_ch3'
  ];
  if (!checkOnlyAllowedSockets(touched, allowed)) return null;

  const indus = checkSeriesChain(uf, 'dc110_p', 'dc110_n', [
    ['r330_1', 'r330_2'], ['a1_p', 'a1_n'], ['mcc_a1', 'mcc_a2'], ['tc1_in', 'tc1_out']
  ]);
  if (!indus.ok) return null;
  if (!checkParallel(uf, 'k_1', 'k_2', 'r330_1', 'r330_2')) return null;
  if (!checkParallel(uf, 'v_p', 'v_n', 'mcc_a1', 'mcc_a2')) return null;

  const exc = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['a2_p', 'a2_n'], ['mcc_f1', 'mcc_f2'], ['r1500_1', 'r1500_2']
  ]);
  if (!exc.ok) return null;
  if (!areSetsDisjoint(indus.roots, exc.roots)) return null;

  const scope = checkScopeSignals(uf, touched, ['tc1_sig', 'mod_n'], [...indus.roots, ...exc.roots]);
  if (!scope) return null;
  return ['Montaj echivalent electric valid pentru MCC metoda Pasek (ordinea elementelor în serie / polaritate pasivă echivalentă).'];
}

function verifyMCC2(uf, touched) {
  const allowed = [
    'dc220_p', 'dc220_n',
    'vtc_in_p', 'vtc_in_n', 'vtc_out_p', 'vtc_out_n',
    'mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2',
    'rp68_1', 'rp68_2', 'r1500_1', 'r1500_2',
    'a1_p', 'a1_n', 'a2_p', 'a2_n', 'v_p', 'v_n',
    'tc1_in', 'tc1_out', 'tc1_sig', 'tu_1', 'tu_2', 'tu_sig',
    'sc_ch1', 'sc_ch2', 'sc_ch3'
  ];
  if (!checkOnlyAllowedSockets(touched, allowed)) return null;

  // Strict DC polarity into VTC input
  if (!uf.connected('dc220_p', 'vtc_in_p') || !uf.connected('dc220_n', 'vtc_in_n')) return null;

  const indus = checkSeriesChain(uf, 'vtc_out_p', 'vtc_out_n', [
    ['a1_p', 'a1_n'], ['tc1_in', 'tc1_out'], ['mcc_a1', 'mcc_a2'], ['rp68_1', 'rp68_2']
  ]);
  if (!indus.ok) return null;
  if (!checkParallel(uf, 'v_p', 'v_n', 'vtc_out_p', 'vtc_out_n')) return null;
  if (!checkParallel(uf, 'tu_1', 'tu_2', 'vtc_out_p', 'vtc_out_n')) return null;

  const exc = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['mcc_f1', 'mcc_f2'], ['r1500_1', 'r1500_2'], ['a2_p', 'a2_n']
  ]);
  if (!exc.ok) return null;
  if (!areSetsDisjoint(indus.roots, exc.roots)) return null;

  const scope = checkScopeSignals(uf, touched, ['tc1_sig', 'tu_sig'], [...indus.roots, ...exc.roots]);
  if (!scope) return null;
  return ['Montaj echivalent electric valid pentru MCC cu VTC (devoltor).'];
}

function verifyMCC3Sub(uf, touched) {
  const indus = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['rp68_1', 'rp68_2'], ['mcc_a1', 'mcc_a2'], ['tc1_in', 'tc1_out'], ['a1_p', 'a1_n']
  ]);
  if (!indus.ok) return null;
  const exc = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['mcc_f1', 'mcc_f2'], ['r1500_1', 'r1500_2'], ['a2_p', 'a2_n']
  ]);
  if (!exc.ok) return null;
  if (!checkParallel(uf, 'v_p', 'v_n', 'dc220_p', 'dc220_n')) return null;

  const p220 = uf.find('dc220_p'), n220 = uf.find('dc220_n');
  const indMid = new Set([...indus.roots].filter(r => r !== p220 && r !== n220));
  const excMid = new Set([...exc.roots].filter(r => r !== p220 && r !== n220));
  if (!areSetsDisjoint(indMid, excMid)) return null;

  const allRoots = new Set([...indus.roots, ...exc.roots]);
  const scope = checkScopeSignals(uf, touched, ['tc1_sig', ['mod_m', 'mod_n']], [...allRoots]);
  if (!scope) return null;
  return {
    roots: new Set([...allRoots, ...scope.signalRoots]),
    notes: ['Montaj echivalent electric valid pentru MCC în sarcină (ordinea elementelor în serie echivalentă).']
  };
}

function verifyMCC4Sub(uf, touched) {
  const busA = uf.find('v_p');
  const busB = uf.find('v_n');
  if (busA === busB) return null;
  if (!checkParallel(uf, 'k_1', 'k_2', 'v_p', 'v_n')) return null;

  const indus = checkSeriesChain(uf, 'v_p', 'v_n', [['mcc_a1', 'mcc_a2'], ['tc1_in', 'tc1_out']]);
  if (!indus.ok) return null;
  const exc = checkSeriesChain(uf, 'v_p', 'v_n', [['mcc_f1', 'mcc_f2'], ['r1500_1', 'r1500_2'], ['tc2_in', 'tc2_out']]);
  if (!exc.ok) return null;

  const indMid = new Set([...indus.roots].filter(r => r !== busA && r !== busB));
  const excMid = new Set([...exc.roots].filter(r => r !== busA && r !== busB));
  if (!areSetsDisjoint(indMid, excMid)) return null;

  const allRoots = new Set([...indus.roots, ...exc.roots]);
  const scope = checkScopeSignals(uf, touched, ['tc1_sig', 'tc2_sig', ['mod_m', 'mod_n']], [...allRoots]);
  if (!scope) return null;
  return {
    roots: new Set([...allRoots, ...scope.signalRoots]),
    notes: ['Montaj echivalent electric valid pentru GCC autoexcitat derivație.']
  };
}

function verifyMCC5Sub(uf) {
  const s1 = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['rp68_1', 'rp68_2'], ['a1_p', 'a1_n'], ['mcc_a1', 'mcc_a2'], ['mcc_s1_1', 'mcc_s1_2']
  ]);
  const s2 = !s1.ok ? checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['rp68_1', 'rp68_2'], ['a1_p', 'a1_n'], ['mcc_a1', 'mcc_a2'], ['mcc_s2_1', 'mcc_s2_2']
  ]) : { ok: false };
  const chosen = s1.ok ? s1 : (s2.ok ? s2 : null);
  if (!chosen) return null;
  if (!checkParallel(uf, 'v_p', 'v_n', 'dc220_p', 'dc220_n')) return null;
  return {
    roots: chosen.roots,
    usedSerie2: s2.ok,
    notes: s2.ok
      ? ['Montaj echivalent electric valid pentru MCC serie (ai folosit Excitație serie 2, echivalent cu Excitație serie 1).']
      : ['Montaj echivalent electric valid pentru MCC serie (ordinea elementelor în serie echivalentă).']
  };
}

function verifyMCC6Sub(uf) {
  const indus = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['rp68_1', 'rp68_2'], ['a1_p', 'a1_n'], ['mcc_a1', 'mcc_a2']
  ]);
  if (!indus.ok) return null;
  const exc = checkSeriesChain(uf, 'dc220_p', 'dc220_n', [
    ['a2_p', 'a2_n'], ['mcc_f1', 'mcc_f2'], ['r1500_1', 'r1500_2']
  ]);
  if (!exc.ok) return null;
  if (!checkParallel(uf, 'v_p', 'v_n', 'dc220_p', 'dc220_n')) return null;

  const p220 = uf.find('dc220_p'), n220 = uf.find('dc220_n');
  const indMid = new Set([...indus.roots].filter(r => r !== p220 && r !== n220));
  const excMid = new Set([...exc.roots].filter(r => r !== p220 && r !== n220));
  if (!areSetsDisjoint(indMid, excMid)) return null;

  return {
    roots: new Set([...indus.roots, ...exc.roots]),
    notes: ['Montaj echivalent electric valid pentru MCC cu excitație separată.']
  };
}

function verifyTopological(circuit, uf, touched) {
  const id = circuit.id;
  if (id === 'ms_det_reactante') return verifyMS1(uf, touched);
  if (id === 'ms_pornire') return verifyMS2(uf, touched);
  if (id === 'ms_gen_sarcina_half') {
    const allowed = ['dc110_p', 'dc110_n', 'a3_p', 'a3_n', 'ms_ex_p', 'ms_ex_n', 'r330_1', 'r330_2', 'ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2', 'ld_1', 'ld_2', 'ld_3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMS3Sub(uf)?.notes || null;
  }
  if (id === 'ms_motor_gcc_half') {
    const allowed = ['ac_r', 'ac_s', 'ac_t', 'dc110_p', 'dc110_n', 'a3_p', 'a3_n', 'ms_ex_p', 'ms_ex_n', 'r330_1', 'r330_2', 'ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMS4Sub(uf)?.notes || null;
  }
  if (id === 'mi_motor_retea') return verifyMI1(uf, touched);
  if (id === 'mi_gen_autonom_half') {
    const allowed = ['mi_u1', 'mi_v1', 'mi_w1', 'mi_u2', 'mi_v2', 'mi_w2', 'c1_1', 'c1_2', 'c2_1', 'c2_2', 'c3_1', 'c3_2', 'hz_1', 'hz_2', 't3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3', 'ld_1', 'ld_2', 'ld_3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMI2Sub(uf)?.notes || null;
  }
  if (id === 'mi_gen_retea_half') {
    const allowed = ['ac_r', 'ac_s', 'ac_t', 'mi_u1', 'mi_v1', 'mi_w1', 'mi_u2', 'mi_v2', 'mi_w2', 'hz_1', 'hz_2', 't3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMI3Sub(uf)?.notes || null;
  }
  if (id === 'mcc_pasek') return verifyMCC1(uf, touched);
  if (id === 'mcc_vtc') return verifyMCC2(uf, touched);
  if (id === 'mcc_sarcina_half') {
    const allowed = ['dc220_p', 'dc220_n', 'rp68_1', 'rp68_2', 'r1500_1', 'r1500_2', 'a1_p', 'a1_n', 'a2_p', 'a2_n', 'v_p', 'v_n', 'mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2', 'tc1_in', 'tc1_out', 'tc1_sig', 'mod_m', 'mod_n', 'sc_ch1', 'sc_ch2', 'sc_ch3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMCC3Sub(uf, touched)?.notes || null;
  }
  if (id === 'gcc_half') {
    const allowed = ['mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2', 'r1500_1', 'r1500_2', 'k_1', 'k_2', 'v_p', 'v_n', 'tc1_in', 'tc1_out', 'tc1_sig', 'tc2_in', 'tc2_out', 'tc2_sig', 'mod_m', 'mod_n', 'sc_ch1', 'sc_ch2', 'sc_ch3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMCC4Sub(uf, touched)?.notes || null;
  }
  if (id === 'mcc_serie_half') {
    const allowed = ['dc220_p', 'dc220_n', 'rp68_1', 'rp68_2', 'a1_p', 'a1_n', 'v_p', 'v_n', 'mcc_a1', 'mcc_a2', 'mcc_s1_1', 'mcc_s1_2', 'mcc_s2_1', 'mcc_s2_2'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    const r = verifyMCC5Sub(uf);
    if (!r) return null;
    if (r.usedSerie2 && (touched.has('mcc_s1_1') || touched.has('mcc_s1_2'))) return null;
    if (!r.usedSerie2 && (touched.has('mcc_s2_1') || touched.has('mcc_s2_2'))) return null;
    return r.notes;
  }
  if (id === 'mcc_antrenare_half') {
    const allowed = ['dc220_p', 'dc220_n', 'rp68_1', 'rp68_2', 'r1500_1', 'r1500_2', 'a1_p', 'a1_n', 'a2_p', 'a2_n', 'v_p', 'v_n', 'mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    return verifyMCC6Sub(uf)?.notes || null;
  }
  if (id === 'mi_gen_autonom_full') {
    const allowed = ['dc220_p', 'dc220_n', 'rp68_1', 'rp68_2', 'r1500_1', 'r1500_2', 'a1_p', 'a1_n', 'a2_p', 'a2_n', 'v_p', 'v_n', 'mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2', 'mi_u1', 'mi_v1', 'mi_w1', 'mi_u2', 'mi_v2', 'mi_w2', 'c1_1', 'c1_2', 'c2_1', 'c2_2', 'c3_1', 'c3_2', 'hz_1', 'hz_2', 't3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3', 'ld_1', 'ld_2', 'ld_3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    const a = verifyMCC6Sub(uf), b = verifyMI2Sub(uf);
    if (!a || !b || !areSetsDisjoint(a.roots, b.roots)) return null;
    return [...a.notes, ...b.notes];
  }
  if (id === 'mi_gen_retea_full') {
    const allowed = ['dc220_p', 'dc220_n', 'rp68_1', 'rp68_2', 'a1_p', 'a1_n', 'v_p', 'v_n', 'mcc_a1', 'mcc_a2', 'mcc_s1_1', 'mcc_s1_2', 'mcc_s2_1', 'mcc_s2_2', 'ac_r', 'ac_s', 'ac_t', 'mi_u1', 'mi_v1', 'mi_w1', 'mi_u2', 'mi_v2', 'mi_w2', 'hz_1', 'hz_2', 't3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    const a = verifyMCC5Sub(uf), b = verifyMI3Sub(uf);
    if (!a || !b || !areSetsDisjoint(a.roots, b.roots)) return null;
    if (a.usedSerie2 && (touched.has('mcc_s1_1') || touched.has('mcc_s1_2'))) return null;
    if (!a.usedSerie2 && (touched.has('mcc_s2_1') || touched.has('mcc_s2_2'))) return null;
    return [...a.notes, ...b.notes];
  }
  if (id === 'mcc_sarcina_full') {
    const allowed = ['dc220_p', 'dc220_n', 'rp68_1', 'rp68_2', 'r1500_1', 'r1500_2', 'a1_p', 'a1_n', 'a2_p', 'a2_n', 'v_p', 'v_n', 'mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2', 'tc1_in', 'tc1_out', 'tc1_sig', 'mod_m', 'mod_n', 'sc_ch1', 'sc_ch2', 'sc_ch3', 'dc110_p', 'dc110_n', 'a3_p', 'a3_n', 'ms_ex_p', 'ms_ex_n', 'r330_1', 'r330_2', 'ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2', 'ld_1', 'ld_2', 'ld_3'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    const a = verifyMCC3Sub(uf, touched), b = verifyMS3Sub(uf);
    if (!a || !b || !areSetsDisjoint(a.roots, b.roots)) return null;
    return [...a.notes, ...b.notes];
  }
  if (id === 'gcc_full') {
    const allowed = ['mcc_a1', 'mcc_a2', 'mcc_f1', 'mcc_f2', 'r1500_1', 'r1500_2', 'k_1', 'k_2', 'v_p', 'v_n', 'tc1_in', 'tc1_out', 'tc1_sig', 'tc2_in', 'tc2_out', 'tc2_sig', 'mod_m', 'mod_n', 'sc_ch1', 'sc_ch2', 'sc_ch3', 'ac_r', 'ac_s', 'ac_t', 'dc110_p', 'dc110_n', 'a3_p', 'a3_n', 'ms_ex_p', 'ms_ex_n', 'r330_1', 'r330_2', 'ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2'];
    if (!checkOnlyAllowedSockets(touched, allowed)) return null;
    const a = verifyMCC4Sub(uf, touched), b = verifyMS4Sub(uf);
    if (!a || !b || !areSetsDisjoint(a.roots, b.roots)) return null;
    return [...a.notes, ...b.notes];
  }
  return null;
}

export function validateCircuit(circuit, wires) {
  const hazards = checkHazards(wires);
  const { uf, touched } = buildUF(wires);

  // 1. Canonical check first (preserves exact standard behavior with 0 extra notes)
  const canonical = evaluateNets(circuit.nets, uf, touched, hazards);
  if (canonical.isValid || hazards.length > 0) {
    return canonical;
  }

  // 2. Full topological equivalence check (never bypasses hazards!)
  const equivNotes = verifyTopological(circuit, uf, touched);
  if (equivNotes) {
    return {
      isValid: true,
      hazards: [],
      missing: [],
      shortMerged: [],
      stray: [],
      completedNets: circuit.nets.length,
      totalNets: circuit.nets.length,
      equivalentNotes: equivNotes
    };
  }

  return canonical;
}

export function getNextGuidedStep(circuit, wires) {
  const uf = new UnionFind();
  for (const w of wires) uf.union(w.from, w.to);

  for (let i = 0; i < circuit.steps.length; i++) {
    const step = circuit.steps[i];
    if (!uf.connected(step.from, step.to)) {
      return { index: i, total: circuit.steps.length, step };
    }
  }
  return null;
}
