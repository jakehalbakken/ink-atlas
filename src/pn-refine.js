// Curved triangles for display (pure maths, no three.js).
// Each chosen triangle is split n x n ways and its new points are lifted onto the cubic patch that the
// corner positions and normals describe (Vlachos et al., "Curved PN Triangles", 2001: the patch meets
// the flat triangle at the corners and its edges depend only on the two corners of that edge, so two
// neighbours that are both split share their curved edge). A weight per vertex (0..1) fades the lift,
// and a vertex of any triangle left flat has weight 0, so an edge to a flat neighbour stays straight.
// The body's own triangles and vertex order are untouched: this only makes a finer copy to draw.

/** Which body vertices to round: weight per vertex, already 0 on every vertex of a triangle not chosen. */
export function fadeFor(index, chosenTri, want) {
  const n = want.length, f = Float32Array.from(want);
  for (let t = 0; t * 3 < index.length; t++) if (!chosenTri[t]) for (let k = 0; k < 3; k++) { const v = index[t * 3 + k]; if (v < n) f[v] = 0; }
  return f;
}

/**
 * Build the finer copy.
 * positions, normals: per vertex (normals unit length). index: triangles. chosen: Uint8Array per triangle.
 * fade: weight per vertex from fadeFor. n: splits per edge (2 or more).
 * extra: other per-vertex attributes to carry along linearly, as { name: [array, itemSize] }.
 * Returns { position, normal, flat (each point on its flat triangle), index, extra: {name: array}, count,
 * from and wts (the corners and weights of each new point, for carry) }.
 * Triangles not chosen are copied as they are (their vertices are shared), so the copy keeps the
 * body's vertices first, in order, then the new points.
 */
