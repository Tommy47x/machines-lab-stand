// Stand panel and bench module definitions matching the Modmeca laboratory stand.

export const WIRE_COLORS = [
  { id: 'red', label: 'Roșu', hex: '#C92A2A' },
  { id: 'black', label: 'Negru', hex: '#1E242B' },
  { id: 'green', label: 'Verde', hex: '#237032' },
  { id: 'blue', label: 'Albastru', hex: '#1864AB' },
  { id: 'yellow', label: 'Galben', hex: '#B8860B' }
];

// Socket color presets matching 4mm insulated safety jacks on the stand
export const JACK_COLOR = {
  red: '#C92A2A',
  blue: '#1864AB',
  black: '#1E242B',
  green: '#237032',
  yellow: '#D4A017',
  grey: '#495057'
};

// Every bench equipment module definition.
// Sockets are referenced by globally unique IDs used across circuits and validator.
export const BENCH_MODULES = {
  voltmeter: {
    id: 'voltmeter',
    title: 'Voltmetru',
    badge: 'V',
    kind: 'meter',
    subtitle: 'Paralel cu tensiunea măsurată',
    sockets: [
      { id: 'v_p', label: '+', color: 'red' },
      { id: 'v_n', label: '−', color: 'blue' }
    ]
  },
  ammeter1: {
    id: 'ammeter1',
    title: 'Ampermetru',
    badge: 'A1',
    kind: 'meter',
    subtitle: 'Serie pe circuit',
    sockets: [
      { id: 'a1_p', label: '+', color: 'red' },
      { id: 'a1_n', label: '−', color: 'blue' }
    ]
  },
  ammeter2: {
    id: 'ammeter2',
    title: 'Ampermetru',
    badge: 'A2',
    kind: 'meter',
    subtitle: 'Serie (excitație)',
    sockets: [
      { id: 'a2_p', label: '+', color: 'red' },
      { id: 'a2_n', label: '−', color: 'blue' }
    ]
  },
  ammeter3: {
    id: 'ammeter3',
    title: 'Ampermetru',
    badge: 'A3',
    kind: 'meter',
    subtitle: 'Serie (excitație MS/GS)',
    sockets: [
      { id: 'a3_p', label: '+', color: 'red' },
      { id: 'a3_n', label: '−', color: 'blue' }
    ]
  },
  freq: {
    id: 'freq',
    title: 'Frecvențmetru',
    badge: 'Hz',
    kind: 'meter',
    subtitle: 'Paralel între 2 faze',
    sockets: [
      { id: 'hz_1', label: '1', color: 'black' },
      { id: 'hz_2', label: '2', color: 'red' }
    ]
  },
  rp68: {
    id: 'rp68',
    title: 'Reostat pornire',
    badge: 'Rp 68 Ω',
    kind: 'resistor',
    subtitle: 'Înseriat cu indusul',
    sockets: [
      { id: 'rp68_1', label: '1', color: 'black' },
      { id: 'rp68_2', label: '2', color: 'red' }
    ]
  },
  rp330: {
    id: 'rp330',
    title: 'Rezistență variabilă',
    badge: '330 Ω',
    kind: 'resistor',
    subtitle: 'Rp / Rd / RcG',
    sockets: [
      { id: 'r330_1', label: '1', color: 'black' },
      { id: 'r330_2', label: '2', color: 'red' }
    ]
  },
  rc1500: {
    id: 'rc1500',
    title: 'Reostat câmp',
    badge: 'Rc 1500 Ω',
    kind: 'resistor',
    subtitle: 'Înseriat cu excitația',
    sockets: [
      { id: 'r1500_1', label: '1', color: 'black' },
      { id: 'r1500_2', label: '2', color: 'blue' }
    ]
  },
  sw_k: {
    id: 'sw_k',
    title: 'Întrerupător K',
    badge: 'K',
    kind: 'switch',
    subtitle: 'Comutator unipolar',
    sockets: [
      { id: 'k_1', label: '1', color: 'black' },
      { id: 'k_2', label: '2', color: 'red' }
    ]
  },
  trafo: {
    id: 'trafo',
    title: 'Transformator 3~',
    badge: 'TR',
    kind: 'trafo',
    subtitle: 'Alimentare redusă stator',
    groups: [
      {
        label: 'PRIMAR',
        sockets: [
          { id: 'tr_p1', label: 'A', color: 'black' },
          { id: 'tr_p2', label: 'B', color: 'red' },
          { id: 'tr_p3', label: 'C', color: 'green' }
        ]
      },
      {
        label: 'SECUNDAR',
        sockets: [
          { id: 'tr_s1', label: 'a', color: 'black' },
          { id: 'tr_s2', label: 'b', color: 'red' },
          { id: 'tr_s3', label: 'c', color: 'green' }
        ]
      }
    ]
  },
  chauvin_react: {
    id: 'chauvin_react',
    title: 'Chauvin Arnoux C.A 8335',
    badge: 'W / A / V',
    kind: 'chauvin',
    subtitle: 'Trusă analiză rețea (bifazat)',
    groups: [
      {
        label: 'CURENT (Clești / Serie)',
        sockets: [
          { id: 'ca_i1_in', label: 'I1 IN', color: 'black' },
          { id: 'ca_i1_out', label: 'I1 OUT', color: 'black' },
          { id: 'ca_i2_in', label: 'I2 IN', color: 'red' },
          { id: 'ca_i2_out', label: 'I2 OUT', color: 'red' }
        ]
      },
      {
        label: 'TENSIUNE',
        sockets: [
          { id: 'ca_v1', label: 'V1', color: 'black' },
          { id: 'ca_v2', label: 'V2', color: 'red' }
        ]
      }
    ]
  },
  trusa3: {
    id: 'trusa3',
    title: 'Trusă măsură 3~',
    badge: 'CA 8335',
    kind: 'chauvin',
    subtitle: 'Măsură putere, curent și tensiune',
    groups: [
      {
        label: 'INTRARE',
        sockets: [
          { id: 't3_in1', label: 'L1', color: 'black' },
          { id: 't3_in2', label: 'L2', color: 'red' },
          { id: 't3_in3', label: 'L3', color: 'green' }
        ]
      },
      {
        label: 'IEȘIRE',
        sockets: [
          { id: 't3_out1', label: 'U', color: 'black' },
          { id: 't3_out2', label: 'V', color: 'red' },
          { id: 't3_out3', label: 'W', color: 'green' }
        ]
      }
    ]
  },
  caps: {
    id: 'caps',
    title: 'Baterie condensatoare',
    badge: '3 × C',
    kind: 'caps',
    subtitle: 'Conexiune triunghi (Δ)',
    groups: [
      {
        label: 'C1',
        sockets: [
          { id: 'c1_1', label: '1', color: 'black' },
          { id: 'c1_2', label: '2', color: 'black' }
        ]
      },
      {
        label: 'C2',
        sockets: [
          { id: 'c2_1', label: '1', color: 'red' },
          { id: 'c2_2', label: '2', color: 'red' }
        ]
      },
      {
        label: 'C3',
        sockets: [
          { id: 'c3_1', label: '1', color: 'green' },
          { id: 'c3_2', label: '2', color: 'green' }
        ]
      }
    ]
  },
  load3: {
    id: 'load3',
    title: 'Sarcină rezistivă 3~',
    badge: 'R var',
    kind: 'load',
    subtitle: 'Trifazată variabilă',
    sockets: [
      { id: 'ld_1', label: 'L1', color: 'black' },
      { id: 'ld_2', label: 'L2', color: 'red' },
      { id: 'ld_3', label: 'L3', color: 'green' }
    ]
  },
  vtc: {
    id: 'vtc',
    title: 'VTC (devoltor)',
    badge: 'VTC',
    kind: 'vtc',
    subtitle: 'Regulator tensiune CC',
    groups: [
      {
        label: 'INTRARE',
        sockets: [
          { id: 'vtc_in_p', label: '+', color: 'red' },
          { id: 'vtc_in_n', label: '−', color: 'blue' }
        ]
      },
      {
        label: 'IEȘIRE',
        sockets: [
          { id: 'vtc_out_p', label: '+', color: 'red' },
          { id: 'vtc_out_n', label: '−', color: 'blue' }
        ]
      }
    ]
  },
  tc1: {
    id: 'tc1',
    title: 'Traductor curent',
    badge: 'TC1',
    kind: 'sensor',
    subtitle: 'Clește curent în serie',
    sockets: [
      { id: 'tc1_in', label: 'IN', color: 'black' },
      { id: 'tc1_out', label: 'OUT', color: 'black' },
      { id: 'tc1_sig', label: 'OUT V', color: 'yellow' }
    ]
  },
  tc2: {
    id: 'tc2',
    title: 'Traductor curent',
    badge: 'TC2',
    kind: 'sensor',
    subtitle: 'Clește curent excitație',
    sockets: [
      { id: 'tc2_in', label: 'IN', color: 'blue' },
      { id: 'tc2_out', label: 'OUT', color: 'blue' },
      { id: 'tc2_sig', label: 'OUT V', color: 'yellow' }
    ]
  },
  tu: {
    id: 'tu',
    title: 'Traductor tensiune',
    badge: 'TU',
    kind: 'sensor',
    subtitle: 'Paralel cu tensiunea',
    sockets: [
      { id: 'tu_1', label: '1', color: 'red' },
      { id: 'tu_2', label: '2', color: 'blue' },
      { id: 'tu_sig', label: 'OUT V', color: 'yellow' }
    ]
  },
  scope: {
    id: 'scope',
    title: 'Osciloscop cu memorie',
    badge: 'OSC',
    kind: 'scope',
    subtitle: 'Intrări semnal traductoare',
    sockets: [
      { id: 'sc_ch1', label: 'CH1', color: 'yellow' },
      { id: 'sc_ch2', label: 'CH2', color: 'green' },
      { id: 'sc_ch3', label: 'CH3', color: 'blue' }
    ]
  }
};

