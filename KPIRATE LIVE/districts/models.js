// Sculpts every emblem (ship, goat, crane, lighthouse, bridge, astrolabe) and the store charts.
// Pure geometry, no libraries: runs in a worker, or on the page if workers are unavailable.
// Every surface carries position, normal, colour, material (rough, metal, glow) and motion (kind, amount).
// Motion kinds: 0 still, 1 cloth in the wind, 2 wing beat, 3 spin about the y axis, 4 travel along x.
(function (root) {
'use strict';
const PI = Math.PI, TAU = PI * 2, { sin, cos, sqrt, abs, min, max, pow, floor, hypot, random } = Math;
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => min(b, max(a, x));
const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const v3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const hex = h => [1, 3, 5].map(i => pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ── mesh accumulator ──
function Mesh() { this.p = []; this.n = []; this.c = []; this.m = []; this.a = []; this.extra = []; this.X = null; }
const val = (f, d, u, v, p) => f === undefined ? d : typeof f === 'function' ? f(u, v, p) : f;
function norm(a) { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
Mesh.prototype.v = function (p, n, c, m, a) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2]); this.m.push(m[0], m[1], m[2]); this.a.push(a[0], a[1]); };
// a surface from a function of (u, v); o: col, mat, anim, flat
Mesh.prototype.grid = function (nu, nv, f, o) {
  const P = [], N = [], X = this.X;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(X ? X(q) : q); }
  const at = (i, j) => P[j * (nu + 1) + i];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    let du = sub(at(min(i + 1, nu), j), at(max(i - 1, 0), j)), dv = sub(at(i, min(j + 1, nv)), at(i, max(j - 1, 0)));
    if (hypot(...du) < 1e-6) { const k = j < nv / 2 ? 1 : -1; du = sub(at(min(i + 1, nu), j + k), at(max(i - 1, 0), j + k)); }
    if (hypot(...dv) < 1e-6) { const k = i < nu / 2 ? 1 : -1; dv = sub(at(i + k, min(j + 1, nv)), at(i + k, max(j - 1, 0))); }
    { const q = norm(cross(du, dv)); N.push(hypot(...q) < 0.5 ? [0, 1, 0] : q); }
  }
  const put = (i, j, fn) => { const k = j * (nu + 1) + i, u = i / nu, v = j / nv, p = P[k]; this.v(p, fn || N[k], val(o.col, [1, 1, 1], u, v, p), val(o.mat, [0.6, 0, 0], u, v, p), val(o.anim, this.da || [0, 0], u, v, p)); };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const t = o.flat ? norm(cross(sub(at(i + 1, j), at(i, j)), sub(at(i, j + 1), at(i, j)))) : null;
    put(i, j, t); put(i + 1, j, t); put(i + 1, j + 1, t); put(i, j, t); put(i + 1, j + 1, t); put(i, j + 1, t);
  }
};
function spline(pts) {
  return t => { const n = pts.length - 1, x = cl(t, 0, 1) * n, i = min(floor(x), n - 1), f = x - i, a = pts[max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[min(i + 2, n)];
    return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
}
Mesh.prototype.tube = function (path, r, nl, ns, o) {
  const f = Array.isArray(path) ? (path.length === 2 ? t => v3(path[0], path[1], t) : spline(path)) : path, R = typeof r === 'function' ? r : () => r, fr = [];
  let up = null;
  for (let i = 0; i <= nl; i++) { const t = i / nl, T = norm(sub(f(min(t + 0.001, 1)), f(max(t - 0.001, 0)))); if (!up) up = abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const S = norm(cross(T, up)), U = cross(S, T); up = U; fr.push([f(t), S, U, R(t)]); }
  this.grid(ns, nl, (u, v) => { const [c, S, U, q] = fr[Math.round(v * nl)], a = u * TAU; return [0, 1, 2].map(k => c[k] + q * (cos(a) * S[k] + sin(a) * U[k])); }, o);
};
Mesh.prototype.lathe = function (prof, seg, org, o) { this.grid(seg, prof.length - 1, (u, v) => { const [r, y] = prof[Math.round(v * (prof.length - 1))], a = u * TAU; return [org[0] + r * cos(a), org[1] + y, org[2] + r * sin(a)]; }, o); };
Mesh.prototype.ball = function (c, r, o, n) { n = n || 10; this.grid(n, n, (u, v) => { const a = u * TAU, b = v * PI; return [c[0] + r * sin(b) * cos(a), c[1] - r * cos(b), c[2] + r * sin(b) * sin(a)]; }, o); };
Mesh.prototype.box = function (c, s, o) {
  const h = s.map(x => x / 2), F = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  for (const [a, b, d] of F) for (const g of [-1, 1]) this.grid(1, 1, (u, v) => { const q = [0, 0, 0]; q[a] = (u - 0.5) * s[a]; q[b] = (v - 0.5) * s[b] * g; q[d] = g * h[d]; return [c[0] + q[0], c[1] + q[1], c[2] + q[2]]; }, Object.assign({ flat: 1 }, o));
};

// ── distance fields, meshed with surface nets ──
function hash3(x, y, z) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function noise(x, y, z) {
  const i = floor(x), j = floor(y), k = floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const l = (q, r) => mix(mix(hash3(i, j + q, k + r), hash3(i + 1, j + q, k + r), a), 0, 0);
  return mix(mix(l(0, 0), l(1, 0), b), mix(l(0, 1), l(1, 1), b), c);
}
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
function cap(p, a, b, r0, r1) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], X = p[0] - a[0], Y = p[1] - a[1], Z = p[2] - a[2], t = cl((X * x + Y * y + Z * z) / (x * x + y * y + z * z), 0, 1); return hypot(X - x * t, Y - y * t, Z - z * t) - mix(r0, r1, t); }
Mesh.prototype.field = function (f, lo, hi, h, o) {
  const n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / h / 4) * 4 + 1), G = new Float32Array(n[0] * n[1] * n[2]), ix = (i, j, k) => i + n[0] * (j + n[1] * k), q = [0, 0, 0];
  const ev = (i, j, k) => { q[0] = lo[0] + i * h; q[1] = lo[1] + j * h; q[2] = lo[2] + k * h; return f(q); };
  for (let K = 0; K < n[2]; K += 4) for (let J = 0; J < n[1]; J += 4) for (let I = 0; I < n[0]; I += 4) {
    const d = ev(min(I + 1.5, n[0] - 1), min(J + 1.5, n[1] - 1), min(K + 1.5, n[2] - 1)), far = abs(d) > h * 5.5;
    for (let k = K; k < min(K + 4, n[2]); k++) for (let j = J; j < min(J + 4, n[1]); j++) for (let i = I; i < min(I + 4, n[0]); i++) G[ix(i, j, k)] = far ? d : ev(i, j, k);
  }
  const V = new Map(), cell = (i, j, k) => {
    const key = ix(i, j, k); if (V.has(key)) return V.get(key);
    let s = [0, 0, 0], c = 0;
    for (const [a, b] of EDGES) { const A = CORN[a], B = CORN[b], x = G[ix(i + A[0], j + A[1], k + A[2])], y = G[ix(i + B[0], j + B[1], k + B[2])]; if (x < 0 !== y < 0) { const t = x / (x - y); for (let m = 0; m < 3; m++) s[m] += mix(A[m], B[m], t); c++; } }
    const p = [lo[0] + h * (i + s[0] / c), lo[1] + h * (j + s[1] / c), lo[2] + h * (k + s[2] / c)], e = h * (o.ne || 0.6), g = [0, 1, 2].map(m => { const a = p.slice(), b = p.slice(); a[m] += e; b[m] -= e; return f(a) - f(b); });
    const r = [p, norm(g)]; V.set(key, r); return r;
  };
  const X = this.X, put = (w) => { const p = X ? X(w[0]) : w[0]; let nn = w[1]; if (X) { const z = X([0, 0, 0]); nn = norm(sub(X(nn), z)); } this.v(p, nn, val(o.col, [1, 1, 1], w[1], 0, w[0]), val(o.mat, [0.7, 0, 0], w[1], 0, w[0]), val(o.anim, [0, 0], 0, 0, p)); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const a = G[ix(i, j, k)] < 0;
    for (let d = 0; d < 3; d++) { const e = [0, 0, 0]; e[d] = 1; if (a === G[ix(i + e[0], j + e[1], k + e[2])] < 0) continue;
      const u = [0, 0, 0], w = [0, 0, 0]; u[(d + 1) % 3] = 1; w[(d + 2) % 3] = 1;
      const c = [cell(i, j, k), cell(i - u[0], j - u[1], k - u[2]), cell(i - u[0] - w[0], j - u[1] - w[1], k - u[2] - w[2]), cell(i - w[0], j - w[1], k - w[2])];
      put(c[0]); put(c[1]); put(c[2]); put(c[0]); put(c[2]); put(c[3]); }
  }
};
const CORN = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
// a boulder: the space inside a handful of random planes, plus an optional level top
function rock(R, c, r, top) {
  const P = []; for (let i = 0; i < 15; i++) { const a = R() * TAU, y = mix(-0.25, 0.62, R()), s = sqrt(1 - y * y); P.push([cos(a) * s, y, sin(a) * s, mix(0.72, 1.06, R()) * r]); }
  return p => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; let d = top === undefined ? -9 : p[1] - top; for (const q of P) d = max(d, x * q[0] + y * q[1] * 0.8 + z * q[2] - q[3]); d = max(d, (hypot(x, z) - r * (1.14 - 0.5 * cl((y + r * 0.2) / r, 0, 1.4))) * 0.85); return max(d, -p[1] - 1.2); };
}