export function refine(positions, normals, index, chosen, fade, n = 3, extra = {}) {
  const V = positions.length / 3, T = index.length / 3;
  let nc = 0; for (let t = 0; t < T; t++) if (chosen[t]) nc++;
  // new points per chosen triangle: all lattice points not at a corner (edges shared through a key map)
  const edgeKey = new Map();
  const pts = []; // [parentTri, wa, wb, wc]
  const outIdx = new Uint32Array((T - nc) * 3 + nc * n * n * 3);
  let o = 0, next = V;
  const lattice = (t, a, b, c, i, j) => {
    // barycentric (i/n, j/n, rest) over corners a, b, c
    const k = n - i - j;
    if (i === n) return a; if (j === n) return b; if (k === n) return c;
    // points on an edge are shared with the neighbour through the edge's two corners
    if (k === 0 || i === 0 || j === 0) {
      let p, q, s;
      if (k === 0) { p = a; q = b; s = j; } else if (i === 0) { p = b; q = c; s = k; } else { p = c; q = a; s = i; }
      const lo = p < q ? p : q, hi = p < q ? q : p, step = p < q ? s : n - s, key = lo * 4194304 + hi;
      let row = edgeKey.get(key); if (!row) { row = new Int32Array(n - 1).fill(-1); edgeKey.set(key, row); }
      if (row[step - 1] < 0) { row[step - 1] = next++; pts.push([t, lo, hi, -1, (n - step) / n, step / n, 0]); }
      return row[step - 1];
    }
    pts.push([t, a, b, c, i / n, j / n, k / n]); return next++;
  };
  for (let t = 0; t < T; t++) {
    const a = index[t * 3], b = index[t * 3 + 1], c = index[t * 3 + 2];
    if (!chosen[t]) { outIdx[o++] = a; outIdx[o++] = b; outIdx[o++] = c; continue; }
    const id = [];
    for (let i = 0; i <= n; i++) { id[i] = []; for (let j = 0; j <= n - i; j++) id[i][j] = lattice(t, a, b, c, i, j); }
    // walk the lattice in the same turning order as the parent (a, b, c)
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
      outIdx[o++] = id[i + 1][j]; outIdx[o++] = id[i][j + 1]; outIdx[o++] = id[i][j];
      if (i + j < n - 1) { outIdx[o++] = id[i + 1][j]; outIdx[o++] = id[i + 1][j + 1]; outIdx[o++] = id[i][j + 1]; }
    }
  }
  const total = next, P = new Float32Array(total * 3), N = new Float32Array(total * 3);
  P.set(positions); N.set(normals);
  const F = new Float32Array(total * 3); F.set(positions); // the same points on the flat triangles
  const ex = {}; for (const [name, [arr, size]] of Object.entries(extra)) { ex[name] = new Float32Array(total * size); ex[name].set(arr.subarray(0, V * size)); }
  // where each new point comes from, so other attributes can be carried along again later (lerp)
  const from = new Uint32Array(pts.length * 3), wts = new Float32Array(pts.length * 3);
  const exList = Object.entries(extra).map(([name, [arr, size]]) => [ex[name], arr, size]);
  const pa = new Float64Array(3), pb = new Float64Array(3), pc = new Float64Array(3), na = new Float64Array(3), nb = new Float64Array(3), nC = new Float64Array(3);
  const load = (v, p, nn) => { p[0] = positions[v * 3]; p[1] = positions[v * 3 + 1]; p[2] = positions[v * 3 + 2]; nn[0] = normals[v * 3]; nn[1] = normals[v * 3 + 1]; nn[2] = normals[v * 3 + 2]; };
  const dw = (Pi, Pj, Ni) => (Pj[0] - Pi[0]) * Ni[0] + (Pj[1] - Pi[1]) * Ni[1] + (Pj[2] - Pi[2]) * Ni[2];
  for (let p = 0; p < pts.length; p++) {
    const q = pts[p], a = q[1], b = q[2], c0 = q[3], wa = q[4], wb = q[5], edge = c0 < 0, c = edge ? b : c0, wc = edge ? 0 : q[6], out = V + p;
    load(a, pa, na); load(b, pb, nb); load(c, pc, nC);
    from[p * 3] = a; from[p * 3 + 1] = b; from[p * 3 + 2] = c; wts[p * 3] = wa; wts[p * 3 + 1] = wb; wts[p * 3 + 2] = wc;
    const f = fade[a] * wa + fade[b] * wb + (edge ? 0 : fade[c] * wc);
    // the cubic control points of Vlachos et al.: each corner's two edge neighbours pulled onto its tangent plane
    const w12 = dw(pa, pb, na), w21 = dw(pb, pa, nb), w23 = dw(pb, pc, nb), w32 = dw(pc, pb, nC), w31 = dw(pc, pa, nC), w13 = dw(pa, pc, na);
    const s = wa, u = wb, v = wc;
    let nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 3; k++) {
      const P1 = pa[k], P2 = pb[k], P3 = pc[k];
      const b210 = (2 * P1 + P2 - w12 * na[k]) / 3, b120 = (2 * P2 + P1 - w21 * nb[k]) / 3;
      let pn;
      if (edge) pn = P1 * s * s * s + 3 * b210 * s * s * u + 3 * b120 * s * u * u + P2 * u * u * u;
      else {
        const b021 = (2 * P2 + P3 - w23 * nb[k]) / 3, b012 = (2 * P3 + P2 - w32 * nC[k]) / 3, b102 = (2 * P3 + P1 - w31 * nC[k]) / 3, b201 = (2 * P1 + P3 - w13 * na[k]) / 3;
        const E = (b210 + b120 + b021 + b012 + b102 + b201) / 6, Vc = (P1 + P2 + P3) / 3, b111 = E + (E - Vc) / 2;
        pn = P1 * s * s * s + P2 * u * u * u + P3 * v * v * v + 3 * b210 * s * s * u + 3 * b120 * s * u * u + 3 * b201 * s * s * v + 3 * b021 * u * u * v + 3 * b102 * s * v * v + 3 * b012 * u * v * v + 6 * b111 * s * u * v;
      }
      const flat = P1 * s + P2 * u + P3 * v;
      P[out * 3 + k] = flat + f * (pn - flat); F[out * 3 + k] = flat;
      const nk = na[k] * s + nb[k] * u + nC[k] * v; if (k === 0) nx = nk; else if (k === 1) ny = nk; else nz = nk;
    }
    const l = Math.hypot(nx, ny, nz) || 1; N[out * 3] = nx / l; N[out * 3 + 1] = ny / l; N[out * 3 + 2] = nz / l;
    for (const [dst, arr, size] of exList) for (let k = 0; k < size; k++) dst[out * size + k] = arr[a * size + k] * s + arr[b * size + k] * u + (edge ? 0 : arr[c * size + k] * v);
  }
  return { position: P, normal: N, flat: F, index: outIdx, extra: ex, count: total, from, wts, base: V };
}

/** Carry one more per-vertex attribute onto a refined copy: the body's own vertices copied, new points blended. */
export function carry(r, src, size, dst = new Float32Array(r.count * size)) {
  dst.set(src.subarray(0, r.base * size));
  const { from, wts, base } = r, n = from.length / 3;
  for (let p = 0; p < n; p++) {
    const a = from[p * 3], b = from[p * 3 + 1], c = from[p * 3 + 2], wa = wts[p * 3], wb = wts[p * 3 + 1], wc = wts[p * 3 + 2], o = (base + p) * size;
    for (let k = 0; k < size; k++) dst[o + k] = src[a * size + k] * wa + src[b * size + k] * wb + src[c * size + k] * wc;
  }
  return dst;
}
