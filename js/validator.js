// Electrical netlist validator using Union-Find connected components.
// Detects short circuits, ammeter-across-supply hazards, missing nets, unintended shorts between nets,
// and safely accepts strictly equivalent physical wirings (star side flip, symmetric 3-phase resistive load
// permutation, and non-polarized passive component terminal swaps).

import { describeSocket } from './modules.js';

class UnionFind {
  constructor() {
    this.parent = new Map();
  }
  find(x) {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root);
    }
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

const AMMETER_PAIRS = [
  { name: 'A1', p: 'a1_p', n: 'a1_n' },
  { name: 'A2', p: 'a2_p', n: 'a2_n' },
  { name: 'A3', p: 'a3_p', n: 'a3_n' }
];

// Truly non-polarized 2-terminal components whose ends (1 <-> 2) are electrically identical.
// DC supplies, VTC, and DC meters are intentionally NOT listed so polarity stays strict.
const SYMMETRIC_PASSIVE_PAIRS = [
  { a: 'rp68_1', b: 'rp68_2', label: 'Reostat Rp 68 Ω' },
  { a: 'r330_1', b: 'r330_2', label: 'Rezistență 330 Ω' },
  { a: 'r1500_1', b: 'r1500_2', label: 'Reostat Rc 1500 Ω' },
  { a: 'k_1', b: 'k_2', label: 'Întrerupător K' },
  { a: 'hz_1', b: 'hz_2', label: 'Frecvențmetru Hz' },
  { a: 'tu_1', b: 'tu_2', label: 'Traductor TU' },
  { a: 'c1_1', b: 'c1_2', label: 'Condensator C1' },
  { a: 'c2_1', b: 'c2_2', label: 'Condensator C2' },
  { a: 'c3_1', b: 'c3_2', label: 'Condensator C3' }
];