// Static labels for every socket ID (used in wire list, guided tips, and screen reader labels).
export const SOCKET_META = {
  // Alimentare
  ac_r: { panel: 'Alimentare 400 Vca', label: 'R' },
  ac_s: { panel: 'Alimentare 400 Vca', label: 'S' },
  ac_t: { panel: 'Alimentare 400 Vca', label: 'T' },
  ac_n: { panel: 'Alimentare 400 Vca', label: 'N' },
  dc220_p: { panel: 'Alimentare 220 Vcc', label: '+' },
  dc220_n: { panel: 'Alimentare 220 Vcc', label: '−' },
  dc110_p: { panel: 'Alimentare 110 Vcc', label: '+' },
  dc110_n: { panel: 'Alimentare 110 Vcc', label: '−' },

  // Masina Sincrona (panel markings matching the real stand)
  ms_ex_p: { panel: 'MS Excitație', label: 'stânga (albastru)' },
  ms_ex_n: { panel: 'MS Excitație', label: 'dreapta (albastru)' },
  ms_u1: { panel: 'MS Stator', label: 'U1' },
  ms_v1: { panel: 'MS Stator', label: 'V1' },
  ms_w1: { panel: 'MS Stator', label: 'W1' },
  ms_w2: { panel: 'MS Stator', label: 'W2' },
  ms_u2: { panel: 'MS Stator', label: 'U2' },
  ms_v2: { panel: 'MS Stator', label: 'V2' },

  // Masina Asincrona
  mi_u1: { panel: 'MI Stator', label: 'U1' },
  mi_v1: { panel: 'MI Stator', label: 'V1' },
  mi_w1: { panel: 'MI Stator', label: 'W1' },
  mi_w2: { panel: 'MI Stator', label: 'W2' },
  mi_u2: { panel: 'MI Stator', label: 'U2' },
  mi_v2: { panel: 'MI Stator', label: 'V2' },

  // Masina de Curent Continuu (panel markings matching the real stand: red left, blue right)
  mcc_a1: { panel: 'MCC Indus', label: '+ (roșu)' },
  mcc_a2: { panel: 'MCC Indus', label: '− (albastru)' },
  mcc_f1: { panel: 'MCC Excitație paralel', label: '+ (roșu)' },
  mcc_f2: { panel: 'MCC Excitație paralel', label: '− (albastru)' },
  mcc_s1_1: { panel: 'MCC Excitație serie 1', label: '+ (roșu)' },
  mcc_s1_2: { panel: 'MCC Excitație serie 1', label: '− (albastru)' },
  mcc_s2_1: { panel: 'MCC Excitație serie 2', label: '+ (roșu)' },
  mcc_s2_2: { panel: 'MCC Excitație serie 2', label: '− (albastru)' },

  // Modmeca
  mod_n: { panel: 'Modmeca', label: 'Turație (n)' },
  mod_m: { panel: 'Modmeca', label: 'Cuplu (M)' },

  // Bench equipment
  v_p: { panel: 'Voltmetru V', label: '+' },
  v_n: { panel: 'Voltmetru V', label: '−' },
  a1_p: { panel: 'Ampermetru A1', label: '+' },
  a1_n: { panel: 'Ampermetru A1', label: '−' },
  a2_p: { panel: 'Ampermetru A2', label: '+' },
  a2_n: { panel: 'Ampermetru A2', label: '−' },
  a3_p: { panel: 'Ampermetru A3', label: '+' },
  a3_n: { panel: 'Ampermetru A3', label: '−' },
  hz_1: { panel: 'Frecvențmetru Hz', label: '1' },
  hz_2: { panel: 'Frecvențmetru Hz', label: '2' },
  rp68_1: { panel: 'Reostat Rp 68 Ω', label: '1' },
  rp68_2: { panel: 'Reostat Rp 68 Ω', label: '2' },
  r330_1: { panel: 'Rezistență 330 Ω', label: '1' },
  r330_2: { panel: 'Rezistență 330 Ω', label: '2' },
  r1500_1: { panel: 'Reostat Rc 1500 Ω', label: '1' },
  r1500_2: { panel: 'Reostat Rc 1500 Ω', label: '2' },
  k_1: { panel: 'Întrerupător K', label: '1' },
  k_2: { panel: 'Întrerupător K', label: '2' },
  tr_p1: { panel: 'Transformator Primar', label: 'A' },
  tr_p2: { panel: 'Transformator Primar', label: 'B' },
  tr_p3: { panel: 'Transformator Primar', label: 'C' },
  tr_s1: { panel: 'Transformator Secundar', label: 'a' },
  tr_s2: { panel: 'Transformator Secundar', label: 'b' },
  tr_s3: { panel: 'Transformator Secundar', label: 'c' },
  ca_i1_in: { panel: 'Chauvin Arnoux', label: 'I1 IN' },
  ca_i1_out: { panel: 'Chauvin Arnoux', label: 'I1 OUT' },
  ca_i2_in: { panel: 'Chauvin Arnoux', label: 'I2 IN' },
  ca_i2_out: { panel: 'Chauvin Arnoux', label: 'I2 OUT' },
  ca_v1: { panel: 'Chauvin Arnoux', label: 'V1' },
  ca_v2: { panel: 'Chauvin Arnoux', label: 'V2' },
  t3_in1: { panel: 'Trusă măsură 3~ IN', label: 'L1' },
  t3_in2: { panel: 'Trusă măsură 3~ IN', label: 'L2' },
  t3_in3: { panel: 'Trusă măsură 3~ IN', label: 'L3' },
  t3_out1: { panel: 'Trusă măsură 3~ OUT', label: 'U' },
  t3_out2: { panel: 'Trusă măsură 3~ OUT', label: 'V' },
  t3_out3: { panel: 'Trusă măsură 3~ OUT', label: 'W' },
  c1_1: { panel: 'Condensator C1', label: '1' },
  c1_2: { panel: 'Condensator C1', label: '2' },
  c2_1: { panel: 'Condensator C2', label: '1' },
  c2_2: { panel: 'Condensator C2', label: '2' },
  c3_1: { panel: 'Condensator C3', label: '1' },
  c3_2: { panel: 'Condensator C3', label: '2' },
  ld_1: { panel: 'Sarcină rezistivă 3~', label: 'L1' },
  ld_2: { panel: 'Sarcină rezistivă 3~', label: 'L2' },
  ld_3: { panel: 'Sarcină rezistivă 3~', label: 'L3' },
  vtc_in_p: { panel: 'VTC Intrare', label: '+' },
  vtc_in_n: { panel: 'VTC Intrare', label: '−' },
  vtc_out_p: { panel: 'VTC Ieșire', label: '+' },
  vtc_out_n: { panel: 'VTC Ieșire', label: '−' },
  tc1_in: { panel: 'Traductor TC1', label: 'IN' },
  tc1_out: { panel: 'Traductor TC1', label: 'OUT' },
  tc1_sig: { panel: 'Traductor TC1', label: 'OUT V' },
  tc2_in: { panel: 'Traductor TC2', label: 'IN' },
  tc2_out: { panel: 'Traductor TC2', label: 'OUT' },
  tc2_sig: { panel: 'Traductor TC2', label: 'OUT V' },
  tu_1: { panel: 'Traductor TU', label: '1' },
  tu_2: { panel: 'Traductor TU', label: '2' },
  tu_sig: { panel: 'Traductor TU', label: 'OUT V' },
  sc_ch1: { panel: 'Osciloscop', label: 'CH1' },
  sc_ch2: { panel: 'Osciloscop', label: 'CH2' },
  sc_ch3: { panel: 'Osciloscop', label: 'CH3' }
};

export function describeSocket(id) {
  const meta = SOCKET_META[id];
  if (!meta) return id;
  return `${meta.panel}: ${meta.label}`;
}
