// A small cloth solver (position based, with a contact that slides along the body's skin).
// Pure maths on flat arrays: the same code sews the garments once on a computer
// (tools/clothes/bake.mjs) and settles them on the body in the app, for every shape and pose.
//
// A garment is a triangle mesh whose edges want the length they have in the flat paper
// pattern, and whose neighbouring triangles want to lie flat. The body is a mesh with normals;
// every cloth point remembers the skin vertex it is nearest to and walks from there over the
// skin's own edges, so a sleeve only ever meets its own arm and never jumps to the ribs.

// Neighbours of each vertex and the triangles round it, packed.
export function meshLinks(index, n) {
  const nb = Array.from({ length: n }, () => new Set()), tc = new Int32Array(n + 1);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2];
    nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); tc[a + 1]++; tc[b + 1]++; tc[c + 1]++;
  }
  const off = new Int32Array(n + 1); for (let v = 0; v < n; v++) { off[v + 1] = off[v] + nb[v].size; tc[v + 1] += tc[v]; }
  const list = new Int32Array(off[n]); for (let v = 0, k = 0; v < n; v++) for (const u of nb[v]) list[k++] = u;
  const at = tc.slice(), tris = new Int32Array(tc[n]);
  for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) tris[at[index[t + k]]++] = t;
  return { off, list, tOff: tc, tris };
}

export function normals(P, index, out = new Float32Array(P.length)) {
  out.fill(0);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    out[a] += x; out[a + 1] += y; out[a + 2] += z; out[b] += x; out[b + 1] += y; out[b + 2] += z; out[c] += x; out[c + 1] += y; out[c + 2] += z;
  }
  for (let i = 0; i < out.length; i += 3) { const l = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1; out[i] /= l; out[i + 1] /= l; out[i + 2] /= l; }
  return out;
}

// The body as something cloth rests on. index: body triangles only. positions may be swapped
// for a new shape or pose with set(); the links stay.
export function createCollider(index, n) {
  const L = meshLinks(index, n);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), tmp = new Float32Array(n * 3);
  return {
    n, index, links: L, P, N,
    // smooth: a few passes that fill navels, nipples and creases the way cloth bridges them
    set(pos, smooth = 2) {
      P.set(pos.subarray ? pos.subarray(0, n * 3) : pos.slice(0, n * 3));
      for (let it = 0; it < smooth * 2; it++) {
        const f = it % 2 ? -0.34 : 0.33;
        for (let v = 0; v < n; v++) {
          let x = 0, y = 0, z = 0; const a = L.off[v], b = L.off[v + 1], c = b - a; const o = v * 3; if (!c) { tmp[o] = P[o]; tmp[o + 1] = P[o + 1]; tmp[o + 2] = P[o + 2]; continue; }
          for (let k = a; k < b; k++) { const u = L.list[k] * 3; x += P[u]; y += P[u + 1]; z += P[u + 2]; }
          tmp[o] = P[o] + (x / c - P[o]) * f; tmp[o + 1] = P[o + 1] + (y / c - P[o + 1]) * f; tmp[o + 2] = P[o + 2] + (z / c - P[o + 2]) * f;
        }
        P.set(tmp);
      }
      normals(P, index, N);
      // but never inside the skin that is drawn
      if (smooth) for (let v = 0; v < n; v++) { const o = v * 3, d = (pos[o] - P[o]) * N[o] + (pos[o + 1] - P[o + 1]) * N[o + 1] + (pos[o + 2] - P[o + 2]) * N[o + 2]; if (d > 0.001) { P[o] += N[o] * d; P[o + 1] += N[o + 1] * d; P[o + 2] += N[o + 2] * d; } }
    },
  };
}

// Edges, and for each inner edge the two points across it, with their flat distance.
export function clothLinks(tris, lengthOf) {
  const edges = new Map(), key = (a, b) => (a < b ? a * 1048576 + b : b * 1048576 + a);
  for (let t = 0; t < tris.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = tris[t + k], b = tris[t + (k + 1) % 3], c = tris[t + (k + 2) % 3], q = key(a, b);
    let e = edges.get(q); if (!e) edges.set(q, (e = { a, b, op: [], t: [] })); e.op.push(c); e.t.push(t);
  }
  const E = [], EL = [], B = [], BL = [];
  for (const e of edges.values()) {
    const l = lengthOf(e.a, e.b, e.t); E.push(e.a, e.b); EL.push(l);
    if (e.op.length === 2) {
      // unfold the two triangles flat across their edge
      const flat = (c, t) => { const la = lengthOf(e.a, c, [t]), lb = lengthOf(e.b, c, [t]), x = (la * la - lb * lb + l * l) / (2 * l || 1); return [x, Math.sqrt(Math.max(0, la * la - x * x))]; };
      const p = flat(e.op[0], e.t[0]), q = flat(e.op[1], e.t[1]);
      B.push(e.op[0], e.op[1]); BL.push(Math.hypot(p[0] - q[0], p[1] + q[1]));
    }
  }
  return { E: Int32Array.from(E), EL: Float32Array.from(EL), B: Int32Array.from(B), BL: Float32Array.from(BL) };
}