const LOAD_PERMS = [
  ['ld_1', 'ld_2', 'ld_3'],
  ['ld_1', 'ld_3', 'ld_2'],
  ['ld_2', 'ld_1', 'ld_3'],
  ['ld_2', 'ld_3', 'ld_1'],
  ['ld_3', 'ld_1', 'ld_2'],
  ['ld_3', 'ld_2', 'ld_1']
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

  // Ammeter has near-zero internal resistance: treat it as a short for hazard detection
  const ufWithMeters = new UnionFind();
  for (const w of wires) ufWithMeters.union(w.from, w.to);
  for (const am of AMMETER_PAIRS) ufWithMeters.union(am.p, am.n);

  for (const pair of SUPPLY_PAIRS) {
    if (!ufDirect.connected(pair.a, pair.b) && ufWithMeters.connected(pair.a, pair.b)) {
      hazards.push(`Pericol! Un ampermetru (rezistență foarte mică) este legat direct în paralel pe sursa ${pair.label}.`);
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

function applySocketMap(nets, map) {
  if (!map || map.size === 0) return nets;
  return nets.map(net => ({
    name: net.name,
    nodes: net.nodes.map(n => map.get(n) || n)
  }));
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

function scoreNets(nets, uf) {
  let score = 0;
  for (const net of nets) {
    const base = net.nodes[0];
    for (let i = 1; i < net.nodes.length; i++) {
      if (uf.connected(base, net.nodes[i])) score++;
    }
  }
  return score;
}

function collectUsedSockets(nets) {
  const used = new Set();
  for (const net of nets) {
    for (const n of net.nodes) used.add(n);
  }
  return used;
}

function hasStarStator(nets, prefix) {
  return nets.some(net =>
    net.nodes.includes(`${prefix}_u2`) &&
    net.nodes.includes(`${prefix}_v2`) &&
    net.nodes.includes(`${prefix}_w2`)
  );
}

function addStatorFlip(map, prefix) {
  map.set(`${prefix}_u1`, `${prefix}_u2`);
  map.set(`${prefix}_u2`, `${prefix}_u1`);
  map.set(`${prefix}_v1`, `${prefix}_v2`);
  map.set(`${prefix}_v2`, `${prefix}_v1`);
  map.set(`${prefix}_w1`, `${prefix}_w2`);
  map.set(`${prefix}_w2`, `${prefix}_w1`);
}

function tryOptimizePassivePairs(baseNets, usedSockets, uf, touched, hazards) {
  const presentPairs = SYMMETRIC_PASSIVE_PAIRS.filter(
    p => usedSockets.has(p.a) && usedSockets.has(p.b)
  );
  if (presentPairs.length === 0) return null;

  let currentNets = baseNets;
  let currentScore = scoreNets(currentNets, uf);
  const swappedLabels = [];

  for (const p of presentPairs) {
    const flipMap = new Map([[p.a, p.b], [p.b, p.a]]);
    const candidateNets = applySocketMap(currentNets, flipMap);
    const candidateScore = scoreNets(candidateNets, uf);
    if (candidateScore > currentScore) {
      currentNets = candidateNets;
      currentScore = candidateScore;
      swappedLabels.push(p.label);
    }
  }

  if (swappedLabels.length === 0) return null;
  const ev = evaluateNets(currentNets, uf, touched, hazards);
  if (ev.isValid) {
    return { ev, swappedLabels };
  }
  return null;
}

export function validateCircuit(circuit, wires) {
  const hazards = checkHazards(wires);
  const { uf, touched } = buildUF(wires);

  // 1. Canonical check first (preserves exact default behavior and zero notes for standard solutions)
  const canonical = evaluateNets(circuit.nets, uf, touched, hazards);
  if (canonical.isValid || hazards.length > 0) {
    return canonical;
  }

  // 2. Try strictly equivalent electrical configurations (never bypasses hazards or polarity rules)
  const used = collectUsedSockets(circuit.nets);
  const flipPrefixes = ['ms', 'mi'].filter(px => hasStarStator(circuit.nets, px));
  const usesLoad3 = used.has('ld_1') && used.has('ld_2') && used.has('ld_3');

  // Generate subsets of stator flips (at most 2^2 = 4 subsets: [], [ms], [mi], [ms, mi])
  const flipSubsets = [[]];
  for (const px of flipPrefixes) {
    const len = flipSubsets.length;
    for (let i = 0; i < len; i++) {
      flipSubsets.push([...flipSubsets[i], px]);
    }
  }

  const loadCandidates = usesLoad3 ? LOAD_PERMS : [null];

  for (const flipped of flipSubsets) {
    for (const loadPerm of loadCandidates) {
      const map = new Map();
      const notes = [];

      if (flipped.length > 0) {
        for (const px of flipped) addStatorFlip(map, px);
        const names = flipped.map(px => (px === 'ms' ? 'MS/GS (U1-V1-W1)' : 'MI (U1-V1-W1)')).join(' și ');
        notes.push(`Ai făcut steaua (Y) pe ${names} în loc de U2-V2-W2 (perfect echivalent electric pe o mașină trifazată simetrică).`);
      }

      const loadPermuted = Boolean(
        loadPerm && (loadPerm[0] !== 'ld_1' || loadPerm[1] !== 'ld_2' || loadPerm[2] !== 'ld_3')
      );
      if (loadPermuted) {
        map.set('ld_1', loadPerm[0]);
        map.set('ld_2', loadPerm[1]);
        map.set('ld_3', loadPerm[2]);
        notes.push('Ai folosit o altă ordine a fazelor către sarcina rezistivă trifazată simetrică (L1, L2, L3).');
      }

      const transformedNets = applySocketMap(circuit.nets, map);

      // Test exact transformed topology
      const directEval = evaluateNets(transformedNets, uf, touched, hazards);
      if (directEval.isValid) {
        directEval.equivalentNotes = notes;
        return directEval;
      }

      // Test symmetric passive terminal flips (1 <-> 2) on top of this topology
      const passiveOpt = tryOptimizePassivePairs(transformedNets, used, uf, touched, hazards);
      if (passiveOpt) {
        passiveOpt.ev.equivalentNotes = [
          ...notes,
          `Ai inversat capetele fără polaritate pentru: ${passiveOpt.swappedLabels.join(', ')}.`
        ];
        return passiveOpt.ev;
      }
    }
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