// ── Cincinnati: a three-masted ship ──
function ship() {
  const M = new Mesh(), wood = hex('#5a3018'), dark = hex('#2a160c'), gold = [1.0, 0.66, 0.22], cob = hex('#1746ff'), ivo = hex('#f3ead6'), red = hex('#e0261b'), rope = [0.10, 0.075, 0.05];
  const beam = s => s < 0.7 ? mix(1.95, 2.75, ss(0, 0.42, s)) : 2.75 * sqrt(max(1 - pow((s - 0.7) / 0.3, 2.1), 0));
  const topY = s => 2.7 + 1.5 * ss(0.36, 0.30, s) + 1.0 * ss(0.19, 0.13, s) + 0.9 * (1 - s) * (1 - s) + 1.05 * ss(0.72, 1, s);
  const hull = (s, v, g) => { const yk = -1.5 + 2.4 * pow(ss(0.8, 1, s), 2), yt = topY(s); return [mix(-9, 8.7, s) + v * 1.5 * ss(0.8, 1, s) - (1 - s) * (1 - s) * v * 0.9, mix(yk, yt, v), g * beam(s) * pow(sin(min(v * 1.25, 1) * PI / 2), 0.62) * (1 - 0.16 * ss(0.55, 1, v))]; };
  for (const g of [-1, 1]) {
    M.grid(96, 26, (u, v) => hull(u, v, g), { col: (u, v, p) => { const pl = 0.72 + 0.5 * noise(p[0] * 0.9, p[1] * 7, g * 3); const seam = (v * 26 % 2 < 1) ? 0.82 : 1.1; const k = v > 0.78 && v < 0.9 ? cob.map(x => x * 0.8 + 0.01) : v3(dark, wood, ss(0.2, 0.6, v)); return k.map(x => x * pl * seam); }, mat: [0.42, 0, 0] });
    for (const [v, r, c, m] of [[1, 0.13, gold, [0.24, 1, 0]], [0.905, 0.07, gold, [0.24, 1, 0]], [0.775, 0.07, gold, [0.24, 1, 0]], [0.52, 0.055, ivo, [0.5, 0, 0]]]) M.tube(t => { const q = hull(mix(0.005, 0.992, t), v, g); q[2] += g * 0.04; return q; }, r, 70, 6, { col: c, mat: m });
    for (let i = 0; i < 9; i++) { const q = hull(0.3 + i * 0.058, 0.655, g); M.box([q[0], q[1], q[2] + g * 0.02], [0.46, 0.44, 0.16], { col: [1, 0.55, 0.16], mat: [0.5, 0, 2.6] }); M.tube([[q[0], q[1] - 0.02, q[2]], [q[0], q[1] + 0.04, q[2] + g * 0.72]], 0.12, 1, 8, { col: [0.05, 0.05, 0.06], mat: [0.3, 0.9, 0] }); M.extra.push({ p: [q[0], q[1], q[2] + g * 0.25], c: [1, 0.55, 0.18], s: 2.6 }); }
  }
  M.grid(60, 6, (u, v) => { const q = hull(mix(0.005, 0.97, u), 0.9, 1), y = topY(mix(0.005, 0.97, u)) - 0.62; return [q[0], y, mix(-q[2], q[2], v)]; }, { col: (u, v) => wood.map(x => x * (1.3 + 0.35 * sin(v * 60))), mat: [0.7, 0, 0] });
  M.grid(12, 12, (u, v) => { const a = hull(0, v, 1); return [a[0], a[1], mix(-a[2], a[2], u)]; }, { col: wood, mat: [0.45, 0, 0] });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) M.box([-9.72 - r * 0.24, 3.5 + r * 1.35, (i - 2) * 0.66], [0.16, 0.86, 0.44], { col: [1, 0.6, 0.2], mat: [0.4, 0, 3] });
  for (const r of [3.0, 4.3, 5.6]) M.tube([[-9.72 - (r - 3) * 0.16, r, -1.95], [-9.72 - (r - 3) * 0.16, r, 1.95]], 0.09, 2, 6, { col: gold, mat: [0.24, 1, 0] });
  for (const z of [-1.3, 0, 1.3]) { M.tube([[-9.9, 6, z], [-10.1, 7.1, z]], 0.05, 1, 6, { col: gold, mat: [0.25, 1, 0] }); M.ball([-10.1, 7.35, z], 0.3, { col: [1, 0.62, 0.2], mat: [0.3, 0, 5] }); M.extra.push({ p: [-10.1, 7.35, z], c: [1, 0.6, 0.2], s: 5 }); }
  // masts, yards, sails
  const masts = [[-5.4, 14.6, 0.8], [0.1, 19, 1], [5.6, 16.4, 0.88]];
  masts.forEach(([x, H, k], mi) => {
    M.tube([[x, 2, 0], [x - 0.25, H, 0]], t => mix(0.27, 0.09, t) * (0.7 + 0.3 * k), 14, 10, { col: wood.map(c => c * 1.1), mat: [0.5, 0, 0] });
    const lev = [[0.27, 0.53, 4.1, 3.5], [0.55, 0.76, 3.35, 2.6], [0.78, 0.92, 2.45, 1.75]];
    lev.forEach(([a, b, wb, wt], j) => {
      const y0 = a * H + 0.25, y1 = b * H, W0 = wb * k * 1.1, W1 = wt * k * 1.1, blue = (j + (mi === 1 ? 0 : 0)) % 2 === 0;
      M.tube([[x, y1 + 0.12, -W1 - 0.5], [x + 0.06, y1 + 0.22, 0], [x, y1 + 0.12, W1 + 0.5]], t => mix(0.05, 0.13, sin(t * PI)), 10, 6, { col: dark, mat: [0.5, 0, 0] });
      M.grid(22, 16, (u, v) => { const w = mix(W0, W1, v), bel = (1.5 * k) * pow(sin(PI * mix(0.08, 1, v) * 0.97), 0.8) * (1 - pow(abs(2 * u - 1), 2.4) * 0.75); return [x + 0.18 + bel * 1.15, mix(y0, y1, v) + 0.55 * (1 - v) * (1 - pow(2 * u - 1, 2)), (u * 2 - 1) * w * (1 - 0.06 * sin(PI * v))]; },
        { col: (u, v) => { const c = blue ? cob : ivo, seam = abs((u * 7) % 1 - 0.5) > 0.47 ? 0.72 : 1, band = v < 0.045 || v > 0.965 ? 0.7 : 1; return c.map(q => q * seam * band); }, mat: [0.62, 0, 0], anim: (u, v) => [1, 0.1 * sin(PI * u) * (1.15 - v)] });
    });
    M.lathe([[0.01, 0], [0.55, 0.05], [0.72, 0.55], [0.66, 0.55], [0.5, 0.12]], 14, [x - 0.1, 0.545 * H - 0.12, 0], { col: wood, mat: [0.5, 0, 0] });
    M.grid(18, 4, (u, v) => [x - 0.25 + u * 2.9 * k, H - 0.1 - (1 - v) * mix(0.72, 0.16, u) - u * 0.2 + 0.28 * (1 - u), 0], { col: red, mat: [0.6, 0, 0.35], anim: u => [1, 0.34 * u] });
    for (const g of [-1, 1]) { for (let i = 0; i < 5; i++) { const s = cl((x - 1.1 + i * 0.45 + 9) / 17.7, 0.02, 0.97), q = hull(s, 1, g); M.tube([q, [x - 0.1, 0.53 * H, g * 0.12]], 0.028, 2, 4, { col: rope, mat: [0.9, 0, 0] }); }
      for (let r = 1; r < 9; r++) { const t = r / 10, A = hull(cl((x - 1.1 + 9) / 17.7, 0.02, 0.97), 1, g), B = hull(cl((x + 0.7 + 9) / 17.7, 0.02, 0.97), 1, g), E = [x - 0.1, 0.53 * H, g * 0.12]; M.tube([v3(A, E, t), v3(B, E, t)], 0.02, 1, 4, { col: rope, mat: [0.9, 0, 0] }); } }
  });
  const bs = [[9.3, 4.7, 0], [14.2, 7.0, 0]]; M.tube(bs, t => mix(0.24, 0.07, t), 6, 8, { col: wood, mat: [0.5, 0, 0] });
  M.ball([10.3, 4.5, 0], 0.36, { col: gold, mat: [0.2, 1, 0] });
  const stay = (a, b) => M.tube([a, v3(a, b, 0.5).map((x, i) => i === 1 ? x - 0.15 : x), b], 0.026, 8, 4, { col: rope, mat: [0.9, 0, 0] });
  stay([5.4, 15.9, 0], bs[1]); stay([5.5, 9.2, 0], [12, 6, 0]); stay([-0.1, 18.4, 0], [5.4, 14.6, 0]); stay([-5.6, 14, 0], [0, 12.4, 0]); stay([-5.6, 14.2, 0], [-9.8, 6.3, 0]);
  const tri = (a, b, c, col, bel) => M.grid(14, 14, (u, v) => { const p = v3(v3(a, b, u), c, v), k = sin(PI * u) * sin(PI * v) * bel; return [p[0], p[1], p[2] + k]; }, { col, mat: [0.62, 0, 0], anim: (u, v) => [1, 0.1 * sin(PI * u) * (1 - v)] });
  tri([7.0, 5.4, 0.1], [13.7, 7.1, 0], [5.7, 14.6, 0], ivo, 1.9); tri([6.6, 5.1, 0.4], [11.4, 6.2, 0.2], [5.7, 11.2, 0.2], cob, 1.7);
  M.grid(14, 12, (u, v) => { const a = [-5.7, 5.7, 0], b = [-10.3, 6.7, 0], c = [-5.75, 10.3, 0], d = [-9.0, 12, 0], p = v3(v3(a, b, u), v3(c, d, u), v); p[2] += sin(PI * u) * sin(PI * v) * 1.3; return p; }, { col: ivo, mat: [0.62, 0, 0], anim: (u, v) => [1, 0.09 * sin(PI * u) * sin(PI * v)] });
  M.tube([[-5.5, 5.6, 0], [-10.6, 6.7, 0]], 0.09, 3, 6, { col: dark, mat: [0.5, 0, 0] }); M.tube([[-5.5, 10.2, 0], [-9.3, 12.3, 0]], 0.08, 3, 6, { col: dark, mat: [0.5, 0, 0] });
  return M;
}

