// The paper patterns. Heights and widths are in metres on the app's 1.75 m standing body, drafted
// from the measured male and female bodies; the app grades them to anyone's shape.
import { bez, line, lenOf, flipX } from './sew.mjs';
const cat = (...ps) => ps.reduce((a, p) => (a.length ? [...a, ...p.slice(1)] : p.slice()), []);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

// A top. c: the cut.
//  neckW, neckTop: where the shoulder seam meets the neckline; neckF, neckB: height of the
//  neckline at the middle, front and back; shX, shY: the shoulder point; pitX, pitY: under the arm;
//  hemX, hemY; sleeve: { len, hem (half width at the hem), cap }; collar: height of the neck rib;
//  cuff, band: height of the ribbed cuff and hem band, with how much shorter they are cut.
export function top(J, c) {
  const part = { torso: 0, arm: 1 };
  const D = c.depth || 0.2;
  const neckF = bez([-c.neckW, c.neckTop], [-c.neckW * 0.98, c.neckTop - (c.neckTop - c.neckF) * 0.75], [-c.neckW * 0.6, c.neckF], [0, c.neckF]), neckB = bez([-c.neckW, c.neckTop], [-c.neckW * 0.8, c.neckTop - (c.neckTop - c.neckB) * 0.9], [-c.neckW * 0.45, c.neckB], [0, c.neckB]);
  const holeF = bez([c.pitX, c.pitY], [c.shX - 0.012 * (c.hook ?? 1), c.pitY + 0.004], [c.shX - 0.03 * (c.hook ?? 1), c.pitY + (c.shY - c.pitY) * 0.5], [c.shX, c.shY]), holeB = bez([c.pitX, c.pitY], [c.shX + 0.004, c.pitY + 0.006], [c.shX - 0.018 * (c.hook ?? 1), c.pitY + (c.shY - c.pitY) * 0.5], [c.shX, c.shY]);
  const side = bez([c.hemX, c.hemY], [c.hemX, c.hemY + 0.1], [c.waistX ?? c.pitX, (c.hemY + c.pitY) / 2 - 0.04], [c.pitX, c.pitY]);
  const body = (name, neck, hole, flip) => ({
    name, flip, part: 'torso',
    edges: [
      { name: 'hem', pts: line([-c.hemX, c.hemY], [c.hemX, c.hemY]) },
      { name: 'sideL', pts: side }, { name: 'holeL', pts: hole }, { name: 'shL', pts: line([c.shX, c.shY], [c.neckW, c.neckTop]) },
      { name: 'neck', pts: [] },
      { name: 'shR', pts: line([-c.neckW, c.neckTop], [-c.shX, c.shY]) }, { name: 'holeR', pts: flipX(hole) }, { name: 'sideR', pts: flipX(side) },
    ],
    place: (x, y) => {
      const s = flip ? -1 : 1, w = Math.max(c.pitX, c.hemX), a = Math.max(-1, Math.min(1, x / w)) * Math.PI / 2, shoulder = c.shY + (c.neckTop - c.shY) * Math.max(0, Math.min(1, (c.shX - Math.abs(x)) / (c.shX - c.neckW))), up = Math.sqrt(sm(0, 0.16, shoulder - y));
      return [Math.sin(a) * w * 0.86, y + 0.012, (c.midZ ?? 0.02) + s * Math.cos(a) * D * up];
    },
  });
  // going counterclockwise the neckline runs from the left shoulder to the right one
  const full = (half) => { const r = half.map(([x, y]) => [-x, y]); return [...r, ...half.slice().reverse().slice(1)]; };
  const F = body('front', neckF, holeF, false), Bk = body('back', neckB, holeB, true);
  F.edges[4].pts = full(neckF); Bk.edges[4].pts = full(neckB);
  const panels = [F, Bk], seams = [['front.sideL', 'back.sideL', 'same'], ['front.sideR', 'back.sideR', 'same'], ['front.shL', 'back.shL', 'same'], ['front.shR', 'back.shR', 'same']];
  if (c.sleeve) {
    const s = c.sleeve, hole = lenOf(holeF) + lenOf(holeB);
    // widen the sleeve until its cap is as long as the armhole (with a touch of ease)
    let w = 0.15; const capF = (w) => bez([w, -s.cap], [w * 0.62, -s.cap * 0.98], [w * 0.42, 0], [0, 0]), capB = (w) => bez([0, 0], [-w * 0.5, 0], [-w * 0.58, -s.cap * 0.92], [-w, -s.cap]);
    for (let i = 0; i < 60; i++) w *= Math.pow((hole * 1.015) / (lenOf(capF(w)) + lenOf(capB(w))), 0.8);
    s.w = w;
    for (const S of ['L', 'R']) {
      const m = S === 'L' ? 1 : -1, sh = J('upperarm01.L'), el = J('lowerarm01.L'), wr = J('wrist.L'), ax = unit(sub(el, sh)), fore = unit(sub(wr, el)), Lu = Math.hypot(...sub(el, sh));
      const upv = unit(sub([0, 1, 0], ax.map((x) => x * ax[1]))), fr = unit(cross(ax, upv)), front = fr[2] > 0 ? fr : fr.map((x) => -x);
      const under = (sg) => (s.cuff ? bez([sg * s.hem, -s.len], [sg * (s.hem + 0.02), -s.len + 0.06], [sg * w * 0.86, -s.cap - 0.2], [sg * w, -s.cap]) : line([sg * s.hem, -s.len], [sg * w, -s.cap]));
      const name = 'sleeve' + S;
      panels.push({
        name, part: 'arm' + S, flip: S === 'L',
        edges: [
          { name: 'hem', pts: line([-s.hem, -s.len], [s.hem, -s.len]) }, { name: 'underF', pts: under(1) }, { name: 'capF', pts: capF(w) }, { name: 'capB', pts: capB(w) }, { name: 'underB', pts: under(-1).slice().reverse() },
        ],
        place: (x, y) => {
          const half = w + (s.hem - w) * sm(-s.cap, -s.len, y) , R = Math.max(0.055, half * 2 / 6.283), a = x / half * Math.PI, d = -y - 0.005;
          const on = d < Lu ? add(sh, ax, d) : add(add(sh, ax, Lu), fore, d - Lu);
          let q = add(add(on, upv, Math.cos(a) * R + 0.006), front, Math.sin(a) * R); return [q[0] * m, q[1], q[2]];
        },
      });
      seams.push([name + '.underF', name + '.underB', 'opp'], ['front.hole' + S, name + '.capF', S === 'L' ? 'same' : 'opp'], ['back.hole' + S, name + '.capB', S === 'L' ? 'opp' : 'same']);
      if (s.cuff) {
        const hw = s.hem * s.cuff.pull, L = s.len;
        panels.push({ name: 'cuff' + S, part: 'arm' + S, flip: S === 'L', rib: 1, h: 0.0105,
          edges: [{ name: 'end', pts: line([-hw, -s.cuff.h], [hw, -s.cuff.h]) }, { name: 'a', pts: line([hw, -s.cuff.h], [hw, 0]) }, { name: 'sew', pts: line([hw, 0], [-hw, 0]) }, { name: 'b', pts: line([-hw, 0], [-hw, -s.cuff.h]) }],
          place: (x, y) => { const R = 0.04, a = x / hw * Math.PI, d = L - y, on = add(add(sh, ax, Lu), fore, d - Lu); const q = add(add(on, upv, Math.cos(a) * R), front, Math.sin(a) * R); return [q[0] * m, q[1], q[2]]; } });
        seams.push(['cuff' + S + '.a', 'cuff' + S + '.b', 'opp'], [name + '.hem', 'cuff' + S + '.sew', 'opp']);
      }
    }
  }
  const strip = (name, len1, len2, h, place, o = {}) => {
    // a ring of rib in two parts, sewn along its lower (or upper) edge to two panels
    const l1 = len1 / 2, tops = o.top ?? 1;
    const mk = (nm, half, flip) => ({ name: nm, part: 'torso', flip, rib: 1, h: o.fine || 0.0105, place: (x, y) => place(x / half, y, flip), edges: [{ name: 'low', pts: line([-half, 0], [half, 0]) }, { name: 'e1', pts: line([half, 0], [half * tops, h]) }, { name: 'high', pts: line([half * tops, h], [-half * tops, h]) }, { name: 'e2', pts: line([-half * tops, h], [-half, 0]) }] });
    panels.push(mk(name + 'F', l1, false), mk(name + 'B', len2 / 2, true));
    seams.push([name + 'F.e1', name + 'B.e1', 'same'], [name + 'F.e2', name + 'B.e2', 'same']);
  };
  if (c.collar) {
    const nf = lenOf(full(neckF)), nb = lenOf(full(neckB)), k = c.collar.pull;
    const at = (half, u) => { const p = full(half), q = p.map(([x, y]) => [x, y]); const s = (1 - u) / 2; const L = lenOf(q); let g = s * L; for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (g <= d || i === q.length - 1) { const t = g / d; return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]; } g -= d; } };
    strip('collar', nf * k, nb * k, c.collar.h, (u, y, flip) => { const [x, py] = at(flip ? neckB : neckF, u), b = (flip ? Bk : F).place(x, py); return [b[0] * (1 - y * 3), b[1] + y * 0.9, b[2] * (1 - y * 3)]; }, { top: c.collar.top ?? 0.95 });
    seams.push(['front.neck', 'collarF.low', 'opp'], ['back.neck', 'collarB.low', 'opp']);
  }
  if (c.band) {
    const w = c.hemX * 2 * c.band.pull, h = c.band.h;
    const mk = (nm, flip) => ({ name: nm, part: 'torso', flip, rib: 1, place: (x, y) => (flip ? Bk : F).place(x / c.band.pull, c.hemY + y), edges: [{ name: 'low', pts: line([-w / 2, -h], [w / 2, -h]) }, { name: 'e1', pts: line([w / 2, -h], [w / 2, 0]) }, { name: 'high', pts: line([w / 2, 0], [-w / 2, 0]) }, { name: 'e2', pts: line([-w / 2, 0], [-w / 2, -h]) }] });
    panels.push(mk('bandF', false), mk('bandB', true));
    seams.push(['bandF.e1', 'bandB.e1', 'same'], ['bandF.e2', 'bandB.e2', 'same'], ['front.hem', 'bandF.high', 'opp'], ['back.hem', 'bandB.high', 'opp']);
  }
  return { panels, seams };
}

