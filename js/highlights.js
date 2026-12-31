// Normalized [x, y, width, height] (% of original PNG dimensions) for highlighting
// the active component/wire region during Guided ("Pas cu pas") mode.

const Z = {
  ms_det_reactante: {
    primar_r: [12, 1, 20, 7],
    primar_s: [12, 11, 20, 7],
    primar_t: [12, 22, 20, 7],
    ca_i1: [36, 0, 18, 8],
    ca_i2: [36, 11, 18, 22],
    ca_v: [50, 2, 7, 32],
    stator_y: [61, 13, 12, 11],
    rotor_a: [82, 2, 17, 36]
  },
  ms_pornire: {
    stator_r: [10, 6, 35, 19],
    stator_s: [10, 29, 32, 10],
    stator_t: [10, 46, 35, 14],
    tc1: [18, 49, 13, 13],
    tc1_sig: [22, 56, 20, 22],
    stator_y: [40, 18, 20, 32],
    rotor_a: [65, 6, 26, 12],
    rotor_r330: [85, 16, 11, 44],
    rotor_v: [65, 20, 8, 38],
    mod_sig: [39, 52, 22, 24]
  },
  mi_motor_retea: {
    stator_r: [13, 39, 39, 16],
    stator_s: [13, 52, 40, 13],
    stator_t: [13, 66, 40, 16],
    tc1: [27, 38, 8, 17],
    tc1_sig: [29, 8, 16, 38],
    tu: [40, 36, 9, 32],
    tu_sig: [40, 16, 13, 25],
    stator_y: [52, 36, 16, 49],
    mod_sig: [53, 16, 32, 50]
  },
  mi_gen_autonom: {
    mcc_indus_p: [28, 3, 12, 48],
    mcc_rp: [31, 18, 9, 15],
    mcc_a1: [32, 33, 9, 12],
    mcc_indus_n: [15, 3, 10, 50],
    mcc_v: [17, 9, 19, 9],
    mcc_exc_a2: [14, 62, 16, 11],
    mcc_exc_coil: [24, 64, 9, 16],
    mcc_exc_rc: [16, 71, 12, 12],
    mi_stator: [39, 47, 10, 21],
    caps: [48, 62, 12, 25],
    hz: [48, 47, 10, 14],
    trusa: [60, 45, 18, 28],
    load: [77, 45, 14, 34]
  },
  mi_gen_retea: {
    mcc_rp: [11, 10, 12, 20],
    mcc_a1: [20, 6, 9, 20],
    mcc_indus: [33, 28, 12, 38],
    mcc_serie: [11, 74, 29, 18],
    mcc_v: [8, 22, 7, 56],
    mi_stator: [45, 22, 10, 48],
    hz: [55, 22, 8, 28],
    trusa: [64, 15, 19, 64],
    ac_feed: [83, 12, 12, 72]
  },
  mcc_pasek: {
    indus_rp: [65, 20, 10, 15],
    indus_k: [71, 17, 19, 21],
    indus_a1: [66, 38, 10, 11],
    indus_n: [32, 3, 9, 55],
    indus_v: [36, 44, 36, 13],
    indus_tc1: [26, 36, 16, 14],
    tc1_sig: [8, 36, 25, 14],
    exc_a2: [37, 73, 16, 9],
    exc_coil: [48, 74, 11, 18],
    exc_rc: [37, 83, 16, 11],
    mod_sig: [57, 62, 34, 14]
  },
  mcc_vtc: {
    vtc_in: [40, 1, 18, 24],
    vtc_out: [41, 24, 18, 8],
    indus_v: [44, 25, 10, 7],
    indus_tu: [42, 30, 20, 11],
    indus_a1: [33, 30, 10, 11],
    indus_tc1: [34, 41, 8, 12],
    indus_ri: [66, 30, 10, 23],
    indus_m: [48, 43, 16, 16],
    tc1_sig: [19, 44, 22, 23],
    exc_coil: [54, 66, 9, 17],
    exc_rc: [46, 72, 13, 11],
    exc_a2: [38, 73, 11, 10]
  },
  mcc_sarcina: {
    mcc_v: [19, 13, 22, 12],
    mcc_rp: [36, 36, 9, 15],
    mcc_a1: [16, 30, 8, 12],
    mcc_tc1: [17, 45, 7, 13],
    mcc_indus: [25, 51, 12, 20],
    tc1_sig: [7, 47, 15, 27],
    exc_coil: [26, 75, 10, 17],
    exc_rc: [21, 82, 11, 10],
    exc_a2: [17, 83, 9, 10],
    mod_sig: [13, 62, 38, 34],
    gs_a3: [50, 42, 8, 14],
    gs_rc: [56, 40, 10, 18],
    gs_stator: [53, 55, 10, 19],
    gs_load: [78, 50, 17, 36]
  },
  gcc: {
    gcc_k: [20, 1, 23, 10],
    gcc_v: [20, 12, 23, 12],
    gcc_rc: [24, 34, 13, 12],
    gcc_coil: [31, 25, 10, 22],
    gcc_tc1: [17, 46, 8, 16],
    gcc_tc2: [17, 35, 8, 12],
    gcc_indus: [25, 56, 12, 20],
    tc_sig: [7, 42, 18, 40],
    mod_sig: [13, 66, 38, 28],
    ms_a3: [52, 46, 9, 13],
    ms_rc: [60, 45, 9, 15],
    ms_stator: [55, 56, 10, 20],
    ms_feed: [81, 56, 14, 28]
  }
};