// ── KPOD Goats: a horned goat on a crag ──
function goat() {
  const M = new Mesh(), R = rng(11), B = 7.3, fur = hex('#f4f0e4'), hoof = [0.03, 0.03, 0.035];
  const rocks = [rock(R, [0.2, 2.6, 0], 5.0, B), rock(R, [3.1, 3.4, 0.5], 4.9, B + 1.05), rock(R, [-3.6, 1.2, 1.5], 4.0), rock(R, [2.6, 0.6, 3.4], 3.3), rock(R, [6.1, 0.2, -1.2], 3.6), rock(R, [-5.9, -0.4, -1.2], 3.3), rock(R, [-1.6, 0.2, 4.1], 2.9), rock(R, [-0.5, 1.5, -3.2], 4.4)];
  const step = p => max(rocks[1](p), 1.55 - p[0]);
  const rf = p => { let d = min(rocks[0](p), step(p)); for (let i = 2; i < rocks.length; i++) d = min(d, rocks[i](p)); return d + 0.16 * (noise(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3) - 0.5); };
  M.field(rf, [-10, -1, -8], [10.5, 9.2, 8], 0.24, { ne: 0.25, mat: [0.5, 0.15, 0], col: (n, _, p) => { const q = noise(p[0] * 0.8 + 9, p[1] * 2.2, p[2] * 0.8), moss = ss(0.55, 0.95, n[1]) * ss(0.35, 0.7, noise(p[0] * 0.9, 3, p[2] * 0.9)); return v3([0.055 + 0.07 * q, 0.075 + 0.075 * q, 0.08 + 0.07 * q], [0.03, 0.30, 0.14], moss * 0.75); } });
  const q = [0, 0, 0], leg = (p, a, b, c, r) => smin(cap(p, a, b, r, r * 0.55), cap(p, b, c, r * 0.5, r * 0.36), 0.2);
  const gf = P => {
    const p = [P[0], P[1] - B, P[2]]; let d = smin(cap(p, [1.5, 4.05, 0], [-1.7, 3.95, 0], 1.38, 1.22), cap(p, [1.7, 4.7, 0], [0.4, 4.6, 0], 0.95, 0.7), 0.9);
    d = smin(d, cap(p, [1.9, 4.7, 0], [3.05, 6.35, 0], 1.08, 0.66), 0.7); d = smin(d, cap(p, [3.1, 6.65, 0], [4.45, 5.75, 0], 0.66, 0.36), 0.35); d = smin(d, cap(p, [2.5, 4.4, 0], [2.6, 3.1, 0], 0.7, 0.35), 0.6);
    for (const g of [-1, 1]) { d = smin(d, cap(p, [2.85, 6.85, g * 0.5], [2.35, 6.75, g * 1.45], 0.24, 0.07), 0.15); d = smin(d, cap(p, [3.7, 6.62, g * 0.38], [3.5, 6.75, g * 0.42], 0.16, 0.14), 0.12); }
    d = smin(d, leg(p, [1.75, 3.3, 0.62], [2.65, 2.45, 0.66], [2.55, 1.3, 0.66], 0.62), 0.35); d = smin(d, leg(p, [1.5, 3.3, -0.62], [1.35, 1.8, -0.66], [1.05, 0.25, -0.6], 0.62), 0.35);
    d = smin(d, leg(p, [-1.9, 3.5, 0.62], [-2.5, 1.9, 0.72], [-1.95, 0.25, 0.68], 0.8), 0.4); d = smin(d, leg(p, [-1.6, 3.5, -0.62], [-1.75, 1.9, -0.72], [-1.1, 0.25, -0.68], 0.8), 0.4);
    d = smin(d, cap(p, [-2.8, 4.6, 0], [-3.45, 5.15, 0], 0.34, 0.1), 0.3); d = smin(d, cap(p, [4.15, 5.35, 0], [3.95, 4.15, 0], 0.27, 0.03), 0.2);
    if (d < 0.5) d -= 0.13 * (noise(p[0] * 3.4, p[1] * 1.1 + p[0], p[2] * 3.4) - 0.5) * ss(1.2, 3.2, p[1]) + 0.05 * (noise(p[0] * 8, p[1] * 2.4, p[2] * 8) - 0.5);
    return d;
  };
  M.field(gf, [-4.2, B - 0.2, -2.4], [5.4, B + 8, 2.4], 0.11, { ne: 0.55, mat: (n, _, p) => p[1] - B < 0.34 ? [0.3, 0, 0] : [0.82, 0, 0], col: (n, _, P) => { const y = P[1] - B, x = P[0]; if (y < 0.34 || (x > 2.1 && y < 1.52)) return hoof; const k = 0.74 + 0.42 * noise(x * 4, y * 1.3, P[2] * 4), mz = ss(4.3, 4.75, x) * ss(4.9, 5.5, y); return v3(fur.map(c => c * k), [0.10, 0.07, 0.06], mz * 0.8); } });
  for (const g of [-1, 1]) {
    M.ball([3.68, B + 6.42, g * 0.56], 0.115, { col: [0.3, 1, 0.55], mat: [0.15, 0, 3] }, 8); M.extra.push({ p: [3.7, B + 6.42, g * 0.66], c: [0.4, 1, 0.6], s: 1.6 });
    M.tube(t => { const a = mix(-0.15, 3.5, t), r = mix(2.25, 2.55, t); return [0.98 + r * cos(a), B + 7.35 + r * 1.08 * sin(a), g * (0.3 + 1.25 * t * t + 0.35 * t)]; }, t => mix(0.44, 0.05, pow(t, 1.25)) * (1 + 0.13 * pow(0.5 + 0.5 * sin(t * 88), 3)), 150, 14, { col: (u, v) => v3([0.95, 0.62, 0.26], [0.30, 0.17, 0.07], ss(0.45, 1, v)), mat: [0.26, 0.85, 0] });
  }
  return M;
}