// Bottoms with legs. c:
//  waistY, waist (half the way round, F and B), hipY, hip (quarter widths F and B), crotchY, extF, extB (how far the
//  crotch reaches past the middle), thigh, knee, kneeY, hem (half widths of the leg front panel; the
//  back is `more` wider), hemY, waistband: { h, pull }, cuff: { h, pull }.
export function bottom(J, c) {
  const panels = [], seams = [], hip = J('upperleg01.L'), foot = J('foot.L'), kneeJ = J('lowerleg01.L');
  const mid = (y) => { const [a, b] = y > kneeJ[1] ? [hip, kneeJ] : [kneeJ, foot], t = (a[1] - y) / (a[1] - b[1]); return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]; };
  const xc = c.xc ?? 0.1; // the crease line of the leg, from the middle of the body
  const zM = c.midZ ?? 0.02;
  const mk = (nm, back, S) => {
    const s = back ? -1 : 1, more = back ? c.more : 0, ext = back ? c.extB : c.extF, wW = (back ? c.waistB : c.waistF), wH = back ? c.hipB : c.hipF, rise = back ? (c.lift ?? 0.02) : 0;
    const wt = c.thigh + more, wk = c.knee + more, wh = c.hem + more;
    const waistMid = [-xc + (back ? 0.012 : 0.006), c.waistY + rise], waistSide = [waistMid[0] + wW, c.waistY], hipSide = [-xc + wH, c.hipY], tip = [-xc - ext, c.crotchY];
    const knee = c.hemY < c.kneeY - 0.05;
    const out = knee ? cat(bez([wh, c.hemY], [wh, c.hemY + 0.12], [wk, c.kneeY - 0.12], [wk, c.kneeY]), bez([wk, c.kneeY], [wk + (wt - wk) * 0.5, c.kneeY + 0.14], [hipSide[0], c.hipY - 0.14], hipSide)) : bez([wh, c.hemY], [wh + 0.002, c.hemY + (c.hipY - c.hemY) * 0.4], [hipSide[0], c.hipY - 0.1], hipSide);
    const inn = knee ? cat(bez(tip, [tip[0] + 0.022, c.crotchY - 0.06], [-wk, c.kneeY + 0.12], [-wk, c.kneeY]), bez([-wk, c.kneeY], [-wk, c.kneeY - 0.12], [-wh, c.hemY + 0.12], [-wh, c.hemY])) : bez(tip, [tip[0] + 0.012, c.crotchY - 0.05], [-wh, c.hemY + (c.crotchY - c.hemY) * 0.3], [-wh, c.hemY]);
    const edges = [
      { name: 'hem', pts: line([-wh, c.hemY], [wh, c.hemY]) },
      { name: 'out', pts: cat(out, bez(hipSide, [hipSide[0], c.hipY + 0.05], [waistSide[0] + 0.006, c.waistY - 0.05], waistSide)) },
      { name: 'waist', pts: line(waistSide, waistMid) },
      { name: 'rise', pts: bez(waistMid, [waistMid[0] - (back ? 0.022 : 0.006), c.crotchY + (back ? 0.1 : 0.09)], [-xc - ext * 0.45, c.crotchY + (back ? 0.004 : 0.008)], tip) },
      { name: 'in', pts: inn },
    ];
    const half = (y) => (y > c.crotchY ? wt : y > c.kneeY ? wk + (wt - wk) * sm(c.kneeY, c.crotchY, y) : wh + (wk - wh) * sm(c.hemY, c.kneeY, y));
    const place = (x, y) => {
      const m = mid(Math.min(y, c.crotchY + 0.02)), R = half(y) * 2 / Math.PI * 1.02, a = Math.max(-1, Math.min(1, x / half(y))) * Math.PI / 2, leg = [m[0] + Math.sin(a) * R, y, m[1] + s * Math.cos(a) * R];
      const Xb = Math.max(-0.02, x + xc), b = Math.min(1, Xb / wH) * Math.PI / 2, hipP = [Math.sin(b) * wH * 0.74, y, zM + s * Math.cos(b) * wH * 0.62];
      const k = sm(c.crotchY - 0.03, c.crotchY + 0.09, y), q = [0, 1, 2].map((i) => leg[i] + (hipP[i] - leg[i]) * k); return S === 'L' ? q : [-q[0], q[1], q[2]];
    };
    panels.push({ name: nm + S, part: 'legs', side: S, flip: back === (S === 'L'), edges, place });
  };
  for (const S of ['L', 'R']) { mk('front', false, S); mk('back', true, S); seams.push(['front' + S + '.out', 'back' + S + '.out', 'same'], ['front' + S + '.in', 'back' + S + '.in', 'same']); }
  seams.push(['frontL.rise', 'frontR.rise', 'same'], ['backL.rise', 'backR.rise', 'same']);
  const wb = c.waistband;
  if (wb) for (const back of [false, true]) {
    const w = (back ? c.waistB : c.waistF) * wb.pull, nm = back ? 'bandB' : 'bandF', p0 = panels[back ? 1 : 0];
    panels.push({ name: nm, part: 'hips', flip: back, rib: wb.rib ? 1 : 0, h: wb.fine || 0.012, band: 1,
      edges: [{ name: 'lowR', pts: line([-w, 0], [0, 0]) }, { name: 'lowL', pts: line([0, 0], [w, 0]) }, { name: 'e1', pts: line([w, 0], [w * (wb.top ?? 0.985), wb.h]) }, { name: 'high', pts: line([w * (wb.top ?? 0.985), wb.h], [-w * (wb.top ?? 0.985), wb.h]) }, { name: 'e2', pts: line([-w * (wb.top ?? 0.985), wb.h], [-w, 0]) }],
      place: (x, y) => { const q = p0.place(-xc + 0.006 + Math.abs(x) / wb.pull, c.waistY + y); return [x < 0 ? -q[0] : q[0], q[1], q[2]]; } });
  }
  if (wb) seams.push(['bandF.e1', 'bandB.e1', 'same'], ['bandF.e2', 'bandB.e2', 'same'], ['frontL.waist', 'bandF.lowL', 'opp'], ['frontR.waist', 'bandF.lowR', 'same'], ['backL.waist', 'bandB.lowL', 'opp'], ['backR.waist', 'bandB.lowR', 'same']);
  if (c.cuff) for (const S of ['L', 'R']) {
    const wf = c.hem * c.cuff.pull, w2 = (c.hem + c.more) * c.cuff.pull;
    for (const back of [false, true]) {
      const w = back ? w2 : wf, p0 = panels.find((p) => p.name === (back ? 'back' : 'front') + S);
      panels.push({ name: 'cuff' + (back ? 'B' : 'F') + S, part: 'legs', side: S, flip: back === (S === 'L'), rib: 1, h: 0.0115,
        edges: [{ name: 'end', pts: line([-w, -c.cuff.h], [w, -c.cuff.h]) }, { name: 'a', pts: line([w, -c.cuff.h], [w, 0]) }, { name: 'sew', pts: line([w, 0], [-w, 0]) }, { name: 'b', pts: line([-w, 0], [-w, -c.cuff.h]) }],
        place: (x, y) => p0.place(x / c.cuff.pull, c.hemY + y) });
      seams.push([(back ? 'back' : 'front') + S + '.hem', 'cuff' + (back ? 'B' : 'F') + S + '.sew', 'opp']);
    }
    seams.push(['cuffF' + S + '.a', 'cuffB' + S + '.a', 'same'], ['cuffF' + S + '.b', 'cuffB' + S + '.b', 'same']);
  }
  return { panels, seams, hold: (nm) => /^band/.test(nm) };
}