// Nearest skin vertex by brute force on a grid, for starting points. allow(v) limits the skin.
export function seedNearest(X, n, body, allow, cell = 0.05) {
  const grid = new Map(), P = body.P, k3 = (x, y, z) => (x + 500) * 1e6 + (y + 500) * 1e3 + z + 500;
  for (let v = 0; v < body.n; v++) { const k = k3(Math.floor(P[v * 3] / cell), Math.floor(P[v * 3 + 1] / cell), Math.floor(P[v * 3 + 2] / cell)); let g = grid.get(k); if (!g) grid.set(k, (g = [])); g.push(v); }
  const out = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2], cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
    let best = -1, bd = Infinity;
    for (let r = 0; r < 14; r++) {
      if (best >= 0 && bd < ((r - 1) * cell) ** 2) break;
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) {
        if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) !== r) continue;
        const g = grid.get(k3(cx + a, cy + b, cz + c)); if (!g) continue;
        for (const v of g) { if (allow && !allow(i, v)) continue; const d = (P[v * 3] - x) ** 2 + (P[v * 3 + 1] - y) ** 2 + (P[v * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = v; } }
      }
    }
    out[i] = best < 0 ? 0 : best;
  }
  return out;
}

// cloth: { n, E, EL, B, BL, gap: Float32Array per point (how far off the skin it rests) }
export function createCloth(def) {
  const n = def.n, X = new Float32Array(n * 3), V = new Float32Array(n * 3), near = new Int32Array(n);
  const touch = new Uint8Array(n);
  const S = {
    ...def, X, V, near, touch,
    stiff: 1, squeeze: 0.35, bend: 0.12, drag: 0.94, grip: 0.35, fall: 2.5e-5, pad: null, hold: null, anchor: null, firm: null, // firm: how much stiffer each bend is (a sewn hem); hold: points kept near their anchor (a waistband)
  };
  S.start = (pos, seeds) => { X.set(pos); V.fill(0); near.set(seeds); };
  // one step: move, hold the pattern's lengths, stay off the skin
  S.step = (body, opt = {}) => {
    const { E, EL, B, BL, gap, firm } = S, g = S.fall * (opt.gravity ?? 1), drag = S.drag, iters = opt.iters || 1;
    for (let i = 0; i < n; i++) {
      const o = i * 3;
      let vx = V[o] * drag, vy = V[o + 1] * drag - g, vz = V[o + 2] * drag;
      const sp = Math.hypot(vx, vy, vz); if (sp > 0.012) { const k = 0.012 / sp; vx *= k; vy *= k; vz *= k; }
      V[o] = X[o]; V[o + 1] = X[o + 1]; V[o + 2] = X[o + 2];
      X[o] += vx; X[o + 1] += vy; X[o + 2] += vz;
    }
    const back = S.flip = !S.flip, m = EL.length, mb = BL.length, ks = S.stiff * 0.5, kc = S.squeeze * 0.5, kb = S.bend * 0.5;
    for (let it = 0; it < iters; it++) {
      for (let q = 0; q < mb; q++) {
        const c = back ? mb - 1 - q : q, a = B[c * 2] * 3, b = B[c * 2 + 1] * 3, dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d2 = dx * dx + dy * dy + dz * dz, L = BL[c];
        if (d2 >= L * L || d2 < 1e-12) continue; const d = Math.sqrt(d2), f = (firm ? Math.min(0.5, kb * firm[c]) : kb) * (d - L) / d;
        X[a] += dx * f; X[a + 1] += dy * f; X[a + 2] += dz * f; X[b] -= dx * f; X[b + 1] -= dy * f; X[b + 2] -= dz * f;
      }
      for (let q = 0; q < m; q++) {
        const c = back ? m - 1 - q : q, a = E[c * 2] * 3, b = E[c * 2 + 1] * 3, dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, L = EL[c], f = (d > L ? ks : kc) * (d - L) / d;
        X[a] += dx * f; X[a + 1] += dy * f; X[a + 2] += dz * f; X[b] -= dx * f; X[b + 1] -= dy * f; X[b + 2] -= dz * f;
      }
    }
    S.contact(body, opt.grip ?? S.grip);
    for (let i = 0; i < n * 3; i++) V[i] = X[i] - V[i];
  };
  // Keep every point off the skin, and let it drag a little where it touches. V holds the
  // positions at the start of the step here.
  S.contact = (body, grip) => {
    const { P, N, links: { off, list, tOff, tris }, index } = body, { gap, pad, hold, anchor } = S;
    for (let i = 0; i < n; i++) {
      const o = i * 3; if (X[o + 1] < 0.003) X[o + 1] = 0.003; // the floor
      let x = X[o], y = X[o + 1], z = X[o + 2], v = near[i], p = v * 3;
      let bd = (P[p] - x) ** 2 + (P[p + 1] - y) ** 2 + (P[p + 2] - z) ** 2;
      for (let hop = 0; hop < 6; hop++) {
        let nv = v; for (let k = off[v]; k < off[v + 1]; k++) { const u = list[k] * 3, d = (P[u] - x) ** 2 + (P[u + 1] - y) ** 2 + (P[u + 2] - z) ** 2; if (d < bd) { bd = d; nv = list[k]; } }
        if (nv === v) break; v = nv;
      }
      near[i] = v; p = v * 3; touch[i] = 0;
      if (hold && hold[i]) { const k = hold[i] * 0.3; x += (anchor[o] - x) * k; y += (anchor[o + 1] - y) * k; z += (anchor[o + 2] - z) * k; X[o] = x; X[o + 1] = y; X[o + 2] = z; }
      const want = pad ? Math.max(gap[i], pad[v] + gap[i]) : gap[i];
      if ((x - P[p]) * N[p] + (y - P[p + 1]) * N[p + 1] + (z - P[p + 2]) * N[p + 2] > want + 0.012) continue;
      // nearest point on the triangles round it, with the normal blended across
      let best = Infinity, qx = 0, qy = 0, qz = 0, mx = 0, my = 0, mz = 0, w2 = want;
      for (let k = tOff[v]; k < tOff[v + 1]; k++) {
        const t = tris[k], a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3;
        const abx = P[b] - P[a], aby = P[b + 1] - P[a + 1], abz = P[b + 2] - P[a + 2], acx = P[c] - P[a], acy = P[c + 1] - P[a + 1], acz = P[c + 2] - P[a + 2], apx = x - P[a], apy = y - P[a + 1], apz = z - P[a + 2];
        const d00 = abx * abx + aby * aby + abz * abz, d01 = abx * acx + aby * acy + abz * acz, d11 = acx * acx + acy * acy + acz * acz, d20 = apx * abx + apy * aby + apz * abz, d21 = apx * acx + apy * acy + apz * acz, den = d00 * d11 - d01 * d01 || 1e-12;
        let s = (d11 * d20 - d01 * d21) / den, r = (d00 * d21 - d01 * d20) / den;
        if (s < 0) s = 0; if (r < 0) r = 0; const sum = s + r; if (sum > 1) { s /= sum; r /= sum; } const u = 1 - s - r;
        const cx = P[a] * u + P[b] * s + P[c] * r, cy = P[a + 1] * u + P[b + 1] * s + P[c + 1] * r, cz = P[a + 2] * u + P[b + 2] * s + P[c + 2] * r, d = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
        if (d < best) { best = d; qx = cx; qy = cy; qz = cz; mx = N[a] * u + N[b] * s + N[c] * r; my = N[a + 1] * u + N[b + 1] * s + N[c + 1] * r; mz = N[a + 2] * u + N[b + 2] * s + N[c + 2] * r; if (pad) w2 = gap[i] + pad[index[t]] * u + pad[index[t + 1]] * s + pad[index[t + 2]] * r; }
      }
      const h = (x - qx) * mx + (y - qy) * my + (z - qz) * mz, l2 = mx * mx + my * my + mz * mz || 1; if (h >= w2 * Math.sqrt(l2)) continue;
      const f = (w2 * Math.sqrt(l2) - h) / l2; touch[i] = 1;
      let nx = x + mx * f, ny = y + my * f, nz = z + mz * f;
      const hb = hold && hold[i] ? 0 : grip;
      if (hb) { // hold back part of the slide along the skin
        const sx = nx - V[o], sy = ny - V[o + 1], sz = nz - V[o + 2], along = (sx * mx + sy * my + sz * mz) / l2;
        nx -= (sx - mx * along) * hb; ny -= (sy - my * along) * hb; nz -= (sz - mz * along) * hb;
      }
      X[o] = nx; X[o + 1] = ny; X[o + 2] = nz;
    }
  };
  return S;
}