// ── Michiana: a sandhill crane over the marsh ──
function crane() {
  const M = new Mesh(), sil = hex('#cfc6e6'), dk = hex('#3b2a63'), vio = hex('#8a63d8');
  const bird = (S, C, hi) => {
    const X = p => [C[0] + p[0] * S, C[1] + p[1] * S, C[2] + p[2] * S]; M.X = X; M.da = hi ? null : [5, C[3]]; const an = (u, v, p) => hi ? abs(p[2]) > 0.5 ? [2, 1] : [0, 0] : [5, C[3]];
    const seg = hi ? 1 : 0.4;
    if (hi) {
      const f = p => { let d = smin(cap(p, [-1.7, 0, 0], [1.0, 0.25, 0], 0.5, 0.86), cap(p, [-0.4, 0.05, 0], [0.9, 0.2, 0], 0.88, 0.9), 0.5); d = smin(d, cap(p, [1.3, 0.4, 0], [2.7, 0.95, 0], 0.55, 0.3), 0.6); d = smin(d, cap(p, [2.7, 0.95, 0], [4.3, 1.0, 0], 0.3, 0.24), 0.3); d = smin(d, cap(p, [4.3, 1.0, 0], [5.7, 1.35, 0], 0.24, 0.2), 0.3); return smin(d, cap(p, [5.8, 1.42, 0], [6.2, 1.38, 0], 0.33, 0.24), 0.2); };
      M.field(f, [-2.6, -1.2, -1.2], [6.8, 2, 1.2], 0.1, { mat: [0.55, 0, 0], col: (n, _, p) => p[0] > 5.62 && p[1] > 1.42 ? [1, 0.05, 0.06] : v3(sil, [0.95, 0.93, 1], ss(4.5, 5.8, p[0])).map(c => c * (0.75 + 0.4 * noise(p[0] * 5, p[1] * 5, p[2] * 5))) });
      for (const g of [-1, 1]) M.ball([6.0, 1.46, g * 0.27], 0.07, { col: [1, 0.7, 0.2], mat: [0.2, 0, 2.5] }, 6);
    } else M.tube([[-2.2, 0, 0], [-0.4, 0.1, 0], [1.2, 0.4, 0], [3, 1, 0], [6.2, 1.4, 0]], t => 0.12 + 0.75 * pow(sin(PI * min(t * 1.7, 1)), 1.5), 12, 6, { col: sil, mat: [0.6, 0, 0] });
    M.tube([[6.25, 1.4, 0], [7.9, 1.22, 0]], t => mix(0.15, 0.015, t), 5, 8, { col: [0.10, 0.09, 0.11], mat: [0.3, 0, 0] });
    for (const g of [-1, 1]) { M.tube([[-1.7, -0.25, g * 0.22], [-4, -0.5, g * 0.24], [-6.3, -0.62, g * 0.16]], t => mix(0.13, 0.06, t), 8, 6, { col: [0.05, 0.045, 0.07], mat: [0.4, 0, 0] }); for (const k of [-0.16, 0, 0.16]) M.tube([[-6.3, -0.62, g * 0.16], [-7.3, -0.7, g * 0.16 + k]], 0.035, 2, 5, { col: [0.05, 0.045, 0.07], mat: [0.4, 0, 0] }); }
    const fea = (r, d, up, L, W, c0, c1) => M.grid(hi ? 4 : 2, hi ? 9 : 3, (u, v) => { const w = W * pow(sin(PI * pow(mix(0.06, 1, v), 0.62)), 0.6), sd = norm(cross(d, up)), x = (u - 0.5) * 2, dr = -0.055 * L * v * v; return [0, 1, 2].map(k => r[k] + d[k] * L * v + sd[k] * w * x + up[k] * (dr + w * 0.28 * (1 - x * x))); }, { col: (u, v) => v3(c0, c1, ss(0.35, 1, v)).map(q => q * (abs(u - 0.5) < 0.13 ? 0.62 : 1)), mat: [0.5, 0, 0], anim: an });
    for (const g of [-1, 1]) {
      const bone = spline([[0.7, 0.55, g * 0.5], [1.05, 1.15, g * 2.2], [1.75, 1.7, g * 4.1], [1.35, 2.0, g * 6.0], [0.7, 2.2, g * 7.4]]);
      M.tube(bone, t => mix(0.42, 0.07, pow(t, 0.8)), 18, 8, { col: sil, mat: [0.55, 0, 0], anim: an });
      const up = norm([0, 1, -g * 0.3]), n1 = hi ? 17 : 7, n2 = hi ? 11 : 6;
      for (let i = 0; i < n1; i++) { const t = mix(0.03, 0.74, i / (n1 - 1)); fea(bone(t), norm([-1, -0.03, g * mix(-0.02, 0.35, t)]), up, mix(2.5, 3.3, t), 0.3 / seg * 0.95, sil, dk); }
      for (let i = 0; i < n2; i++) { const t = i / (n2 - 1), a = mix(0.42, 1.42, t); fea(bone(mix(0.76, 1, t)), norm([-cos(a), 0.06 + 0.22 * t, g * sin(a)]), up, mix(3.5, 4.5, sin(PI * mix(0.15, 0.75, t))), 0.27 / seg * 0.9, v3(sil, vio, 0.4), dk.map(c => c * 0.5)); }
      if (hi) for (const [L, W, y, n] of [[1.5, 0.27, 0.1, 22], [0.85, 0.24, 0.2, 22]]) for (let i = 0; i < n; i++) { const t = mix(0.02, 0.96, i / (n - 1)), b = bone(t); b[1] += y; fea(b, norm([-1, -0.06, g * mix(0, 0.75, t * t)]), up, L, W, v3(sil, [1, 1, 1], 0.5), v3(sil, vio, 0.35)); }
    }
    for (let i = 0; i < (hi ? 9 : 3); i++) { const a = mix(-0.34, 0.34, i / (hi ? 8 : 2)); const f = [-1.7, 0.1, a * 0.9]; M.grid(3, 6, (u, v) => [f[0] - 1.9 * v * cos(a), f[1] - 0.12 * v, f[2] + 1.9 * v * sin(a) + (u - 0.5) * 0.5 * sin(PI * mix(0.1, 1, pow(v, 0.6)))], { col: (u, v) => v3(sil, dk, v), mat: [0.55, 0, 0] }); }
    M.X = M.da = null;
  };
  bird(1, [-0.4, 9.2, 0], 1);
  bird(0.24, [-9.5, 14.6, -9, 0.2], 0); bird(0.2, [-12.5, 13.2, -10, 0.5], 0); bird(0.2, [-13, 16, -11, 0.8], 0); bird(0.17, [-16, 14.9, -12, 1.1], 0);
  const R = rng(5);
  for (let i = 0; i < 190; i++) { const a = R() * TAU, r = mix(3.2, 12.5, sqrt(R())), x = r * cos(a), z = r * sin(a) * 0.75 - 1, h = mix(1.3, 4.3, R()) * mix(1.1, 0.7, r / 12), l = (R() - 0.5) * 1.3, c = v3([0.05, 0.035, 0.10], [0.16, 0.12, 0.24], R()), ph = R() * 0.1 + 0.05;
    M.tube([[x, -0.3, z], [x + l * 0.25, h * 0.55, z], [x + l, h, z + l * 0.4]], t => mix(0.05, 0.016, t), 6, 4, { col: c, mat: [0.7, 0, 0], anim: (u, v) => [1, ph * v * v * 2] });
    if (R() < 0.42) { const t = [x + l * 0.8, h * 0.86, z + l * 0.3]; M.tube([t, [t[0] + l * 0.14, t[1] + 0.75, t[2]]], t => 0.105 * pow(sin(PI * mix(0.08, 0.95, t)), 0.35), 6, 6, { col: [0.20, 0.10, 0.12], mat: [0.8, 0, 0], anim: [1, ph * 1.6] }); } }
  for (let i = 0; i < 46; i++) { const a = R() * TAU, r = mix(3, 13, R()); M.extra.push({ p: [r * cos(a), mix(0.6, 4.5, R()), r * sin(a) * 0.8], c: [0.95, 0.75, 1], s: mix(1.2, 2.6, R()), a: [5, R()] }); }
  return M;
}