function hasPair(step, a, b) {
  return (step.from === a && step.to === b) || (step.from === b && step.to === a);
}

function hasAny(step, ids) {
  return ids.includes(step.from) || ids.includes(step.to);
}

function pickKey(refImage) {
  const m = refImage.match(/assets\/([^.]+)\.png/);
  return m ? m[1] : null;
}

export function getHighlightRects(circuit, step) {
  if (!circuit || !step) return [];
  const key = pickKey(circuit.refImage);
  const map = Z[key];
  if (!map) return [];

  if (key === 'ms_det_reactante') {
    if (hasPair(step, 'ac_r', 'tr_p1')) return [map.primar_r];
    if (hasPair(step, 'ac_s', 'tr_p2')) return [map.primar_s];
    if (hasPair(step, 'ac_t', 'tr_p3')) return [map.primar_t];
    if (hasAny(step, ['ca_i1_in', 'ca_i1_out'])) return [map.ca_i1];
    if (hasAny(step, ['ca_i2_in', 'ca_i2_out'])) return [map.ca_i2];
    if (hasAny(step, ['ca_v1', 'ca_v2'])) return [map.ca_v];
    if (hasAny(step, ['ms_u2', 'ms_v2', 'ms_w2'])) return [map.stator_y];
    if (hasAny(step, ['ms_ex_p', 'ms_ex_n', 'a1_p', 'a1_n'])) return [map.rotor_a];
  }

  if (key === 'ms_pornire') {
    if (hasPair(step, 'ac_r', 'ms_u1')) return [map.stator_r];
    if (hasPair(step, 'ac_s', 'ms_v1')) return [map.stator_s];
    if (hasPair(step, 'ac_t', 'tc1_in') || hasPair(step, 'tc1_out', 'ms_w1')) return [map.stator_t, map.tc1];
    if (hasAny(step, ['ms_u2', 'ms_v2', 'ms_w2'])) return [map.stator_y];
    if (hasAny(step, ['v_p', 'v_n'])) return [map.rotor_v];
    if (hasAny(step, ['r330_1', 'r330_2'])) return [map.rotor_r330];
    if (hasAny(step, ['a1_p', 'a1_n'])) return [map.rotor_a];
    if (hasAny(step, ['tc1_sig'])) return [map.tc1_sig];
    if (hasAny(step, ['mod_n', 'mod_m'])) return [map.mod_sig];
  }

  if (key === 'mi_motor_retea') {
    if (hasPair(step, 'ac_r', 'tc1_in') || hasPair(step, 'tc1_out', 'mi_u1')) return [map.stator_r, map.tc1];
    if (hasPair(step, 'ac_s', 'mi_v1')) return [map.stator_s];
    if (hasPair(step, 'ac_t', 'mi_w1')) return [map.stator_t];
    if (hasAny(step, ['mi_u2', 'mi_v2', 'mi_w2'])) return [map.stator_y];
    if (hasAny(step, ['tu_1', 'tu_2'])) return [map.tu];
    if (hasAny(step, ['tc1_sig'])) return [map.tc1_sig];
    if (hasAny(step, ['tu_sig'])) return [map.tu_sig];
    if (hasAny(step, ['mod_n', 'mod_m'])) return [map.mod_sig];
  }

  if (key === 'mi_gen_autonom') {
    if (hasAny(step, ['v_p', 'v_n'])) return [map.mcc_v];
    if (hasAny(step, ['rp68_1', 'rp68_2'])) return [map.mcc_rp];
    if (hasAny(step, ['a1_p', 'a1_n'])) return [map.mcc_a1];
    if (hasPair(step, 'mcc_a2', 'dc220_n')) return [map.mcc_indus_n];
    if (hasAny(step, ['a2_p', 'a2_n'])) return [map.mcc_exc_a2];
    if (hasAny(step, ['r1500_1', 'r1500_2'])) return [map.mcc_exc_rc];
    if (hasAny(step, ['mcc_f1', 'mcc_f2'])) return [map.mcc_exc_coil];
    if (hasAny(step, ['mi_u2', 'mi_v2', 'mi_w2'])) return [map.mi_stator];
    if (hasAny(step, ['c1_1', 'c1_2', 'c2_1', 'c2_2', 'c3_1', 'c3_2'])) return [map.caps];
    if (hasAny(step, ['hz_1', 'hz_2'])) return [map.hz];
    if (hasAny(step, ['ld_1', 'ld_2', 'ld_3'])) return [map.load];
    if (hasAny(step, ['t3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3'])) return [map.trusa];
  }

  if (key === 'mi_gen_retea') {
    if (hasAny(step, ['v_p', 'v_n'])) return [map.mcc_v];
    if (hasAny(step, ['rp68_1', 'rp68_2'])) return [map.mcc_rp];
    if (hasAny(step, ['a1_p', 'a1_n'])) return [map.mcc_a1];
    if (hasAny(step, ['mcc_s1_1', 'mcc_s1_2'])) return [map.mcc_serie];
    if (hasAny(step, ['mcc_a1', 'mcc_a2'])) return [map.mcc_indus];
    if (hasAny(step, ['hz_1', 'hz_2'])) return [map.hz];
    if (hasAny(step, ['ac_r', 'ac_s', 'ac_t'])) return [map.ac_feed];
    if (hasAny(step, ['mi_u2', 'mi_v2', 'mi_w2'])) return [map.mi_stator];
    if (hasAny(step, ['t3_in1', 't3_in2', 't3_in3', 't3_out1', 't3_out2', 't3_out3'])) return [map.trusa];
  }

  if (key === 'mcc_pasek') {
    if (hasAny(step, ['k_1', 'k_2'])) return [map.indus_k];
    if (hasAny(step, ['r330_1', 'r330_2'])) return [map.indus_rp];
    if (hasAny(step, ['a1_p', 'a1_n'])) return [map.indus_a1];
    if (hasAny(step, ['v_p', 'v_n'])) return [map.indus_v];
    if (hasAny(step, ['tc1_sig'])) return [map.tc1_sig];
    if (hasAny(step, ['tc1_in', 'tc1_out'])) return [map.indus_tc1];
    if (hasAny(step, ['a2_p', 'a2_n'])) return [map.exc_a2];
    if (hasAny(step, ['r1500_1', 'r1500_2'])) return [map.exc_rc];
    if (hasAny(step, ['mcc_f1', 'mcc_f2'])) return [map.exc_coil];
    if (hasAny(step, ['mod_n', 'mod_m'])) return [map.mod_sig];
  }

  if (key === 'mcc_vtc') {
    if (hasAny(step, ['vtc_in_p', 'vtc_in_n'])) return [map.vtc_in];
    if (hasAny(step, ['v_p', 'v_n'])) return [map.indus_v];
    if (hasAny(step, ['tu_1', 'tu_2', 'tu_sig'])) return [map.indus_tu];
    if (hasAny(step, ['tc1_sig'])) return [map.tc1_sig];
    if (hasAny(step, ['tc1_in', 'tc1_out'])) return [map.indus_tc1];
    if (hasAny(step, ['rp68_1', 'rp68_2'])) return [map.indus_ri];
    if (hasAny(step, ['a1_p', 'a1_n'])) return [map.indus_a1];
    if (hasAny(step, ['vtc_out_p', 'vtc_out_n'])) return [map.vtc_out];
    if (hasAny(step, ['a2_p', 'a2_n'])) return [map.exc_a2];
    if (hasAny(step, ['r1500_1', 'r1500_2'])) return [map.exc_rc];
    if (hasAny(step, ['mcc_f1', 'mcc_f2'])) return [map.exc_coil];
  }

  if (key === 'mcc_sarcina') {
    if (hasAny(step, ['v_p', 'v_n'])) return [map.mcc_v];
    if (hasAny(step, ['rp68_1', 'rp68_2'])) return [map.mcc_rp];
    if (hasAny(step, ['a1_p', 'a1_n'])) return [map.mcc_a1];
    if (hasAny(step, ['tc1_sig'])) return [map.tc1_sig];
    if (hasAny(step, ['tc1_in', 'tc1_out'])) return [map.mcc_tc1];
    if (hasAny(step, ['a2_p', 'a2_n'])) return [map.exc_a2];
    if (hasAny(step, ['r1500_1', 'r1500_2'])) return [map.exc_rc];
    if (hasAny(step, ['mcc_f1', 'mcc_f2'])) return [map.exc_coil];
    if (hasAny(step, ['mcc_a1', 'mcc_a2'])) return [map.mcc_indus];
    if (hasAny(step, ['mod_n', 'mod_m'])) return [map.mod_sig];
    if (hasAny(step, ['a3_p', 'a3_n'])) return [map.gs_a3];
    if (hasAny(step, ['r330_1', 'r330_2'])) return [map.gs_rc];
    if (hasAny(step, ['ld_1', 'ld_2', 'ld_3'])) return [map.gs_load];
    if (hasAny(step, ['ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2'])) return [map.gs_stator];
  }

  if (key === 'gcc') {
    if (hasAny(step, ['k_1', 'k_2'])) return [map.gcc_k];
    if (hasAny(step, ['v_p', 'v_n'])) return [map.gcc_v];
    if (hasAny(step, ['tc1_sig', 'tc2_sig'])) return [map.tc_sig];
    if (hasAny(step, ['tc1_in', 'tc1_out'])) return [map.gcc_tc1];
    if (hasAny(step, ['tc2_in', 'tc2_out'])) return [map.gcc_tc2];
    if (hasAny(step, ['r1500_1', 'r1500_2'])) return [map.gcc_rc];
    if (hasAny(step, ['mcc_f1', 'mcc_f2'])) return [map.gcc_coil];
    if (hasAny(step, ['mcc_a1', 'mcc_a2'])) return [map.gcc_indus];
    if (hasAny(step, ['mod_n', 'mod_m'])) return [map.mod_sig];
    if (hasAny(step, ['a3_p', 'a3_n'])) return [map.ms_a3];
    if (hasAny(step, ['r330_1', 'r330_2'])) return [map.ms_rc];
    if (hasAny(step, ['ac_r', 'ac_s', 'ac_t'])) return [map.ms_feed];
    if (hasAny(step, ['ms_u1', 'ms_v1', 'ms_w1', 'ms_u2', 'ms_v2', 'ms_w2'])) return [map.ms_stator];
  }

  return [];
}
