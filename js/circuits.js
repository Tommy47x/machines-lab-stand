// All 9 reference lab schematics plus single-machine exam halves (17 exercises total).
// Simulated readings are explicitly marked in the UI as approximate educational values.

export const CIRCUITS = [
  // ===================== MAȘINA SINCRONĂ (MS) =====================
  {
    id: 'ms_det_reactante',
    code: 'MS-1',
    category: 'MS',
    title: 'MS determinare reactanțe (Xd, Xq)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/ms_det_reactante.png',
    refLabel: 'MS det reactante.png',
    description: 'Alimentare bifazată a statorului (conexiune stea Y) printr-un transformator 3~, măsurare cu trusa Chauvin Arnoux și rotor scurtcircuitat prin ampermetru.',
    supplies: ['400vca'],
    machinePanels: ['ms'],
    benchModules: ['trafo', 'chauvin_react', 'ammeter1'],
    notes: 'Exact montajul din fotografia standului. Confirmare din LPL 8 (L5_merged, Dalton-Cameron): rotorul este blocat, excitația scurtcircuitată prin ampermetru, statorul în stea (Y) fără nul, alimentat succesiv pe două faze (A-B, B-C, C-A) astfel încât I stator ≤ 50% In (max 0.875 A). W1 rămâne liberă.',
    simReadings: {
      rpm: 1492,
      torque: '0.4',
      meters: [
        { label: 'Chauvin Arnoux V1-V2', value: '138 Vca' },
        { label: 'Chauvin Arnoux I1 / I2', value: '1.15 A' },
        { label: 'Ampermetru A1 (rotor)', value: '0.18 A' }
      ]
    },
    steps: [
      { from: 'ac_r', to: 'tr_p1', color: 'black', hint: 'Faza R (400 Vca) la borna A din primarul transformatorului.' },
      { from: 'ac_s', to: 'tr_p2', color: 'red', hint: 'Faza S (400 Vca) la borna B din primarul transformatorului.' },
      { from: 'ac_t', to: 'tr_p3', color: 'green', hint: 'Faza T (400 Vca) la borna C din primarul transformatorului.' },
      { from: 'tr_s1', to: 'ca_i1_in', color: 'black', hint: 'Ieșirea a (secundar) la intrarea de curent I1 IN a trusei Chauvin Arnoux.' },
      { from: 'ca_i1_out', to: 'ms_u1', color: 'black', hint: 'Ieșirea I1 OUT la borna U1 a statorului mașinii sincrone.' },
      { from: 'tr_s2', to: 'ca_i2_in', color: 'red', hint: 'Ieșirea b (secundar) la intrarea de curent I2 IN a trusei.' },
      { from: 'ca_i2_out', to: 'ms_v1', color: 'red', hint: 'Ieșirea I2 OUT la borna V1 a statorului (W1 rămâne liberă).' },
      { from: 'ca_v1', to: 'ms_u1', color: 'black', hint: 'Sonda de tensiune V1 în paralel pe borna U1 a statorului.' },
      { from: 'ca_v2', to: 'ms_v1', color: 'red', hint: 'Sonda de tensiune V2 în paralel pe borna V1 a statorului.' },
      { from: 'ms_u2', to: 'ms_v2', color: 'yellow', hint: 'Punte pentru conexiunea stea (Y): leagă U2 la V2.' },
      { from: 'ms_v2', to: 'ms_w2', color: 'yellow', hint: 'Completează punctul neutru stea (Y): leagă V2 la W2.' },
      { from: 'ms_ex_p', to: 'a1_p', color: 'blue', hint: 'Scurtcircuitează rotorul prin ampermetru: E+ la A1 (+).' },
      { from: 'a1_n', to: 'ms_ex_n', color: 'blue', hint: 'Închide circuitul rotorului: A1 (−) la E−.' }
    ],
    nets: [
      { name: 'Faza R -> Primar A', nodes: ['ac_r', 'tr_p1'] },
      { name: 'Faza S -> Primar B', nodes: ['ac_s', 'tr_p2'] },
      { name: 'Faza T -> Primar C', nodes: ['ac_t', 'tr_p3'] },
      { name: 'Secundar a -> CA I1 IN', nodes: ['tr_s1', 'ca_i1_in'] },
      { name: 'CA I1 OUT / V1 -> Stator U1', nodes: ['ca_i1_out', 'ms_u1', 'ca_v1'] },
      { name: 'Secundar b -> CA I2 IN', nodes: ['tr_s2', 'ca_i2_in'] },
      { name: 'CA I2 OUT / V2 -> Stator V1', nodes: ['ca_i2_out', 'ms_v1', 'ca_v2'] },
      { name: 'Conexiune stea stator (U2-V2-W2)', nodes: ['ms_u2', 'ms_v2', 'ms_w2'] },
      { name: 'Rotor E+ -> A1 (+)', nodes: ['ms_ex_p', 'a1_p'] },
      { name: 'Rotor E− -> A1 (−)', nodes: ['a1_n', 'ms_ex_n'] }
    ]
  },

  {
    id: 'ms_pornire',
    code: 'MS-2',
    category: 'MS',
    title: 'MS pornire în asincron',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/ms_pornire.png',
    refLabel: 'MS_pornire.png',
    description: 'Statorul legat la 400 Vca prin traductorul de curent TC1, rotorul închis pe rezistența de descărcare 330 Ω cu ampermetru și voltmetru, semnal spre osciloscop.',
    supplies: ['400vca'],
    machinePanels: ['ms', 'modmeca'],
    benchModules: ['rp330', 'ammeter1', 'voltmeter', 'tc1', 'scope'],
    notes: 'Confirmare din LPL 9 (L5_1): statorul este în conexiune stea (Y) fără nul. La pornire rezistența din circuitul rotoric se pune la valoare maximă, se scade treptat, apoi se comută excitația pe sursa de CC.',
    simReadings: {
      rpm: 1475,
      torque: '1.2',
      meters: [
        { label: 'Voltmetru V (rotor)', value: '42 Vca' },
        { label: 'Ampermetru A1 (rotor)', value: '0.13 A' },
        { label: 'Osciloscop CH1 (TC1)', value: 'I pornire' }
      ]
    },
    steps: [
      { from: 'ac_r', to: 'ms_u1', color: 'black', hint: 'Faza R (400 Vca) la borna U1 a statorului MS.' },
      { from: 'ac_s', to: 'ms_v1', color: 'red', hint: 'Faza S (400 Vca) la borna V1 a statorului MS.' },
      { from: 'ac_t', to: 'tc1_in', color: 'green', hint: 'Faza T trece prin traductorul de curent TC1: T la TC1 IN.' },
      { from: 'tc1_out', to: 'ms_w1', color: 'green', hint: 'Ieșirea TC1 OUT la borna W1 a statorului MS.' },
      { from: 'ms_u2', to: 'ms_v2', color: 'yellow', hint: 'Stea (Y) pe stator: leagă U2 la V2.' },
      { from: 'ms_v2', to: 'ms_w2', color: 'yellow', hint: 'Stea (Y) pe stator: leagă V2 la W2.' },
      { from: 'ms_ex_p', to: 'a1_p', color: 'blue', hint: 'Circuit rotor: E+ la ampermetrul A1 (+).' },
      { from: 'a1_n', to: 'r330_1', color: 'blue', hint: 'A1 (−) la rezistența de descărcare 330 Ω (borna 1).' },
      { from: 'r330_2', to: 'ms_ex_n', color: 'blue', hint: 'Rezistența 330 Ω (borna 2) înapoi la E−.' },
      { from: 'v_p', to: 'ms_ex_p', color: 'red', hint: 'Voltmetru în paralel pe rotor: V (+) la E+.' },
      { from: 'v_n', to: 'ms_ex_n', color: 'blue', hint: 'Voltmetru în paralel pe rotor: V (−) la E−.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'Semnalul traductorului de curent TC1 la Osciloscop CH1.' },
      { from: 'mod_n', to: 'sc_ch2', color: 'green', hint: 'Semnalul de turație/cuplu de la Modmeca la Osciloscop CH2.' }
    ],
    nets: [
      { name: 'Faza R -> MS U1', nodes: ['ac_r', 'ms_u1'] },
      { name: 'Faza S -> MS V1', nodes: ['ac_s', 'ms_v1'] },
      { name: 'Faza T -> TC1 IN', nodes: ['ac_t', 'tc1_in'] },
      { name: 'TC1 OUT -> MS W1', nodes: ['tc1_out', 'ms_w1'] },
      { name: 'Conexiune stea stator (U2-V2-W2)', nodes: ['ms_u2', 'ms_v2', 'ms_w2'] },
      { name: 'Rotor E+ / V+ -> A1 (+)', nodes: ['ms_ex_p', 'v_p', 'a1_p'] },
      { name: 'A1 (−) -> 330 Ω (1)', nodes: ['a1_n', 'r330_1'] },
      { name: '330 Ω (2) -> Rotor E− / V−', nodes: ['r330_2', 'ms_ex_n', 'v_n'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal Modmeca -> CH2', nodes: ['mod_n', 'sc_ch2'] }
    ]
  },

  {
    id: 'ms_gen_sarcina_half',
    code: 'MS-3',
    category: 'MS',
    title: 'GS în sarcină (jumătatea GS din MCC_sarcina)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mcc_sarcina.png',
    refLabel: 'MCC_sarcina.png',
    description: 'Doar partea de generator sincron din schema MCC_sarcina: excitația rotorului la 110 Vcc prin A3 și RcG = 330 Ω, statorul (Y) legat la sarcina rezistivă 3~.',
    supplies: ['110vcc'],
    machinePanels: ['ms'],
    benchModules: ['ammeter3', 'rp330', 'load3'],
    notes: 'La examen primești doar această jumătate cu GS. Mașina este antrenată mecanic de pe arbore.',
    simReadings: {
      rpm: 1500,
      torque: '3.1',
      meters: [
        { label: 'Ampermetru A3 (excitație)', value: '0.33 A' },
        { label: 'Sarcină rezistivă', value: '3 faze active' }
      ]
    },
    steps: [
      { from: 'dc110_p', to: 'a3_p', color: 'red', hint: 'Excitație GS: borna + (110 Vcc) la ampermetrul A3 (+).' },
      { from: 'a3_n', to: 'ms_ex_p', color: 'red', hint: 'Ieșirea A3 (−) la excitația rotorului E+.' },
      { from: 'ms_ex_n', to: 'r330_1', color: 'blue', hint: 'Excitația E− la reostatul RcG (330 Ω, borna 1).' },
      { from: 'r330_2', to: 'dc110_n', color: 'blue', hint: 'RcG (borna 2) la borna − (110 Vcc).' },
      { from: 'ms_u2', to: 'ms_v2', color: 'yellow', hint: 'Conexiune stea (Y) pe stator: U2 la V2.' },
      { from: 'ms_v2', to: 'ms_w2', color: 'yellow', hint: 'Conexiune stea (Y) pe stator: V2 la W2.' },
      { from: 'ms_u1', to: 'ld_1', color: 'black', hint: 'Ieșirea U1 a GS la sarcina rezistivă L1.' },
      { from: 'ms_v1', to: 'ld_2', color: 'red', hint: 'Ieșirea V1 a GS la sarcina rezistivă L2.' },
      { from: 'ms_w1', to: 'ld_3', color: 'green', hint: 'Ieșirea W1 a GS la sarcina rezistivă L3.' }
    ],
    nets: [
      { name: '+110 Vcc -> A3 (+)', nodes: ['dc110_p', 'a3_p'] },
      { name: 'A3 (−) -> MS E+', nodes: ['a3_n', 'ms_ex_p'] },
      { name: 'MS E− -> RcG 330 Ω (1)', nodes: ['ms_ex_n', 'r330_1'] },
      { name: 'RcG 330 Ω (2) -> −110 Vcc', nodes: ['r330_2', 'dc110_n'] },
      { name: 'Stea stator (U2-V2-W2)', nodes: ['ms_u2', 'ms_v2', 'ms_w2'] },
      { name: 'Stator U1 -> Sarcină L1', nodes: ['ms_u1', 'ld_1'] },
      { name: 'Stator V1 -> Sarcină L2', nodes: ['ms_v1', 'ld_2'] },
      { name: 'Stator W1 -> Sarcină L3', nodes: ['ms_w1', 'ld_3'] }
    ]
  },

  {
    id: 'ms_motor_gcc_half',
    code: 'MS-4',
    category: 'MS',
    title: 'MS motor de antrenare (jumătatea MS din GCC)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/gcc.png',
    refLabel: 'GCC.png',
    description: 'Doar jumătatea de motor sincron din schema GCC: statorul în stea (Y) la 400 Vca, excitația rotorului la 110 Vcc prin A3 și RcM = 330 Ω.',
    supplies: ['400vca', '110vcc'],
    machinePanels: ['ms'],
    benchModules: ['ammeter3', 'rp330'],
    notes: 'Reține separația surselor: 400 Vca pe stator, 110 Vcc pe excitație rotor.',
    simReadings: {
      rpm: 1500,
      torque: '2.4',
      meters: [
        { label: 'Ampermetru A3 (excitație)', value: '0.35 A' }
      ]
    },
    steps: [
      { from: 'ac_r', to: 'ms_u1', color: 'black', hint: 'Faza R (400 Vca) la borna U1 a statorului MS.' },
      { from: 'ac_s', to: 'ms_v1', color: 'red', hint: 'Faza S (400 Vca) la borna V1 a statorului MS.' },
      { from: 'ac_t', to: 'ms_w1', color: 'green', hint: 'Faza T (400 Vca) la borna W1 a statorului MS.' },
      { from: 'ms_u2', to: 'ms_v2', color: 'yellow', hint: 'Stea (Y) stator: U2 la V2.' },
      { from: 'ms_v2', to: 'ms_w2', color: 'yellow', hint: 'Stea (Y) stator: V2 la W2.' },
      { from: 'dc110_p', to: 'a3_p', color: 'red', hint: '+110 Vcc la ampermetrul A3 (+).' },
      { from: 'a3_n', to: 'ms_ex_p', color: 'red', hint: 'A3 (−) la excitația rotorului E+.' },
      { from: 'ms_ex_n', to: 'r330_1', color: 'blue', hint: 'Excitația E− la reostatul RcM (330 Ω, borna 1).' },
      { from: 'r330_2', to: 'dc110_n', color: 'blue', hint: 'RcM (borna 2) la −110 Vcc.' }
    ],
    nets: [
      { name: 'R -> MS U1', nodes: ['ac_r', 'ms_u1'] },
      { name: 'S -> MS V1', nodes: ['ac_s', 'ms_v1'] },
      { name: 'T -> MS W1', nodes: ['ac_t', 'ms_w1'] },
      { name: 'Stea stator (U2-V2-W2)', nodes: ['ms_u2', 'ms_v2', 'ms_w2'] },
      { name: '+110 Vcc -> A3 (+)', nodes: ['dc110_p', 'a3_p'] },
      { name: 'A3 (−) -> MS E+', nodes: ['a3_n', 'ms_ex_p'] },
      { name: 'MS E− -> RcM (1)', nodes: ['ms_ex_n', 'r330_1'] },
      { name: 'RcM (2) -> −110 Vcc', nodes: ['r330_2', 'dc110_n'] }
    ]
  },

  // ===================== MAȘINA DE INDUCȚIE (MI) =====================
  {
    id: 'mi_motor_retea',
    code: 'MI-1',
    category: 'MI',
    title: 'MI motor la rețea (cu traductoare)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mi_motor_retea.png',
    refLabel: 'Masina inductie motor retea.png',
    description: 'Motor asincron trifazat alimentat la 400 Vca, cu traductor de curent pe o fază, traductor de tensiune între două faze și traductor de turație Modmeca spre osciloscop.',
    supplies: ['400vca'],
    machinePanels: ['mi', 'modmeca'],
    benchModules: ['tc1', 'tu', 'scope'],
    notes: 'Confirmare din L3_MI_pornire (p. 48): statorul este în conexiune stea (Y) fără nul. Traductorul de curent intră în serie pe faza R; traductorul de tensiune intră în paralel între R și S.',
    simReadings: {
      rpm: 1468,
      torque: '0.6',
      meters: [
        { label: 'Osciloscop CH1 (TC1)', value: 'I fază R' },
        { label: 'Osciloscop CH2 (TU)', value: 'U linie R-S' },
        { label: 'Osciloscop CH3 (n)', value: '1468 rot/min' }
      ]
    },
    steps: [
      { from: 'ac_r', to: 'tc1_in', color: 'black', hint: 'Faza R (400 Vca) la intrarea traductorului de curent TC1 IN.' },
      { from: 'tc1_out', to: 'mi_u1', color: 'black', hint: 'Ieșirea TC1 OUT la borna U1 a statorului MI.' },
      { from: 'ac_s', to: 'mi_v1', color: 'red', hint: 'Faza S (400 Vca) la borna V1 a statorului MI.' },
      { from: 'ac_t', to: 'mi_w1', color: 'green', hint: 'Faza T (400 Vca) la borna W1 a statorului MI.' },
      { from: 'mi_u2', to: 'mi_v2', color: 'yellow', hint: 'Conexiune stea (Y) pe stator: U2 la V2.' },
      { from: 'mi_v2', to: 'mi_w2', color: 'yellow', hint: 'Conexiune stea (Y) pe stator: V2 la W2.' },
      { from: 'tu_1', to: 'mi_u1', color: 'red', hint: 'Traductorul de tensiune TU (1) pe faza U1.' },
      { from: 'tu_2', to: 'mi_v1', color: 'blue', hint: 'Traductorul de tensiune TU (2) pe faza V1.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'Semnalul TC1 la Osciloscop CH1.' },
      { from: 'tu_sig', to: 'sc_ch2', color: 'green', hint: 'Semnalul TU la Osciloscop CH2.' },
      { from: 'mod_n', to: 'sc_ch3', color: 'blue', hint: 'Semnalul de turație Modmeca la Osciloscop CH3.' }
    ],
    nets: [
      { name: 'Faza R -> TC1 IN', nodes: ['ac_r', 'tc1_in'] },
      { name: 'TC1 OUT / TU 1 -> MI U1', nodes: ['tc1_out', 'mi_u1', 'tu_1'] },
      { name: 'Faza S / TU 2 -> MI V1', nodes: ['ac_s', 'mi_v1', 'tu_2'] },
      { name: 'Faza T -> MI W1', nodes: ['ac_t', 'mi_w1'] },
      { name: 'Stea stator (U2-V2-W2)', nodes: ['mi_u2', 'mi_v2', 'mi_w2'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal TU -> CH2', nodes: ['tu_sig', 'sc_ch2'] },
      { name: 'Semnal Modmeca n -> CH3', nodes: ['mod_n', 'sc_ch3'] }
    ]
  },

  {
    id: 'mi_gen_autonom_half',
    code: 'MI-2',
    category: 'MI',
    title: 'MI generator autonom (jumătatea MI)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mi_gen_autonom.png',
    refLabel: 'Generatorul de inductie_autonom_c.png',
    description: 'Doar partea de generator de inducție autonom: baterie de condensatoare legată în triunghi (Δ), frecvențmetru Hz, trusă de măsură 3~ și sarcină rezistivă variabilă.',
    supplies: [],
    machinePanels: ['mi'],
    benchModules: ['caps', 'freq', 'trusa3', 'load3'],
    notes: 'Confirmare din LPL 7 (L4): autoexcitarea folosește condensatoare în Δ (C > C0, capacitatea critică), iar frecvența se menține constantă din turația motorului de CC. În schița L4 apare și un comutator K2 înaintea sarcinii variabile.',
    simReadings: {
      rpm: 1525,
      torque: '1.8',
      meters: [
        { label: 'Frecvențmetru Hz', value: '49.8 Hz' },
        { label: 'Trusă măsură U', value: '392 Vca' }
      ]
    },
    steps: [
      { from: 'mi_u2', to: 'mi_v2', color: 'yellow', hint: 'Stea (Y) stator MI: U2 la V2.' },
      { from: 'mi_v2', to: 'mi_w2', color: 'yellow', hint: 'Stea (Y) stator MI: V2 la W2.' },
      { from: 'c1_2', to: 'c2_1', color: 'yellow', hint: 'Condensatoare în triunghi (Δ): leagă C1(2) la C2(1).' },
      { from: 'c2_2', to: 'c3_1', color: 'yellow', hint: 'Condensatoare în triunghi (Δ): leagă C2(2) la C3(1).' },
      { from: 'c3_2', to: 'c1_1', color: 'yellow', hint: 'Închide triunghiul (Δ): leagă C3(2) la C1(1).' },
      { from: 'mi_u1', to: 'c1_1', color: 'black', hint: 'Conectează colțul 1 al bateriei Δ la faza U1.' },
      { from: 'mi_v1', to: 'c2_1', color: 'red', hint: 'Conectează colțul 2 al bateriei Δ la faza V1.' },
      { from: 'mi_w1', to: 'c3_1', color: 'green', hint: 'Conectează colțul 3 al bateriei Δ la faza W1.' },
      { from: 'hz_1', to: 'mi_u1', color: 'black', hint: 'Frecvențmetru Hz (1) pe faza U1.' },
      { from: 'hz_2', to: 'mi_v1', color: 'red', hint: 'Frecvențmetru Hz (2) pe faza V1.' },
      { from: 'mi_u1', to: 't3_in1', color: 'black', hint: 'U1 la intrarea trusei de măsură L1.' },
      { from: 'mi_v1', to: 't3_in2', color: 'red', hint: 'V1 la intrarea trusei de măsură L2.' },
      { from: 'mi_w1', to: 't3_in3', color: 'green', hint: 'W1 la intrarea trusei de măsură L3.' },
      { from: 't3_out1', to: 'ld_1', color: 'black', hint: 'Trusa măsură OUT U la sarcina rezistivă L1.' },
      { from: 't3_out2', to: 'ld_2', color: 'red', hint: 'Trusa măsură OUT V la sarcina rezistivă L2.' },
      { from: 't3_out3', to: 'ld_3', color: 'green', hint: 'Trusa măsură OUT W la sarcina rezistivă L3.' }
    ],
    nets: [
      { name: 'Stea stator MI (U2-V2-W2)', nodes: ['mi_u2', 'mi_v2', 'mi_w2'] },
      { name: 'Faza U1 / Δ1 / Hz1 / Trusă L1', nodes: ['mi_u1', 'c1_1', 'c3_2', 'hz_1', 't3_in1'] },
      { name: 'Faza V1 / Δ2 / Hz2 / Trusă L2', nodes: ['mi_v1', 'c2_1', 'c1_2', 'hz_2', 't3_in2'] },
      { name: 'Faza W1 / Δ3 / Trusă L3', nodes: ['mi_w1', 'c3_1', 'c2_2', 't3_in3'] },
      { name: 'Trusă OUT U -> Sarcină L1', nodes: ['t3_out1', 'ld_1'] },
      { name: 'Trusă OUT V -> Sarcină L2', nodes: ['t3_out2', 'ld_2'] },
      { name: 'Trusă OUT W -> Sarcină L3', nodes: ['t3_out3', 'ld_3'] }
    ]
  },

  {
    id: 'mi_gen_retea_half',
    code: 'MI-3',
    category: 'MI',
    title: 'MI generator la rețea (jumătatea MI)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mi_gen_retea.png',
    refLabel: 'Generatorul de inductie_retea_a_b.png',
    description: 'Doar jumătatea de mașină de inducție la rețea: 400 Vca trece prin trusa de măsură 3~ spre statorul MI (Y), cu frecvențmetru Hz între două faze.',
    supplies: ['400vca'],
    machinePanels: ['mi'],
    benchModules: ['trusa3', 'freq'],
    notes: 'Confirmare din LPL 7 (L4): se pornește motorul de CC în același sens cu MI, se conectează MI la rețea și se depășește turația de sincronism (alunecare negativă, regim generator).',
    simReadings: {
      rpm: 1545,
      torque: '−1.9',
      meters: [
        { label: 'Frecvențmetru Hz', value: '50.0 Hz' },
        { label: 'Trusă măsură U', value: '400 Vca' }
      ]
    },
    steps: [
      { from: 'ac_r', to: 't3_in1', color: 'black', hint: 'Faza R (400 Vca) la intrarea trusei L1.' },
      { from: 'ac_s', to: 't3_in2', color: 'red', hint: 'Faza S (400 Vca) la intrarea trusei L2.' },
      { from: 'ac_t', to: 't3_in3', color: 'green', hint: 'Faza T (400 Vca) la intrarea trusei L3.' },
      { from: 't3_out1', to: 'mi_u1', color: 'black', hint: 'Ieșirea trusei U la borna U1 a statorului MI.' },
      { from: 't3_out2', to: 'mi_v1', color: 'red', hint: 'Ieșirea trusei V la borna V1 a statorului MI.' },
      { from: 't3_out3', to: 'mi_w1', color: 'green', hint: 'Ieșirea trusei W la borna W1 a statorului MI.' },
      { from: 'mi_u2', to: 'mi_v2', color: 'yellow', hint: 'Stea (Y) stator MI: U2 la V2.' },
      { from: 'mi_v2', to: 'mi_w2', color: 'yellow', hint: 'Stea (Y) stator MI: V2 la W2.' },
      { from: 'hz_1', to: 'mi_u1', color: 'black', hint: 'Frecvențmetru Hz (1) pe faza U1.' },
      { from: 'hz_2', to: 'mi_v1', color: 'red', hint: 'Frecvențmetru Hz (2) pe faza V1.' }
    ],
    nets: [
      { name: 'R -> Trusă L1', nodes: ['ac_r', 't3_in1'] },
      { name: 'S -> Trusă L2', nodes: ['ac_s', 't3_in2'] },
      { name: 'T -> Trusă L3', nodes: ['ac_t', 't3_in3'] },
      { name: 'Trusă U / Hz1 -> MI U1', nodes: ['t3_out1', 'mi_u1', 'hz_1'] },
      { name: 'Trusă V / Hz2 -> MI V1', nodes: ['t3_out2', 'mi_v1', 'hz_2'] },
      { name: 'Trusă W -> MI W1', nodes: ['t3_out3', 'mi_w1'] },
      { name: 'Stea stator MI (U2-V2-W2)', nodes: ['mi_u2', 'mi_v2', 'mi_w2'] }
    ]
  },

  // ===================== MAȘINA DE CURENT CONTINUU (MCC) =====================
  {
    id: 'mcc_pasek',
    code: 'MCC-1',
    category: 'MCC',
    title: 'MCC metoda Pasek',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mcc_pasek.png',
    refLabel: 'MCC_Pasek.png',
    description: 'Indus alimentat la 110 Vcc prin reostatul Rp = 330 Ω (cu întrerupător K în paralel), ampermetru A1, voltmetru V pe indus și TC1; excitație separată la 220 Vcc prin A2 și Rc = 1500 Ω.',
    supplies: ['110vcc', '220vcc'],
    machinePanels: ['mcc', 'modmeca'],
    benchModules: ['rp330', 'rc1500', 'sw_k', 'ammeter1', 'ammeter2', 'voltmeter', 'tc1', 'scope'],
    notes: 'Atenție la cele două surse: 110 Vcc pe indus și 220 Vcc pe excitația paralel. Procedură din L1 (p. 38): reglezi întâi I_exc nominal; cu K deschis și Rp înseriat închizi Q (Ua0 ≤ 40% Un), apoi închizi brusc K (Ua1 ≤ 50% Un).',
    simReadings: {
      rpm: 890,
      torque: '0.5',
      meters: [
        { label: 'Voltmetru V (indus)', value: '108 Vcc' },
        { label: 'Ampermetru A1 (indus)', value: '0.32 A' },
        { label: 'Ampermetru A2 (excitație)', value: '0.19 A' }
      ]
    },
    steps: [
      { from: 'dc110_p', to: 'r330_1', color: 'red', hint: 'Indus: +110 Vcc la reostatul Rp (330 Ω, borna 1).' },
      { from: 'r330_2', to: 'a1_p', color: 'red', hint: 'Rp (borna 2) la ampermetrul A1 (+).' },
      { from: 'a1_n', to: 'mcc_a1', color: 'red', hint: 'A1 (−) la borna A1 (+) a indusului MCC.' },
      { from: 'k_1', to: 'r330_1', color: 'yellow', hint: 'Întrerupătorul K în paralel pe Rp: K(1) la Rp(1).' },
      { from: 'k_2', to: 'r330_2', color: 'yellow', hint: 'Întrerupătorul K în paralel pe Rp: K(2) la Rp(2).' },
      { from: 'mcc_a2', to: 'tc1_in', color: 'blue', hint: 'Indus A2 (−) la intrarea traductorului de curent TC1 IN.' },
      { from: 'tc1_out', to: 'dc110_n', color: 'blue', hint: 'TC1 OUT la borna −110 Vcc.' },
      { from: 'v_p', to: 'mcc_a1', color: 'red', hint: 'Voltmetru în paralel la bornele indusului: V(+) la A1.' },
      { from: 'v_n', to: 'mcc_a2', color: 'blue', hint: 'Voltmetru în paralel la bornele indusului: V(−) la A2.' },
      { from: 'dc220_p', to: 'a2_p', color: 'red', hint: 'Excitație: +220 Vcc la ampermetrul A2 (+).' },
      { from: 'a2_n', to: 'mcc_f1', color: 'red', hint: 'A2 (−) la borna F1 a excitației paralel.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la reostatul de câmp Rc (1500 Ω, borna 1).' },
      { from: 'r1500_2', to: 'dc220_n', color: 'blue', hint: 'Rc (borna 2) la borna −220 Vcc.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'Semnalul TC1 la Osciloscop CH1.' },
      { from: 'mod_n', to: 'sc_ch2', color: 'green', hint: 'Semnalul de turație Modmeca la Osciloscop CH2.' }
    ],
    nets: [
      { name: '+110 Vcc -> Rp(1) / K(1)', nodes: ['dc110_p', 'r330_1', 'k_1'] },
      { name: 'Rp(2) / K(2) -> A1 (+)', nodes: ['r330_2', 'k_2', 'a1_p'] },
      { name: 'A1 (−) / V+ -> Indus A1', nodes: ['a1_n', 'v_p', 'mcc_a1'] },
      { name: 'Indus A2 / V− -> TC1 IN', nodes: ['mcc_a2', 'v_n', 'tc1_in'] },
      { name: 'TC1 OUT -> −110 Vcc', nodes: ['tc1_out', 'dc110_n'] },
      { name: '+220 Vcc -> A2 (+)', nodes: ['dc220_p', 'a2_p'] },
      { name: 'A2 (−) -> Exc. paralel F1', nodes: ['a2_n', 'mcc_f1'] },
      { name: 'Exc. paralel F2 -> Rc(1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'Rc(2) -> −220 Vcc', nodes: ['r1500_2', 'dc220_n'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal Modmeca n -> CH2', nodes: ['mod_n', 'sc_ch2'] }
    ]
  },

  {
    id: 'mcc_vtc',
    code: 'MCC-2',
    category: 'MCC',
    title: 'MCC cu VTC (devoltor)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mcc_vtc.png',
    refLabel: 'MCC_VTC.png',
    description: 'Alimentare 220 Vcc la intrarea VTC devoltor; ieșirea VTC alimentează indusul prin A1, TC1 și Ri = 68 Ω (cu V și TU în paralel). Excitația paralel la 220 Vcc prin A2 și RcM = 1500 Ω.',
    supplies: ['220vcc'],
    machinePanels: ['mcc'],
    benchModules: ['vtc', 'rp68', 'rc1500', 'ammeter1', 'ammeter2', 'voltmeter', 'tc1', 'tu', 'scope'],
    notes: 'Confirmare din L3_0_MCC_VTC (p. 27–28): întâi se alimentează excitația paralel cu curent nominal (din RcM), apoi se reglează tensiunea indusului prin devoltorul VTC.',
    simReadings: {
      rpm: 1310,
      torque: '0.8',
      meters: [
        { label: 'Voltmetru V (ieșire VTC)', value: '185 Vcc' },
        { label: 'Ampermetru A1 (indus)', value: '1.10 A' },
        { label: 'Ampermetru A2 (excitație)', value: '0.19 A' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'vtc_in_p', color: 'red', hint: '+220 Vcc la intrarea VTC (+).' },
      { from: 'dc220_n', to: 'vtc_in_n', color: 'blue', hint: '−220 Vcc la intrarea VTC (−).' },
      { from: 'vtc_out_p', to: 'a1_p', color: 'red', hint: 'Ieșirea VTC (+) la ampermetrul A1 (+).' },
      { from: 'a1_n', to: 'tc1_in', color: 'red', hint: 'A1 (−) la TC1 IN.' },
      { from: 'tc1_out', to: 'mcc_a1', color: 'red', hint: 'TC1 OUT la borna A1 a indusului MCC.' },
      { from: 'mcc_a2', to: 'rp68_1', color: 'blue', hint: 'Indus A2 la reostatul Ri (68 Ω, borna 1).' },
      { from: 'rp68_2', to: 'vtc_out_n', color: 'blue', hint: 'Ri (68 Ω, borna 2) la ieșirea VTC (−).' },
      { from: 'v_p', to: 'vtc_out_p', color: 'red', hint: 'Voltmetru V (+) la ieșirea VTC (+).' },
      { from: 'v_n', to: 'vtc_out_n', color: 'blue', hint: 'Voltmetru V (−) la ieșirea VTC (−).' },
      { from: 'tu_1', to: 'vtc_out_p', color: 'red', hint: 'Traductor tensiune TU (1) la ieșirea VTC (+).' },
      { from: 'tu_2', to: 'vtc_out_n', color: 'blue', hint: 'Traductor tensiune TU (2) la ieșirea VTC (−).' },
      { from: 'dc220_p', to: 'mcc_f1', color: 'red', hint: 'Excitație paralel: +220 Vcc la borna F1.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la reostatul RcM (1500 Ω, borna 1).' },
      { from: 'r1500_2', to: 'a2_p', color: 'blue', hint: 'RcM (borna 2) la ampermetrul A2 (+).' },
      { from: 'a2_n', to: 'dc220_n', color: 'blue', hint: 'A2 (−) la −220 Vcc.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'Semnalul TC1 la Osciloscop CH1.' },
      { from: 'tu_sig', to: 'sc_ch2', color: 'green', hint: 'Semnalul TU la Osciloscop CH2.' }
    ],
    nets: [
      { name: '+220 Vcc -> VTC IN+ / F1', nodes: ['dc220_p', 'vtc_in_p', 'mcc_f1'] },
      { name: '−220 Vcc -> VTC IN− / A2 (−)', nodes: ['dc220_n', 'vtc_in_n', 'a2_n'] },
      { name: 'VTC OUT+ / V+ / TU1 -> A1 (+)', nodes: ['vtc_out_p', 'v_p', 'tu_1', 'a1_p'] },
      { name: 'A1 (−) -> TC1 IN', nodes: ['a1_n', 'tc1_in'] },
      { name: 'TC1 OUT -> Indus A1', nodes: ['tc1_out', 'mcc_a1'] },
      { name: 'Indus A2 -> Ri 68 Ω (1)', nodes: ['mcc_a2', 'rp68_1'] },
      { name: 'Ri 68 Ω (2) -> VTC OUT− / V− / TU2', nodes: ['rp68_2', 'vtc_out_n', 'v_n', 'tu_2'] },
      { name: 'Exc. paralel F2 -> RcM (1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'RcM (2) -> A2 (+)', nodes: ['r1500_2', 'a2_p'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal TU -> CH2', nodes: ['tu_sig', 'sc_ch2'] }
    ]
  },

  {
    id: 'mcc_sarcina_half',
    code: 'MCC-3',
    category: 'MCC',
    title: 'MCC motor în sarcină (jumătatea MCC)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mcc_sarcina.png',
    refLabel: 'MCC_sarcina.png',
    description: 'Doar partea de motor CC din schema MCC_sarcina: indus la 220 Vcc cu Rp = 68 Ω, A1, TC1 și V; excitație paralel la 220 Vcc cu RcM = 1500 Ω și A2.',
    supplies: ['220vcc'],
    machinePanels: ['mcc', 'modmeca'],
    benchModules: ['rp68', 'rc1500', 'ammeter1', 'ammeter2', 'voltmeter', 'tc1', 'scope'],
    notes: 'Versiune cu o singură mașină pentru testul de laborator. Procedură din L2 (p. 17): întâi se alimentează cu tensiune nominală excitația motorului, apoi indusul (Q1) până la turația de sincronism a GS.',
    simReadings: {
      rpm: 1480,
      torque: '1.6',
      meters: [
        { label: 'Voltmetru V', value: '220 Vcc' },
        { label: 'Ampermetru A1 (indus)', value: '1.45 A' },
        { label: 'Ampermetru A2 (excitație)', value: '0.18 A' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'rp68_1', color: 'red', hint: '+220 Vcc la reostatul de pornire Rp (68 Ω, borna 1).' },
      { from: 'rp68_2', to: 'mcc_a1', color: 'red', hint: 'Rp (borna 2) la indusul A1 (+).' },
      { from: 'mcc_a2', to: 'tc1_in', color: 'blue', hint: 'Indus A2 (−) la TC1 IN.' },
      { from: 'tc1_out', to: 'a1_p', color: 'blue', hint: 'TC1 OUT la ampermetrul A1 (+).' },
      { from: 'a1_n', to: 'dc220_n', color: 'blue', hint: 'A1 (−) la −220 Vcc.' },
      { from: 'v_p', to: 'dc220_p', color: 'red', hint: 'Voltmetru V (+) la +220 Vcc.' },
      { from: 'v_n', to: 'dc220_n', color: 'blue', hint: 'Voltmetru V (−) la −220 Vcc.' },
      { from: 'dc220_p', to: 'mcc_f1', color: 'red', hint: 'Excitație paralel: +220 Vcc la F1.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la reostatul RcM (1500 Ω, borna 1).' },
      { from: 'r1500_2', to: 'a2_p', color: 'blue', hint: 'RcM (borna 2) la ampermetrul A2 (+).' },
      { from: 'a2_n', to: 'dc220_n', color: 'blue', hint: 'A2 (−) la −220 Vcc.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'Semnalul TC1 la Osciloscop CH1.' },
      { from: 'mod_m', to: 'sc_ch2', color: 'green', hint: 'Semnalul de cuplu Modmeca la Osciloscop CH2.' }
    ],
    nets: [
      { name: '+220 Vcc / V+ -> Rp(1) / F1', nodes: ['dc220_p', 'v_p', 'rp68_1', 'mcc_f1'] },
      { name: 'Rp(2) -> Indus A1', nodes: ['rp68_2', 'mcc_a1'] },
      { name: 'Indus A2 -> TC1 IN', nodes: ['mcc_a2', 'tc1_in'] },
      { name: 'TC1 OUT -> A1 (+)', nodes: ['tc1_out', 'a1_p'] },
      { name: 'A1 (−) / A2 (−) / V− -> −220 Vcc', nodes: ['a1_n', 'a2_n', 'v_n', 'dc220_n'] },
      { name: 'Exc. paralel F2 -> RcM(1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'RcM(2) -> A2 (+)', nodes: ['r1500_2', 'a2_p'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal Modmeca M -> CH2', nodes: ['mod_m', 'sc_ch2'] }
    ]
  },

  {
    id: 'gcc_half',
    code: 'MCC-4',
    category: 'MCC',
    title: 'GCC autoexcitat derivație (jumătatea GCC)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/gcc.png',
    refLabel: 'GCC.png',
    description: 'Doar partea de generator de curent continuu autoexcitat derivație din schema GCC: fără sursă CC externă, cu V, întrerupător K, RcG = 1500 Ω și două traductoare de curent (indus și excitație).',
    supplies: [],
    machinePanels: ['mcc', 'modmeca'],
    benchModules: ['rc1500', 'sw_k', 'voltmeter', 'tc1', 'tc2', 'scope'],
    notes: 'GCC se autoexcită (nu se leagă la 220 Vcc!). Confirmare din L2 (p. 8): comutatorul K produce scurtcircuitul brusc la borne; la amorsare K este deschis și din RcG reglezi U0 ≤ 10% Un (aprox. 22 Vcc).',
    simReadings: {
      rpm: 1500,
      torque: '2.2',
      meters: [
        { label: 'Voltmetru V (borne GCC)', value: '215 Vcc' },
        { label: 'Osciloscop CH1 (TC1 indus)', value: 'I indus' },
        { label: 'Osciloscop CH2 (TC2 exc.)', value: 'I exc.' }
      ]
    },
    steps: [
      { from: 'mcc_a1', to: 'tc1_in', color: 'red', hint: 'Bornele indusului: A1 la traductorul de curent TC1 IN.' },
      { from: 'tc1_out', to: 'v_p', color: 'red', hint: 'TC1 OUT la borna + a voltmetrului V.' },
      { from: 'v_p', to: 'k_1', color: 'red', hint: 'Ramura + spre întrerupătorul K (borna 1).' },
      { from: 'v_n', to: 'k_2', color: 'blue', hint: 'Ramura − spre întrerupătorul K (borna 2).' },
      { from: 'v_p', to: 'mcc_f1', color: 'red', hint: 'Autoexcitație derivație: V (+) la borna F1 a excitației paralel.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la reostatul de câmp RcG (1500 Ω, borna 1).' },
      { from: 'r1500_2', to: 'tc2_in', color: 'blue', hint: 'RcG (borna 2) la traductorul TC2 IN (curent excitație).' },
      { from: 'tc2_out', to: 'mcc_a2', color: 'blue', hint: 'TC2 OUT la borna A2 a indusului.' },
      { from: 'v_n', to: 'mcc_a2', color: 'blue', hint: 'Voltmetru V (−) la borna A2 a indusului.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'Semnalul TC1 (curent indus) la Osciloscop CH1.' },
      { from: 'tc2_sig', to: 'sc_ch2', color: 'green', hint: 'Semnalul TC2 (curent excitație) la Osciloscop CH2.' },
      { from: 'mod_m', to: 'sc_ch3', color: 'blue', hint: 'Semnalul de cuplu Modmeca la Osciloscop CH3.' }
    ],
    nets: [
      { name: 'Indus A1 -> TC1 IN', nodes: ['mcc_a1', 'tc1_in'] },
      { name: 'TC1 OUT / V+ / K(1) / F1', nodes: ['tc1_out', 'v_p', 'k_1', 'mcc_f1'] },
      { name: 'F2 -> RcG 1500 Ω (1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'RcG 1500 Ω (2) -> TC2 IN', nodes: ['r1500_2', 'tc2_in'] },
      { name: 'TC2 OUT / V− / K(2) / Indus A2', nodes: ['tc2_out', 'v_n', 'k_2', 'mcc_a2'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal TC2 -> CH2', nodes: ['tc2_sig', 'sc_ch2'] },
      { name: 'Semnal Modmeca M -> CH3', nodes: ['mod_m', 'sc_ch3'] }
    ]
  },

  {
    id: 'mcc_serie_half',
    code: 'MCC-5',
    category: 'MCC',
    title: 'MCC motor serie (jumătatea MCC din GI_retea)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mi_gen_retea.png',
    refLabel: 'Generatorul de inductie_retea_a_b.png',
    description: 'Doar motorul de curent continuu cu conexiune serie: +220 Vcc -> Rp (68 Ω) -> A1 -> Indus -> Excitație Serie 1 -> −220 Vcc, cu voltmetru în paralel la intrare.',
    supplies: ['220vcc'],
    machinePanels: ['mcc'],
    benchModules: ['rp68', 'ammeter1', 'voltmeter'],
    notes: 'Atenție: folosește înfășurarea EXCITAȚIE SERIE 1 (nu excitația paralel!).',
    simReadings: {
      rpm: 1510,
      torque: '1.9',
      meters: [
        { label: 'Voltmetru V', value: '220 Vcc' },
        { label: 'Ampermetru A1', value: '1.65 A' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'rp68_1', color: 'red', hint: '+220 Vcc la reostatul de pornire Rp (68 Ω, borna 1).' },
      { from: 'rp68_2', to: 'a1_p', color: 'red', hint: 'Rp (borna 2) la ampermetrul A1 (+).' },
      { from: 'a1_n', to: 'mcc_a1', color: 'red', hint: 'A1 (−) la borna A1 a indusului.' },
      { from: 'mcc_a2', to: 'mcc_s1_1', color: 'black', hint: 'Înseriază indusul cu excitația serie: A2 la D1.' },
      { from: 'mcc_s1_2', to: 'dc220_n', color: 'blue', hint: 'Ieșirea excitației serie D2 la −220 Vcc.' },
      { from: 'v_p', to: 'dc220_p', color: 'red', hint: 'Voltmetru V (+) la +220 Vcc.' },
      { from: 'v_n', to: 'dc220_n', color: 'blue', hint: 'Voltmetru V (−) la −220 Vcc.' }
    ],
    nets: [
      { name: '+220 Vcc / V+ -> Rp(1)', nodes: ['dc220_p', 'v_p', 'rp68_1'] },
      { name: 'Rp(2) -> A1 (+)', nodes: ['rp68_2', 'a1_p'] },
      { name: 'A1 (−) -> Indus A1', nodes: ['a1_n', 'mcc_a1'] },
      { name: 'Indus A2 -> Exc. serie D1', nodes: ['mcc_a2', 'mcc_s1_1'] },
      { name: 'Exc. serie D2 / V− -> −220 Vcc', nodes: ['mcc_s1_2', 'v_n', 'dc220_n'] }
    ]
  },

  {
    id: 'mcc_antrenare_half',
    code: 'MCC-6',
    category: 'MCC',
    title: 'MCC excitație separată (jumătatea MCC din GI_autonom)',
    modeLabel: '1 mașină',
    isSingleMachine: true,
    refImage: 'assets/mi_gen_autonom.png',
    refLabel: 'Generatorul de inductie_autonom_c.png',
    description: 'Doar partea de motor CC cu excitație separată folosit ca motor de antrenare pentru generatorul autonom: indus cu Rp 68 Ω + A1 + V, excitație paralel cu Rc 1500 Ω + A2.',
    supplies: ['220vcc'],
    machinePanels: ['mcc'],
    benchModules: ['rp68', 'rc1500', 'ammeter1', 'ammeter2', 'voltmeter'],
    notes: 'Versiunea simplă fără osciloscop și traductoare.',
    simReadings: {
      rpm: 1520,
      torque: '1.8',
      meters: [
        { label: 'Voltmetru V', value: '220 Vcc' },
        { label: 'Ampermetru A1 (indus)', value: '1.50 A' },
        { label: 'Ampermetru A2 (excitație)', value: '0.18 A' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'rp68_1', color: 'red', hint: '+220 Vcc la reostatul Rp (68 Ω, borna 1).' },
      { from: 'rp68_2', to: 'a1_p', color: 'red', hint: 'Rp (borna 2) la ampermetrul A1 (+).' },
      { from: 'a1_n', to: 'mcc_a1', color: 'red', hint: 'A1 (−) la borna A1 a indusului.' },
      { from: 'mcc_a2', to: 'dc220_n', color: 'blue', hint: 'Indus A2 la −220 Vcc.' },
      { from: 'v_p', to: 'dc220_p', color: 'red', hint: 'Voltmetru V (+) la +220 Vcc.' },
      { from: 'v_n', to: 'dc220_n', color: 'blue', hint: 'Voltmetru V (−) la −220 Vcc.' },
      { from: 'dc220_p', to: 'a2_p', color: 'red', hint: 'Excitație: +220 Vcc la ampermetrul A2 (+).' },
      { from: 'a2_n', to: 'mcc_f1', color: 'red', hint: 'A2 (−) la borna F1 a excitației paralel.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la reostatul Rc (1500 Ω, borna 1).' },
      { from: 'r1500_2', to: 'dc220_n', color: 'blue', hint: 'Rc (borna 2) la −220 Vcc.' }
    ],
    nets: [
      { name: '+220 Vcc / V+ -> Rp(1) / A2 (+)', nodes: ['dc220_p', 'v_p', 'rp68_1', 'a2_p'] },
      { name: 'Rp(2) -> A1 (+)', nodes: ['rp68_2', 'a1_p'] },
      { name: 'A1 (−) -> Indus A1', nodes: ['a1_n', 'mcc_a1'] },
      { name: 'Indus A2 / V− / Rc(2) -> −220 Vcc', nodes: ['mcc_a2', 'v_n', 'r1500_2', 'dc220_n'] },
      { name: 'A2 (−) -> Exc. paralel F1', nodes: ['a2_n', 'mcc_f1'] },
      { name: 'Exc. paralel F2 -> Rc(1)', nodes: ['mcc_f2', 'r1500_1'] }
    ]
  },

  // ===================== SCHEME COMPLETE (2 MAȘINI) =====================
  {
    id: 'mi_gen_autonom_full',
    code: 'FULL-1',
    category: 'FULL',
    title: 'Generator de inducție autonom (complet, 2 mașini)',
    modeLabel: '2 mașini',
    isSingleMachine: false,
    refImage: 'assets/mi_gen_autonom.png',
    refLabel: 'Generatorul de inductie_autonom_c.png',
    description: 'Montaj complet: motor CC excitație separată (antrenare) + generator de inducție autonom (MI) cu condensatoare în Δ, frecvențmetru, trusă de măsură 3~ și sarcină rezistivă.',
    supplies: ['220vcc'],
    machinePanels: ['mi', 'mcc'],
    benchModules: ['rp68', 'rc1500', 'ammeter1', 'ammeter2', 'voltmeter', 'caps', 'freq', 'trusa3', 'load3'],
    notes: 'Reunire a schemelor MCC-6 și MI-2.',
    simReadings: {
      rpm: 1525,
      torque: '1.8',
      meters: [
        { label: 'Voltmetru V (MCC)', value: '220 Vcc' },
        { label: 'A1 (indus) / A2 (exc.)', value: '1.50 / 0.18 A' },
        { label: 'Frecvențmetru Hz (MI)', value: '49.8 Hz' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'rp68_1', color: 'red', hint: 'MCC indus: +220 Vcc la Rp (68 Ω).' },
      { from: 'rp68_2', to: 'a1_p', color: 'red', hint: 'Rp la A1 (+).' },
      { from: 'a1_n', to: 'mcc_a1', color: 'red', hint: 'A1 (−) la Indus A1.' },
      { from: 'mcc_a2', to: 'dc220_n', color: 'blue', hint: 'Indus A2 la −220 Vcc.' },
      { from: 'v_p', to: 'dc220_p', color: 'red', hint: 'V (+) la +220 Vcc.' },
      { from: 'v_n', to: 'dc220_n', color: 'blue', hint: 'V (−) la −220 Vcc.' },
      { from: 'dc220_p', to: 'a2_p', color: 'red', hint: 'MCC excitație: +220 Vcc la A2 (+).' },
      { from: 'a2_n', to: 'mcc_f1', color: 'red', hint: 'A2 (−) la F1.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la Rc (1500 Ω).' },
      { from: 'r1500_2', to: 'dc220_n', color: 'blue', hint: 'Rc la −220 Vcc.' },
      { from: 'mi_u2', to: 'mi_v2', color: 'yellow', hint: 'MI stea (Y): U2 la V2.' },
      { from: 'mi_v2', to: 'mi_w2', color: 'yellow', hint: 'MI stea (Y): V2 la W2.' },
      { from: 'c1_2', to: 'c2_1', color: 'yellow', hint: 'Condensatoare Δ: C1(2) la C2(1).' },
      { from: 'c2_2', to: 'c3_1', color: 'yellow', hint: 'Condensatoare Δ: C2(2) la C3(1).' },
      { from: 'c3_2', to: 'c1_1', color: 'yellow', hint: 'Condensatoare Δ: C3(2) la C1(1).' },
      { from: 'mi_u1', to: 'c1_1', color: 'black', hint: 'MI U1 la colțul 1 Δ.' },
      { from: 'mi_v1', to: 'c2_1', color: 'red', hint: 'MI V1 la colțul 2 Δ.' },
      { from: 'mi_w1', to: 'c3_1', color: 'green', hint: 'MI W1 la colțul 3 Δ.' },
      { from: 'hz_1', to: 'mi_u1', color: 'black', hint: 'Hz(1) la MI U1.' },
      { from: 'hz_2', to: 'mi_v1', color: 'red', hint: 'Hz(2) la MI V1.' },
      { from: 'mi_u1', to: 't3_in1', color: 'black', hint: 'MI U1 la Trusă L1.' },
      { from: 'mi_v1', to: 't3_in2', color: 'red', hint: 'MI V1 la Trusă L2.' },
      { from: 'mi_w1', to: 't3_in3', color: 'green', hint: 'MI W1 la Trusă L3.' },
      { from: 't3_out1', to: 'ld_1', color: 'black', hint: 'Trusă U la Sarcină L1.' },
      { from: 't3_out2', to: 'ld_2', color: 'red', hint: 'Trusă V la Sarcină L2.' },
      { from: 't3_out3', to: 'ld_3', color: 'green', hint: 'Trusă W la Sarcină L3.' }
    ],
    nets: [
      { name: '+220 Vcc / V+ -> Rp(1) / A2 (+)', nodes: ['dc220_p', 'v_p', 'rp68_1', 'a2_p'] },
      { name: 'Rp(2) -> A1 (+)', nodes: ['rp68_2', 'a1_p'] },
      { name: 'A1 (−) -> Indus A1', nodes: ['a1_n', 'mcc_a1'] },
      { name: 'Indus A2 / V− / Rc(2) -> −220 Vcc', nodes: ['mcc_a2', 'v_n', 'r1500_2', 'dc220_n'] },
      { name: 'A2 (−) -> F1', nodes: ['a2_n', 'mcc_f1'] },
      { name: 'F2 -> Rc(1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'Stea MI (U2-V2-W2)', nodes: ['mi_u2', 'mi_v2', 'mi_w2'] },
      { name: 'U1 / Δ1 / Hz1 / Trusă L1', nodes: ['mi_u1', 'c1_1', 'c3_2', 'hz_1', 't3_in1'] },
      { name: 'V1 / Δ2 / Hz2 / Trusă L2', nodes: ['mi_v1', 'c2_1', 'c1_2', 'hz_2', 't3_in2'] },
      { name: 'W1 / Δ3 / Trusă L3', nodes: ['mi_w1', 'c3_1', 'c2_2', 't3_in3'] },
      { name: 'Trusă U -> Sarcină L1', nodes: ['t3_out1', 'ld_1'] },
      { name: 'Trusă V -> Sarcină L2', nodes: ['t3_out2', 'ld_2'] },
      { name: 'Trusă W -> Sarcină L3', nodes: ['t3_out3', 'ld_3'] }
    ]
  },

  {
    id: 'mi_gen_retea_full',
    code: 'FULL-2',
    category: 'FULL',
    title: 'Generator de inducție la rețea (complet, 2 mașini)',
    modeLabel: '2 mașini',
    isSingleMachine: false,
    refImage: 'assets/mi_gen_retea.png',
    refLabel: 'Generatorul de inductie_retea_a_b.png',
    description: 'Montaj complet: motor CC cu excitație serie (antrenare) + mașina de inducție conectată la 400 Vca prin trusa de măsură 3~ și frecvențmetru.',
    supplies: ['220vcc', '400vca'],
    machinePanels: ['mi', 'mcc'],
    benchModules: ['rp68', 'ammeter1', 'voltmeter', 'trusa3', 'freq'],
    notes: 'Reunire a schemelor MCC-5 și MI-3.',
    simReadings: {
      rpm: 1545,
      torque: '−1.9',
      meters: [
        { label: 'MCC V / A1', value: '220 Vcc / 1.65 A' },
        { label: 'Frecvențmetru Hz (MI)', value: '50.0 Hz' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'rp68_1', color: 'red', hint: '+220 Vcc la Rp (68 Ω).' },
      { from: 'rp68_2', to: 'a1_p', color: 'red', hint: 'Rp la A1 (+).' },
      { from: 'a1_n', to: 'mcc_a1', color: 'red', hint: 'A1 (−) la Indus A1.' },
      { from: 'mcc_a2', to: 'mcc_s1_1', color: 'black', hint: 'Indus A2 la Excitație Serie 1 (D1).' },
      { from: 'mcc_s1_2', to: 'dc220_n', color: 'blue', hint: 'Excitație Serie 1 (D2) la −220 Vcc.' },
      { from: 'v_p', to: 'dc220_p', color: 'red', hint: 'V (+) la +220 Vcc.' },
      { from: 'v_n', to: 'dc220_n', color: 'blue', hint: 'V (−) la −220 Vcc.' },
      { from: 'ac_r', to: 't3_in1', color: 'black', hint: 'R (400 Vca) la Trusă L1.' },
      { from: 'ac_s', to: 't3_in2', color: 'red', hint: 'S (400 Vca) la Trusă L2.' },
      { from: 'ac_t', to: 't3_in3', color: 'green', hint: 'T (400 Vca) la Trusă L3.' },
      { from: 't3_out1', to: 'mi_u1', color: 'black', hint: 'Trusă U la MI U1.' },
      { from: 't3_out2', to: 'mi_v1', color: 'red', hint: 'Trusă V la MI V1.' },
      { from: 't3_out3', to: 'mi_w1', color: 'green', hint: 'Trusă W la MI W1.' },
      { from: 'mi_u2', to: 'mi_v2', color: 'yellow', hint: 'Stea MI: U2 la V2.' },
      { from: 'mi_v2', to: 'mi_w2', color: 'yellow', hint: 'Stea MI: V2 la W2.' },
      { from: 'hz_1', to: 'mi_u1', color: 'black', hint: 'Hz(1) la MI U1.' },
      { from: 'hz_2', to: 'mi_v1', color: 'red', hint: 'Hz(2) la MI V1.' }
    ],
    nets: [
      { name: '+220 Vcc / V+ -> Rp(1)', nodes: ['dc220_p', 'v_p', 'rp68_1'] },
      { name: 'Rp(2) -> A1 (+)', nodes: ['rp68_2', 'a1_p'] },
      { name: 'A1 (−) -> Indus A1', nodes: ['a1_n', 'mcc_a1'] },
      { name: 'Indus A2 -> Serie D1', nodes: ['mcc_a2', 'mcc_s1_1'] },
      { name: 'Serie D2 / V− -> −220 Vcc', nodes: ['mcc_s1_2', 'v_n', 'dc220_n'] },
      { name: 'R -> Trusă L1', nodes: ['ac_r', 't3_in1'] },
      { name: 'S -> Trusă L2', nodes: ['ac_s', 't3_in2'] },
      { name: 'T -> Trusă L3', nodes: ['ac_t', 't3_in3'] },
      { name: 'Trusă U / Hz1 -> MI U1', nodes: ['t3_out1', 'mi_u1', 'hz_1'] },
      { name: 'Trusă V / Hz2 -> MI V1', nodes: ['t3_out2', 'mi_v1', 'hz_2'] },
      { name: 'Trusă W -> MI W1', nodes: ['t3_out3', 'mi_w1'] },
      { name: 'Stea MI (U2-V2-W2)', nodes: ['mi_u2', 'mi_v2', 'mi_w2'] }
    ]
  },

  {
    id: 'mcc_sarcina_full',
    code: 'FULL-3',
    category: 'FULL',
    title: 'MCC în sarcină cu GS (complet, 2 mașini)',
    modeLabel: '2 mașini',
    isSingleMachine: false,
    refImage: 'assets/mcc_sarcina.png',
    refLabel: 'MCC_sarcina.png',
    description: 'Montaj complet: motor CC excitație separată (220 Vcc) cuplat cu generator sincron GS (excitație 110 Vcc și sarcină rezistivă 3~).',
    supplies: ['220vcc', '110vcc'],
    machinePanels: ['ms', 'mcc', 'modmeca'],
    benchModules: ['rp68', 'rc1500', 'rp330', 'ammeter1', 'ammeter2', 'ammeter3', 'voltmeter', 'load3', 'tc1', 'scope'],
    notes: 'Reunire a schemelor MCC-3 și MS-3. Procedură L2 (p. 17): excitația motorului nominală -> indus Q1 până la turația de sincronism GS -> Q2 și RcG nominal. Notă: în PDF-ul L2 apare și o trusă de măsurare 3~ între GS și K2/sarcină.',
    simReadings: {
      rpm: 1500,
      torque: '3.1',
      meters: [
        { label: 'MCC V / A1 / A2', value: '220 V / 1.45 A / 0.18 A' },
        { label: 'GS A3 (excitație)', value: '0.33 A' }
      ]
    },
    steps: [
      { from: 'dc220_p', to: 'rp68_1', color: 'red', hint: 'MCC: +220 Vcc la Rp (68 Ω).' },
      { from: 'rp68_2', to: 'mcc_a1', color: 'red', hint: 'Rp la Indus A1.' },
      { from: 'mcc_a2', to: 'tc1_in', color: 'blue', hint: 'Indus A2 la TC1 IN.' },
      { from: 'tc1_out', to: 'a1_p', color: 'blue', hint: 'TC1 OUT la A1 (+).' },
      { from: 'a1_n', to: 'dc220_n', color: 'blue', hint: 'A1 (−) la −220 Vcc.' },
      { from: 'v_p', to: 'dc220_p', color: 'red', hint: 'V (+) la +220 Vcc.' },
      { from: 'v_n', to: 'dc220_n', color: 'blue', hint: 'V (−) la −220 Vcc.' },
      { from: 'dc220_p', to: 'mcc_f1', color: 'red', hint: '+220 Vcc la F1.' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la RcM (1500 Ω).' },
      { from: 'r1500_2', to: 'a2_p', color: 'blue', hint: 'RcM la A2 (+).' },
      { from: 'a2_n', to: 'dc220_n', color: 'blue', hint: 'A2 (−) la −220 Vcc.' },
      { from: 'dc110_p', to: 'a3_p', color: 'red', hint: 'GS: +110 Vcc la A3 (+).' },
      { from: 'a3_n', to: 'ms_ex_p', color: 'red', hint: 'A3 (−) la MS E+.' },
      { from: 'ms_ex_n', to: 'r330_1', color: 'blue', hint: 'MS E− la RcG (330 Ω).' },
      { from: 'r330_2', to: 'dc110_n', color: 'blue', hint: 'RcG la −110 Vcc.' },
      { from: 'ms_u2', to: 'ms_v2', color: 'yellow', hint: 'Stea GS: U2 la V2.' },
      { from: 'ms_v2', to: 'ms_w2', color: 'yellow', hint: 'Stea GS: V2 la W2.' },
      { from: 'ms_u1', to: 'ld_1', color: 'black', hint: 'GS U1 la Sarcină L1.' },
      { from: 'ms_v1', to: 'ld_2', color: 'red', hint: 'GS V1 la Sarcină L2.' },
      { from: 'ms_w1', to: 'ld_3', color: 'green', hint: 'GS W1 la Sarcină L3.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'TC1 la Osciloscop CH1.' },
      { from: 'mod_m', to: 'sc_ch2', color: 'green', hint: 'Modmeca M la Osciloscop CH2.' }
    ],
    nets: [
      { name: '+220 Vcc / V+ -> Rp(1) / F1', nodes: ['dc220_p', 'v_p', 'rp68_1', 'mcc_f1'] },
      { name: 'Rp(2) -> Indus A1', nodes: ['rp68_2', 'mcc_a1'] },
      { name: 'Indus A2 -> TC1 IN', nodes: ['mcc_a2', 'tc1_in'] },
      { name: 'TC1 OUT -> A1 (+)', nodes: ['tc1_out', 'a1_p'] },
      { name: 'A1 (−) / A2 (−) / V− -> −220 Vcc', nodes: ['a1_n', 'a2_n', 'v_n', 'dc220_n'] },
      { name: 'F2 -> RcM(1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'RcM(2) -> A2 (+)', nodes: ['r1500_2', 'a2_p'] },
      { name: '+110 Vcc -> A3 (+)', nodes: ['dc110_p', 'a3_p'] },
      { name: 'A3 (−) -> MS E+', nodes: ['a3_n', 'ms_ex_p'] },
      { name: 'MS E− -> RcG(1)', nodes: ['ms_ex_n', 'r330_1'] },
      { name: 'RcG(2) -> −110 Vcc', nodes: ['r330_2', 'dc110_n'] },
      { name: 'Stea GS (U2-V2-W2)', nodes: ['ms_u2', 'ms_v2', 'ms_w2'] },
      { name: 'GS U1 -> Sarcină L1', nodes: ['ms_u1', 'ld_1'] },
      { name: 'GS V1 -> Sarcină L2', nodes: ['ms_v1', 'ld_2'] },
      { name: 'GS W1 -> Sarcină L3', nodes: ['ms_w1', 'ld_3'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal Modmeca M -> CH2', nodes: ['mod_m', 'sc_ch2'] }
    ]
  },

  {
    id: 'gcc_full',
    code: 'FULL-4',
    category: 'FULL',
    title: 'GCC antrenat de MS (complet, 2 mașini)',
    modeLabel: '2 mașini',
    isSingleMachine: false,
    refImage: 'assets/gcc.png',
    refLabel: 'GCC.png',
    description: 'Montaj complet: motor sincron (400 Vca + 110 Vcc) antrenând generatorul CC autoexcitat derivație (cu V, K, RcG 1500 Ω, TC1 și TC2).',
    supplies: ['400vca', '110vcc'],
    machinePanels: ['ms', 'mcc', 'modmeca'],
    benchModules: ['rc1500', 'rp330', 'ammeter3', 'sw_k', 'voltmeter', 'tc1', 'tc2', 'scope'],
    notes: 'Reunire a schemelor MCC-4 și MS-4. Procedură L2 (p. 8): pornire MS în asincron -> autoexcitare GCC cu K deschis (U0 ≤ 10% Un) -> închidere K (scurtcircuit brusc). Notă: în PDF-ul L2 apare și o trusă de măsurare 3~ între Q1 și MS.',
    simReadings: {
      rpm: 1500,
      torque: '2.2',
      meters: [
        { label: 'GCC Voltmetru V', value: '215 Vcc' },
        { label: 'MS A3 (excitație)', value: '0.35 A' }
      ]
    },
    steps: [
      { from: 'ac_r', to: 'ms_u1', color: 'black', hint: 'MS stator: R la U1.' },
      { from: 'ac_s', to: 'ms_v1', color: 'red', hint: 'MS stator: S la V1.' },
      { from: 'ac_t', to: 'ms_w1', color: 'green', hint: 'MS stator: T la W1.' },
      { from: 'ms_u2', to: 'ms_v2', color: 'yellow', hint: 'MS stea: U2 la V2.' },
      { from: 'ms_v2', to: 'ms_w2', color: 'yellow', hint: 'MS stea: V2 la W2.' },
      { from: 'dc110_p', to: 'a3_p', color: 'red', hint: 'MS exc.: +110 Vcc la A3 (+).' },
      { from: 'a3_n', to: 'ms_ex_p', color: 'red', hint: 'A3 (−) la MS E+.' },
      { from: 'ms_ex_n', to: 'r330_1', color: 'blue', hint: 'MS E− la RcM (330 Ω).' },
      { from: 'r330_2', to: 'dc110_n', color: 'blue', hint: 'RcM la −110 Vcc.' },
      { from: 'mcc_a1', to: 'tc1_in', color: 'red', hint: 'GCC: Indus A1 la TC1 IN.' },
      { from: 'tc1_out', to: 'v_p', color: 'red', hint: 'TC1 OUT la V (+).' },
      { from: 'v_p', to: 'k_1', color: 'red', hint: 'V (+) la K (1).' },
      { from: 'v_n', to: 'k_2', color: 'blue', hint: 'V (−) la K (2).' },
      { from: 'v_p', to: 'mcc_f1', color: 'red', hint: 'V (+) la F1 (autoexcitație).' },
      { from: 'mcc_f2', to: 'r1500_1', color: 'blue', hint: 'F2 la RcG (1500 Ω).' },
      { from: 'r1500_2', to: 'tc2_in', color: 'blue', hint: 'RcG la TC2 IN.' },
      { from: 'tc2_out', to: 'mcc_a2', color: 'blue', hint: 'TC2 OUT la Indus A2.' },
      { from: 'v_n', to: 'mcc_a2', color: 'blue', hint: 'V (−) la Indus A2.' },
      { from: 'tc1_sig', to: 'sc_ch1', color: 'yellow', hint: 'TC1 la Osciloscop CH1.' },
      { from: 'tc2_sig', to: 'sc_ch2', color: 'green', hint: 'TC2 la Osciloscop CH2.' },
      { from: 'mod_m', to: 'sc_ch3', color: 'blue', hint: 'Modmeca M la Osciloscop CH3.' }
    ],
    nets: [
      { name: 'R -> MS U1', nodes: ['ac_r', 'ms_u1'] },
      { name: 'S -> MS V1', nodes: ['ac_s', 'ms_v1'] },
      { name: 'T -> MS W1', nodes: ['ac_t', 'ms_w1'] },
      { name: 'Stea MS (U2-V2-W2)', nodes: ['ms_u2', 'ms_v2', 'ms_w2'] },
      { name: '+110 Vcc -> A3 (+)', nodes: ['dc110_p', 'a3_p'] },
      { name: 'A3 (−) -> MS E+', nodes: ['a3_n', 'ms_ex_p'] },
      { name: 'MS E− -> RcM(1)', nodes: ['ms_ex_n', 'r330_1'] },
      { name: 'RcM(2) -> −110 Vcc', nodes: ['r330_2', 'dc110_n'] },
      { name: 'GCC Indus A1 -> TC1 IN', nodes: ['mcc_a1', 'tc1_in'] },
      { name: 'TC1 OUT / V+ / K(1) / F1', nodes: ['tc1_out', 'v_p', 'k_1', 'mcc_f1'] },
      { name: 'F2 -> RcG(1)', nodes: ['mcc_f2', 'r1500_1'] },
      { name: 'RcG(2) -> TC2 IN', nodes: ['r1500_2', 'tc2_in'] },
      { name: 'TC2 OUT / V− / K(2) / Indus A2', nodes: ['tc2_out', 'v_n', 'k_2', 'mcc_a2'] },
      { name: 'Semnal TC1 -> CH1', nodes: ['tc1_sig', 'sc_ch1'] },
      { name: 'Semnal TC2 -> CH2', nodes: ['tc2_sig', 'sc_ch2'] },
      { name: 'Semnal Modmeca M -> CH3', nodes: ['mod_m', 'sc_ch3'] }
    ]
  }
];