// ── Southwest Michigan: a pierhead lighthouse on the big lake ──
function light() {
  const M = new Mesh(), red = hex('#d3261c'), wh = hex('#eef3f5'), con = [0.22, 0.25, 0.27], iron = [0.05, 0.07, 0.08], teal = hex('#0d6d86'), R = rng(3);
  const slab = (x0, x1, y, w) => { M.box([(x0 + x1) / 2, y / 2 - 0.6, 0], [x1 - x0, y + 1.2, w], { col: con, mat: [0.85, 0, 0] }); };
  slab(-4.3, 4.2, 1.7, 7.6); for (let i = 0; i < 9; i++) slab(4.3 + i * 4, 8.2 + i * 4, 1.35, 3.6);
  M.lathe([[3.3, 1.7], [3.3, 2.3], [3.0, 2.35], [3.0, 2.7]], 8, [0, 0, 0], { col: con.map(c => c * 1.3), mat: [0.8, 0, 0], flat: 1 });
  const pr = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pr.push([mix(2.35, 1.42, pow(t, 0.85)), 2.7 + 10.1 * t]); }
  M.lathe(pr, 48, [0, 0, 0], { col: (u, v, p) => { const b = p[1] > 6.1 && p[1] < 8.9 ? wh : red, w = 0.8 + 0.3 * noise(p[0] * 2, p[1] * 0.7, p[2] * 2), l = abs(((v * 30) % 3) - 1.5) > 1.4 ? 0.7 : 1; return b.map(c => c * w * l); }, mat: [0.34, 0.1, 0] });
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 1.7 + PI / 2, y = 4.6 + i * 1.75, r = mix(2.35, 1.42, pow((y - 2.7) / 10.1, 0.85)) + 0.02; const X = p => [p[0] * cos(a) * 1 - p[2] * sin(a), p[1], p[0] * sin(a) + p[2] * cos(a)]; M.X = X; M.box([r, y, 0], [0.16, 0.95, 0.5], { col: [1, 0.68, 0.3], mat: [0.4, 0, 3.2] }); M.box([r + 0.02, y + 0.58, 0], [0.3, 0.16, 0.74], { col: wh, mat: [0.5, 0, 0] }); M.X = null; }
  M.box([0, 3.75, 2.2], [1.1, 2.0, 0.4], { col: iron, mat: [0.4, 0.4, 0] });
  M.lathe([[1.42, 12.4], [1.7, 12.7], [2.35, 13.05], [2.42, 13.1], [2.42, 13.28], [1.2, 13.28]], 40, [0, 0, 0], { col: iron, mat: [0.4, 0.5, 0] });
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; M.tube([[2.3 * cos(a), 13.2, 2.3 * sin(a)], [2.3 * cos(a), 14.15, 2.3 * sin(a)]], 0.035, 1, 5, { col: iron, mat: [0.4, 0.6, 0] }); }
  for (const y of [13.7, 14.15]) M.tube(t => [2.3 * cos(t * TAU), y, 2.3 * sin(t * TAU)], 0.045, 48, 5, { col: iron, mat: [0.4, 0.6, 0] });
  M.lathe([[1.3, 13.28], [1.3, 13.85], [1.2, 13.85]], 10, [0, 0, 0], { col: red, mat: [0.4, 0, 0], flat: 1 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; M.tube([[1.22 * cos(a), 13.8, 1.22 * sin(a)], [1.22 * cos(a), 16, 1.22 * sin(a)]], 0.055, 1, 6, { col: iron, mat: [0.3, 0.7, 0] }); } M.tube(t => [1.22 * cos(t * TAU), 14.9, 1.22 * sin(t * TAU)], 0.035, 40, 5, { col: iron, mat: [0.3, 0.7, 0] });
  M.lathe([[0.01, 14], [0.42, 14.1], [0.66, 14.6], [0.74, 15], [0.66, 15.4], [0.42, 15.85], [0.01, 15.95]], 24, [0, 0, 0], { col: [1, 0.93, 0.72], mat: [0.2, 0, 9] });
  M.lathe([[1.55, 15.95], [1.6, 16.1], [1.32, 16.65], [0.85, 17.2], [0.32, 17.55], [0.16, 17.7], [0.27, 17.95], [0.16, 18.2], [0.03, 18.3]], 32, [0, 0, 0], { col: teal, mat: [0.24, 0.85, 0] }); M.tube([[0, 18.2, 0], [0, 19.6, 0]], 0.035, 1, 5, { col: iron, mat: [0.3, 0.8, 0] });
  for (let i = 0; i < 12; i++) { const x = 3.6 + i * 3.1; for (const z of [-0.75, 0.75]) M.tube([[x, 1.3, z * 1.4], [x, 5.1, z]], 0.07, 1, 5, { col: iron, mat: [0.5, 0.5, 0] }); M.tube([[x, 5.1, -0.75], [x, 5.1, 0.75]], 0.06, 1, 5, { col: iron, mat: [0.5, 0.5, 0] }); if (i < 11) { M.tube([[x, 2.1, 1], [x + 3.1, 5, 0.76]], 0.035, 1, 4, { col: iron, mat: [0.5, 0.5, 0] }); M.tube([[x, 2.1, -1], [x + 3.1, 5, -0.76]], 0.035, 1, 4, { col: iron, mat: [0.5, 0.5, 0] }); } M.tube([[x, 5.1, 0.75], [x, 7.0, 0.75]], 0.045, 1, 5, { col: iron, mat: [0.5, 0.5, 0] }); M.ball([x, 7.1, 0.75], 0.19, { col: [0.75, 0.95, 1], mat: [0.3, 0, 4] }, 8); M.extra.push({ p: [x, 7.1, 0.75], c: [0.7, 0.93, 1], s: 3 }); }
  for (const [y, z] of [[5.1, 0.75], [5.1, -0.75], [5.95, 0.75], [5.95, -0.75]]) M.tube([[2, y, z], [38, y, z]], 0.05, 1, 5, { col: iron, mat: [0.5, 0.5, 0] });
  const rk = []; for (let i = 0; i < 26; i++) { const a = mix(0.55, 2 * PI - 0.55, i / 25), r = mix(4.6, 6.4, R()); rk.push(rock(R, [r * cos(a) - 0.3, 0, r * sin(a)], mix(0.9, 1.7, R()))); }
  M.field(p => { let d = 9; for (const f of rk) d = min(d, f(p)); return d; }, [-8.4, -0.8, -8], [6.5, 2.4, 8], 0.2, { ne: 0.3, mat: [0.38, 0.1, 0], col: (n, _, p) => { const q = noise(p[0] * 1.5, p[1] * 1.5, p[2] * 1.5); return [0.05 + 0.08 * q, 0.075 + 0.09 * q, 0.09 + 0.1 * q]; } });
  M.extra.push({ p: [0, 15, 0], c: [1, 0.9, 0.65], s: 16 });
  return M;
}

