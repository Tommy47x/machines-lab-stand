// Electrical netlist validator using Union-Find connected components.
// Detects short circuits, ammeter-across-supply hazards, missing nets, and unintended shorts between nets.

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

export function validateCircuit(circuit, wires) {
  const hazards = checkHazards(wires);
  const uf = new UnionFind();
  const touched = new Set();

  for (const w of wires) {
    uf.union(w.from, w.to);
    touched.add(w.from);
    touched.add(w.to);
  }

  const missing = [];
  const shortMerged = [];
  const expectedSockets = new Set();

  // Check each required electrical net is fully connected
  for (const net of circuit.nets) {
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

  // Check no two distinct expected nets are accidentally merged
  for (let i = 0; i < circuit.nets.length; i++) {
    for (let j = i + 1; j < circuit.nets.length; j++) {
      const netA = circuit.nets[i];
      const netB = circuit.nets[j];
      if (uf.connected(netA.nodes[0], netB.nodes[0])) {
        shortMerged.push(`Legătură greșită între „${netA.name}” și „${netB.name}”.`);
      }
    }
  }

  // Check stray sockets connected outside the circuit's expected terminals
  const stray = [];
  for (const s of touched) {
    if (!expectedSockets.has(s)) {
      stray.push(`Bornă nefolosită în această schemă: ${describeSocket(s)}.`);
    }
  }

  const completedNets = circuit.nets.length - missing.length;
  const totalNets = circuit.nets.length;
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
    totalNets
  };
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