export const CUTS = {
  tee: {
    male: { neckW: 0.098, neckTop: 1.472, neckF: 1.392, neckB: 1.452, shX: 0.212, shY: 1.432, pitX: 0.276, pitY: 1.232, hemX: 0.272, hemY: 0.86, sleeve: { len: 0.235, hem: 0.186, cap: 0.115 }, collar: { h: 0.021, pull: 0.93, top: 0.95 } },
    female: { neckW: 0.095, neckTop: 1.455, neckF: 1.365, neckB: 1.438, shX: 0.19, shY: 1.424, pitX: 0.25, pitY: 1.24, waistX: 0.238, hemX: 0.25, hemY: 0.88, midZ: 0.04, sleeve: { len: 0.2, hem: 0.17, cap: 0.11 }, collar: { h: 0.017, pull: 0.93, top: 0.95 } },
  },
  pants: {
    male: { waistY: 0.955, waistF: 0.215, waistB: 0.225, hipY: 0.85, hipF: 0.243, hipB: 0.262, crotchY: 0.775, extF: 0.045, extB: 0.1, more: 0.012, thigh: 0.142, knee: 0.112, kneeY: 0.47, hem: 0.098, hemY: 0.045, waistband: { h: 0.038, pull: 1 } },
    female: { waistY: 1.0, waistF: 0.205, waistB: 0.215, hipY: 0.85, hipF: 0.25, hipB: 0.268, crotchY: 0.745, extF: 0.042, extB: 0.1, more: 0.012, thigh: 0.14, knee: 0.105, kneeY: 0.46, hem: 0.092, hemY: 0.05, midZ: 0.025, waistband: { h: 0.036, pull: 0.985 } },
  },
};
export const MAKE = { tee: top, pants: bottom };