// ── Toledo: the glass pylon and its fan of cables ──
function bridge() {
  const M = new Mesh(), st = [0.35, 0.38, 0.44], con = [0.20, 0.19, 0.22], ca = hex('#ff3f7f'), cb = hex('#8d5bff'), D = 4.2, H = 20.5, R = rng(8);
  const sec = [[-1, -0.35], [-0.72, -0.62], [0.72, -0.62], [1, -0.35], [1, 0.35], [0.72, 0.62], [-0.72, 0.62], [-1, 0.35], [-1, -0.35]];
  const w = t => mix(1.55, 0.72, pow(t, 0.8)) + 0.35 * pow(max(1 - t * 5, 0), 2);
  M.grid(8, 46, (u, v) => { const s = sec[Math.round(u * 8)], y = mix(-0.8, H, v); return [s[0] * w(v) * 0.82, y, s[1] * w(v) * 1.15]; }, { flat: 1, col: (u, v) => { const g = v > 0.36, j = (v * 46) % 1 < 0.05; return g ? v3(ca, cb, ss(0.4, 1, v)).map(c => 0.25 * c + 0.02) : con; }, mat: (u, v) => v > 0.36 ? [0.08, 0.6, 0] : [0.5, 0, 0] });
  for (let i = 0; i < 23; i++) { const t = mix(0.39, 0.985, i / 22), y = mix(-0.8, H, t), k = w(t), c = v3(ca, cb, i / 22); for (const g of [-1, 1]) { M.box([0, y, g * 0.715 * k * 1.0], [0.98 * k, 0.34, 0.05], { col: c, mat: [0.1, 0, 2.6 + 1.5 * (i / 22)] }); M.box([g * 0.83 * k, y, 0], [0.05, 0.34, 0.72 * k], { col: c, mat: [0.1, 0, 2.6 + 1.5 * (i / 22)] }); } if (i % 2) M.extra.push({ p: [0, y, 0.95 * k], c, s: 3.2 }); }
  M.lathe([[0.62, 0], [0.5, 0.5], [0.06, 2.1]], 4, [0, H, 0], { col: [0.8, 0.8, 0.9], mat: [0.12, 1, 0], flat: 1 }); M.ball([0, H + 2.15, 0], 0.14, { col: [1, 0.25, 0.35], mat: [0.3, 0, 7] }, 8); M.extra.push({ p: [0, H + 2.15, 0], c: [1, 0.3, 0.4], s: 5 });
  // deck: a tapered box girder
  const dk = [[-2.9, 0], [-2.9, 0.34], [2.9, 0.34], [2.9, 0], [1.1, -0.95], [-1.1, -0.95], [-2.9, 0]];
  M.grid(6, 60, (u, v) => { const s = dk[Math.round(u * 6)]; return [mix(-40, 40, v), D + s[1], s[0]]; }, { flat: 1, col: (u, v) => { const t = u > 0.1 && u < 0.35; return t ? [0.05, 0.05, 0.065] : con.map(c => c * 1.5); }, mat: [0.55, 0, 0] });
  for (const z of [-2.85, 2.85]) { M.tube([[-40, D + 0.95, z], [40, D + 0.95, z]], 0.05, 1, 5, { col: st, mat: [0.3, 0.8, 0] }); for (let i = 0; i < 54; i++) { const x = -39 + i * 1.47; M.tube([[x, D + 0.3, z], [x, D + 0.95, z]], 0.03, 1, 4, { col: st, mat: [0.3, 0.8, 0] }); M.box([x, D + 0.02, z * 1.012], [0.5, 0.1, 0.06], { col: [1, 0.62, 0.72], mat: [0.3, 0, 4.5] }); if (i % 2) M.extra.push({ p: [x, D + 0.02, z * 1.03], c: [1, 0.5, 0.65], s: 1.7 }); } }
  for (const g of [-1, 1]) for (let i = 0; i < 20; i++) { const t = i / 19, a = [g * 0.35, mix(9.6, H - 0.9, t), 0], b = [g * mix(3.6, 27, pow(t, 0.97)), D + 0.36, 0]; M.tube([a, v3(a, b, 0.5).map((q, k) => k === 1 ? q - 0.12 - 0.35 * t : q), b], 0.075, 8, 6, { col: (u, v) => v3(v3(ca, cb, t), [1, 0.9, 0.95], 0.45), mat: (u, v) => [0.3, 0.6, 0.42 * (1 - v) * (1 - v) + 0.1] }); M.tube([b, v3(b, a, 0.05)], 0.13, 1, 6, { col: st, mat: [0.3, 0.8, 0] }); }
  for (const x of [-32, -19, 19, 32]) { M.lathe([[1.5, -1], [1.35, 0.6], [0.95, 0.7], [0.85, 2.6], [1.5, 3.3]], 12, [x, 0, 0], { col: con, mat: [0.6, 0, 0] }); } M.lathe([[3.4, -1], [3.3, 0.9], [2.9, 1.1], [1.6, 1.1]], 8, [0, 0, 0], { col: con, mat: [0.6, 0, 0], flat: 1 });
  for (let i = 0; i < 70; i++) { const d = i % 2 ? 1 : -1, x = (R() - 0.5) * 80, s = d * mix(2.2, 3.4, hash3(i >> 1, 4, 2)), z = d * mix(0.9, 2.2, R()); for (const o of [-0.22, 0.22]) M.extra.push({ p: [x, D + 0.62, z + o], c: d > 0 ? [1, 0.93, 0.8] : [1, 0.12, 0.1], s: 1.7, a: [4, s] }); }
  return M;
}

// ── Command Center: an astrolabe carrying one light per district ──
function command(cols) {
  const M = new Mesh(), g = [1, 0.70, 0.30], s = [0.85, 0.88, 0.95], Y = 10.6;
  const tilt = (ax, az) => p => { let [x, y, z] = p, t = y * cos(ax) - z * sin(ax); z = y * sin(ax) + z * cos(ax); y = t; t = x * cos(az) - y * sin(az); y = x * sin(az) + y * cos(az); return [t, y + Y, z]; };
  const ring = (r, wd, th, sp, c, tk) => { const o = { col: (u, v) => c, mat: [0.18, 1, 0], anim: [3, sp] }; const q = [[r - th, -wd], [r + th, -wd], [r + th, wd], [r - th, wd], [r - th, -wd]]; M.grid(4, 160, (u, v) => { const a = v * TAU, k = q[Math.round(u * 4)]; return [k[0] * cos(a), k[1], k[0] * sin(a)]; }, Object.assign({ flat: 1 }, o)); for (let i = 0; i < tk; i++) { const a = i / tk * TAU, L = i % 5 ? 0.55 : 1; for (const y of [1]) M.tube([[(r + th) * cos(a), y * wd * (1 - L), (r + th) * sin(a)], [(r + th + 0.03) * cos(a), y * wd, (r + th + 0.03) * sin(a)]], 0.022 + 0.02 * L, 1, 4, { col: [1, 0.86, 0.55], mat: [0.3, 0, i % 5 ? 0.5 : 2], anim: [3, sp] }); } };
  M.X = tilt(0.0, 0.0); ring(7.7, 0.52, 0.1, 0.10, g, 120); M.X = tilt(1.25, 0.2); ring(7.0, 0.3, 0.09, -0.16, s, 90); M.X = tilt(1.35, 1.2); ring(6.2, 0.26, 0.08, 0.22, g, 90); M.X = tilt(0.42, 0.25); ring(5.2, 0.16, 0.06, -0.3, s, 60);
  M.X = tilt(0, 0); // the globe and compass star
  M.ball([0, 0, 0], 2.15, { col: (u, v, p) => { const la = abs((v * 12) % 1 - 0.5) > 0.46 || abs((u * 24) % 1 - 0.5) > 0.46; return la ? [0.9, 0.75, 0.45] : [0.015, 0.03, 0.085]; }, mat: (u, v) => abs((v * 12) % 1 - 0.5) > 0.46 || abs((u * 24) % 1 - 0.5) > 0.46 ? [0.3, 1, 0.55] : [0.1, 0.4, 0], anim: [3, 0.35] }, 72);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, L = i % 4 === 0 ? 4.5 : i % 2 === 0 ? 3.6 : 3.0, w = i % 4 === 0 ? 0.34 : 0.2, P = (r, t, y) => [r * cos(t), y, r * sin(t)], A = P(2.1, a - w, 0), B = P(2.1, a + w, 0), T = P(L, a, 0), C = P(2.2, a, 0.26), E = P(2.2, a, -0.26); for (const [x, y, c] of [[A, C, g], [C, B, s], [A, E, g], [E, B, s]]) M.grid(1, 1, (u, v) => v3(v3(x, y, u), T, v), { flat: 1, col: c, mat: [0.16, 1, 0], anim: [3, 0.35] }); }
  M.X = tilt(0.42, 0.25); cols.forEach((c, i) => { const a = i / 5 * TAU + 0.3, p = [5.2 * cos(a), 0, 5.2 * sin(a)]; M.ball(p, 0.5, { col: c, mat: [0.12, 0, 5], anim: [3, -0.3] }, 16); M.extra.push({ p: M.X(p), c, s: 11, a: [3, -0.3] }); }); M.X = null;
  // the stand
  M.lathe([[3.6, -0.6], [3.5, 0.35], [3.1, 0.6], [2.2, 0.75], [0.9, 1.1], [0.42, 1.7], [0.34, 2.1], [0.55, 2.3], [0.34, 2.5], [0.3, 2.75]], 48, [0, 0, 0], { col: g, mat: [0.22, 1, 0] }); M.tube(t => { const a = mix(-PI / 2, PI / 2 - 0.02, t) ; return [8.35 * cos(a) * 1, Y + 8.35 * sin(a), 0]; }, 0.16, 60, 8, { col: g, mat: [0.22, 1, 0] }); M.tube(t => { const a = mix(-PI / 2, -PI - PI / 2 + 0.02, t); return [8.35 * cos(a), Y + 8.35 * sin(a), 0]; }, 0.16, 60, 8, { col: g, mat: [0.22, 1, 0] });
  M.tube([[0, 2.2, 0], [0, 19.4, 0]], 0.06, 4, 6, { col: s, mat: [0.2, 1, 0] }); M.ball([0, 19.2, 0], 0.3, { col: g, mat: [0.2, 1, 0] });
  return M;
}

// ── a district's stores as crystals standing in the sea; height follows revenue to goal ──
function chart(st, acc) {
  const M = new Mesh(), A = acc, W = [0.9, 0.95, 1], R = rng(21), N = st.length;
  st.forEach(s => { const h = s.h, [x, z] = s.p;
    M.grid(6, 5, (u, v) => { const r = [0.0, 0.5, 0.56, 0.44, 0.26, 0.0][Math.round(v * 5)], y = [-0.6, -0.2, 0.25, h * 0.72, h * 0.93, h][Math.round(v * 5)], a = u * TAU + x; return [x + r * cos(a), y, z + r * sin(a)]; }, { flat: 1, col: (u, v) => v3(A, W, 0.2 + 0.5 * v), mat: (u, v) => [0.1, 0.35, 0.06 + 0.5 * v * v] });
    for (let i = 0; i < 3; i++) { const a = R() * TAU, k = mix(0.25, 0.45, R()) * h; M.grid(5, 3, (u, v) => { const r = [0.3, 0.3, 0.2, 0][Math.round(v * 3)], y = [-0.4, 0, k * 0.7, k][Math.round(v * 3)], b = u * TAU; return [x + 0.62 * cos(a) + r * cos(b) + y * 0.14 * cos(a), y, z + 0.62 * sin(a) + r * sin(b) + y * 0.14 * sin(a)]; }, { flat: 1, col: A, mat: [0.12, 0.3, 0.1] }); }
    M.extra.push({ p: [x, h + 0.1, z], c: v3(A, W, 0.6), s: 3.4 }); });
  // dust: a ring on the water and a column of light per store, threads to the nearest neighbours
  const dust = M.dust = [];
  st.forEach((s, i) => { const [x, z] = s.p; for (let k = 0; k < 520; k++) { const t = k / 520; if (k < 210) { const a = R() * TAU, r = 1.2 + 0.12 * (R() - 0.5) + (k % 3 === 0 ? 0.8 : 0); dust.push([[x + r * cos(a), 0.12, z + r * sin(a)], [0, 1, 0], v3(A, W, 0.2), 0.7]); } else { const y = s.h + pow(R(), 2.2) * 8, r = 0.05 + 0.02 * y; dust.push([[x + (R() - 0.5) * r, y, z + (R() - 0.5) * r], [0, 1, 0], v3(A, W, R() * 0.6), 0.8 * (1 - (y - s.h) / 9)]); } } });
  const ed = new Set(); st.forEach((s, i) => { st.map((q, j) => [hypot(q.p[0] - s.p[0], q.p[1] - s.p[1]), j]).sort((a, b) => a[0] - b[0]).slice(1, 3).forEach(([d, j]) => ed.add(min(i, j) + ',' + max(i, j))); });
  for (const e of ed) { const [i, j] = e.split(',').map(Number), a = st[i], b = st[j], n = floor(hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) * 34); for (let k = 0; k < n; k++) { const t = R(), y = mix(a.h, b.h, t) * 0.0 + 0.22 + sin(PI * t) * 1.1; dust.push([[mix(a.p[0], b.p[0], t), y + (R() - 0.5) * 0.06, mix(a.p[1], b.p[1], t) + (R() - 0.5) * 0.06], [0, 1, 0], v3(A, W, 0.35), 0.55]); } }
  M.spare = (i) => { const a = R() * TAU, r = mix(3, 26, sqrt(R())); return [[r * cos(a), pow(R(), 3) * 7 + 0.1, r * sin(a) * 0.9], [0, 1, 0], v3(A, W, R() * 0.5), 0.28 * R()]; };
  return M;
}

// ── scatter dust over the finished surface ──
function sample(M, N, acc, tint) {
  const P = new Float32Array(N * 3), Q = new Float32Array(N * 3), C = new Float32Array(N * 4), A = new Float32Array(N * 2), R = rng(77); let k = 0;
  const set = (p, n, c, s, a) => { P.set(p, k * 3); Q.set(n, k * 3); C.set([c[0], c[1], c[2], s], k * 4); A.set(a || [0, 0], k * 2); k++; };
  for (const e of M.extra) if (k < N) set(e.p, [0, 1, 0], e.c, e.s, e.a);
  if (M.dust) { const f = Math.max(1, M.dust.length / (N * 0.9 - k)); for (let i = 0; i < M.dust.length && k < N * 0.95; i += f) { const d = M.dust[floor(i)]; set(d[0], d[1], d[2], d[3]); } while (k < N) { const d = M.spare(k); set(d[0], d[1], d[2], d[3]); } return { P, Q, C, A }; }
  const T = M.p.length / 9, cum = new Float32Array(T); let s = 0;
  for (let i = 0; i < T; i++) { const o = i * 9, p = M.p, ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2]; const a = hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); s += (p[o + 1] + p[o + 4] + p[o + 7] < 0 ? 0 : sqrt(a) * 0.12 + a) * (M.w ? M.w(p[o], p[o + 1], p[o + 2]) : 1); cum[i] = s; }
  while (k < N) { const r = R() * s; let lo = 0, hi = T - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; }
    let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, o = lo * 9, g = (a) => [0, 1, 2].map(q => a[o + q] * w + a[o + 3 + q] * u + a[o + 6 + q] * v), c = g(M.c), l = max(c[0], c[1], c[2], 0.02), gl = M.m[lo * 9 + 2];
    set(g(M.p), norm(g(M.n)), v3(c.map(x => x / l), acc, tint), (gl > 1 ? 1.5 : 1) * mix(0.35, 1, pow(l, 0.35)), [M.a[lo * 6], M.a[lo * 6] === 0 ? 0 : M.a[lo * 6 + 1] * w + M.a[lo * 6 + 3] * u + M.a[lo * 6 + 5] * v]); }
  return { P, Q, C, A };
}
function build(r) {
  const acc = hex(r.acc), M = r.kind === 'ship' ? ship() : r.kind === 'goat' ? goat() : r.kind === 'crane' ? crane() : r.kind === 'light' ? light() : r.kind === 'bridge' ? bridge() : r.kind === 'command' ? command(r.cols.map(hex)) : chart(r.stores, acc);
  const d = sample(M, r.n, acc, r.tint === undefined ? 0.5 : r.tint), F = a => new Float32Array(a);
  return { key: r.key, p: F(M.p), n: F(M.n), c: F(M.c), m: F(M.m), a: F(M.a), P: d.P, Q: d.Q, C: d.C, A: d.A };
}
root.DS_BUILD = build;
if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) root.onmessage = e => { const o = build(e.data); root.postMessage(o, [o.p, o.n, o.c, o.m, o.a, o.P, o.Q, o.C, o.A].map(x => x.buffer)); };
})(typeof self !== 'undefined' ? self : globalThis);
