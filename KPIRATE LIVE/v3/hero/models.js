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


// ── Ft. Wright: a stone fort on its rock. Four towers carry the four numbers ──
// flat faces that carry a run-along coordinate, so courses of stone or brick line up around corners
function mason(M, C, MAT) {
  const side = (x0, z0, x1, z1, y0, y1, c) => { const ax = abs(x1 - x0) > abs(z1 - z0); M.grid(1, 1, (u, v) => [mix(x0, x1, u), mix(y0, y1, v), mix(z0, z1, u)], { flat: 1, col: c || C, mat: MAT, anim: u => [6, ax ? mix(x0, x1, u) : mix(z0, z1, u) + 57.3] }); };
  const top = (x0, z0, x1, z1, y, c) => M.grid(1, 1, (u, v) => [mix(x0, x1, u), y, mix(z0, z1, v)], { flat: 1, col: c || C, mat: MAT, anim: [6, 0] });
  const mbox = (x0, x1, y0, y1, z0, z1, c) => { side(x0, z0, x1, z0, y0, y1, c); side(x0, z1, x1, z1, y0, y1, c); side(x0, z0, x0, z1, y0, y1, c); side(x1, z0, x1, z1, y0, y1, c); top(x0, z0, x1, z1, y1, c); };
  return { side, top, mbox };
}
// a small rowboat
function boat(M, bX, bZ, WD) {
  for (const sgn of [1, -1]) M.grid(14, 7, (u, v) => { const a = u * PI, b = v * PI / 2; return [bX + sgn * 0.78 * sin(b) * sin(a) * (1 - 0.25 * abs(cos(a))), 0.62 - 0.56 * cos(b) * (1 - 0.3 * pow(abs(cos(a)), 3)) + 0.18 * pow(abs(cos(a)), 3), bZ + 2.1 * cos(a) * (0.55 + 0.45 * sin(b))]; }, { col: (u, v) => WD.map(c => c * (v > 0.86 ? 2.6 : 1 + 0.5 * sin(v * 40))), mat: [0.55, 0, 0] });
  for (const z of [-0.7, 0.6]) M.box([bX, 0.52, bZ + z], [1.3, 0.06, 0.28], { col: WD.map(c => c * 1.6), mat: [0.6, 0, 0] });
}

// ── Lawrenceburg, Whiskey City: a riverside still-house. Four copper stills carry the four numbers ──
function still(r) {
  const M = new Mesh(), R = rng(7), ST = [0.26, 0.25, 0.235], BR = [0.34, 0.105, 0.065], BRK = [0.8, -2, 0], MAS = [0.85, -1, 0], CU = [0.95, 0.47, 0.27], BRS = [1, 0.72, 0.30], IR = [0.03, 0.03, 0.035], DK = [0.012, 0.012, 0.015], WD = hex('#3a2212'), OAK = hex('#9a6a35'), WARM = [1, 0.5, 0.14];
  const L = M.L = [], T = M.T = [], S1 = mason(M, ST, MAS), B = mason(M, BR, BRK), cu = { col: (u, v, p) => v3(CU, [0.22, 0.45, 0.36], ss(0.66, 0.85, noise(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3)) * 0.55).map(c => c * (0.78 + 0.4 * noise(p[0] * 2.5, p[1] * 0.8, p[2] * 2.5))), mat: [0.23, 1, 0] };
  const ring = (c, q, h, col, gl) => M.lathe([[q, -h], [q + 0.05, -h * 0.7], [q + 0.05, h * 0.7], [q, h]], 24, c, { col, mat: [0.25, 1, gl || 0] });
  // the quay and the still-house behind it
  S1.mbox(-13.6, 13.6, -0.8, 1.2, -7.6, 5.6); S1.mbox(-11.8, 11.8, 1.2, 2.0, -7.25, -2.35); B.mbox(-11.5, 11.5, 2.0, 9.4, -7, -2.6); S1.mbox(-11.8, 11.8, 9.4, 9.75, -7.25, -2.35);
  for (const [z0, z1] of [[-2.2, -4.8], [-7.4, -4.8]]) M.grid(1, 1, (u, v) => [mix(-12, 12, u), mix(9.72, 12.7, v), mix(z0, z1, v)], { flat: 1, col: (u, v) => [0.035, 0.045, 0.07], mat: [0.38, 0.3, 0] });
  for (const x of [-11.5, 11.5]) M.grid(1, 1, (u, v) => [x, mix(9.75, 12.6, v), mix(mix(-7, -2.6, u), -4.8, v)], { flat: 1, col: BR, mat: BRK, anim: (u, v) => [6, mix(mix(-7, -2.6, u), -4.8, v) + 57.3] });
  M.tube([[-12, 12.75, -4.8], [12, 12.75, -4.8]], 0.12, 1, 6, { col: CU, mat: [0.3, 1, 0] });
  for (const cx of [-5.4, 0, 5.4]) { M.grid(12, 6, (u, v) => { const x = (u - 0.5) * 1.8; return [cx + x, mix(3.6, 6.3 + sqrt(max(0.81 - x * x, 0)), v), -2.54]; }, { col: (u, v) => [1, 0.58 + 0.1 * v, 0.2 + 0.1 * v], mat: (u, v) => [0.5, 0, 1.5 + 1.2 * v] });
    M.box([cx, 5.1, -2.5], [0.09, 3.9, 0.08], { col: DK, mat: [0.5, 0.5, 0] }); for (const y of [4.5, 5.4, 6.3]) M.box([cx, y, -2.5], [1.8, 0.08, 0.08], { col: DK, mat: [0.5, 0.5, 0] }); S1.mbox(cx - 1.1, cx + 1.1, 3.35, 3.6, -2.6, -2.35); M.tube(t => { const a = PI * t; return [cx + 0.98 * cos(a), 6.3 + 0.98 * sin(a), -2.5]; }, 0.12, 12, 5, { col: ST.map(c => c * 1.3), mat: [0.8, 0, 0] }); M.extra.push({ p: [cx, 5.2, -2.3], c: [1, 0.6, 0.25], s: 4 }); L.push(cx, 5, -1.6, 0.55); }
  // the stack
  const sx = -9.4, sz = -4.8; M.grid(4, 8, (u, v) => { const a = u * TAU + PI / 4, q = mix(1.2, 0.86, v) * 1.414; return [sx + q * cos(a), mix(9.5, 22.6, v), sz + q * sin(a)]; }, { flat: 1, col: BR, mat: BRK, anim: u => [6, u * 8.2 + 3] });
  S1.mbox(sx - 1.05, sx + 1.05, 22.6, 23.15, sz - 1.05, sz + 1.05); S1.mbox(sx - 0.9, sx + 0.9, 23.15, 23.5, sz - 0.9, sz + 0.9, DK);
  for (let i = 0; i < 70; i++) M.extra.push({ p: [sx + (R() - 0.5) * 1.2, 23.4 + R() * 0.8, sz + (R() - 0.5) * 1.2], c: [0.62, 0.6, 0.66], s: 1.3 + R() * 0.25, a: [7, R()] });
  // four stills: the gauge fills with percent to goal, and the fire is lit at 90% or better
  const zc = 1.0, gz = zc + 2.95, g0 = 1.8, per = 3.9, pot = spline([[1.86, 3.05, 0], [2.02, 3.7, 0], [2.06, 4.4, 0], [1.9, 5.2, 0], [1.5, 6.0, 0], [1.05, 6.6, 0], [0.75, 7.1, 0], [0.6, 7.9, 0], [0.55, 8.6, 0], [0.64, 9.0, 0], [0.82, 9.35, 0], [0.8, 9.7, 0], [0.55, 10.0, 0], [0.2, 10.14, 0], [0.02, 10.16, 0]]);
  [-8.1, -2.7, 2.7, 8.1].forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], lvl = g0 + per * cl(p, 0.02, 1.45), gt = g0 + per * 1.45 + 0.1, liq = ok ? [1, 0.55, 0.12] : [1, 0.16, 0.05];
    M.grid(30, 1, (u, v) => { const a = u * TAU; return [x + 2.08 * cos(a), mix(1.2, 2.95, v), zc + 2.08 * sin(a)]; }, { col: BR, mat: BRK, anim: u => [6, u * 13.2 + i * 7.3] }); M.lathe([[2.2, 2.95], [2.2, 3.1], [1.8, 3.1]], 30, [x, 0, zc], { col: ST.map(c => c * 1.2), mat: [0.8, 0, 0] });
    M.grid(10, 5, (u, v) => { const a = PI / 2 + (u - 0.5) * 0.62, q = 2.1; return [x + q * cos(a), mix(1.42, 1.95 + 0.55 * sqrt(max(1 - pow(2 * u - 1, 2), 0)), v), zc + q * sin(a)]; }, ok ? { col: (u, v) => [1, 0.5 - 0.25 * v, 0.1], mat: (u, v) => [0.5, 0, 5 - 2.5 * v] } : { col: DK, mat: [0.6, 0.4, 0] });
    M.tube(t => { const a = PI / 2 + (t - 0.5) * 0.7; return [x + 2.12 * cos(a), 1.98 + 0.6 * sqrt(max(1 - pow(2 * t - 1, 2), 0)) - (t < 0.02 || t > 0.98 ? 0.55 : 0), zc + 2.12 * sin(a)]; }, 0.07, 18, 5, { col: IR, mat: [0.45, 0.8, 0] });
    if (ok) { L.push(x, 1.9, zc + 2.7, 1.7); M.extra.push({ p: [x, 1.9, zc + 2.2], c: WARM, s: 6 }); for (let k = 0; k < 14; k++) M.extra.push({ p: [x + (R() - 0.5) * 0.8, 1.8, zc + 2.2], c: [1, 0.55, 0.16], s: 1.8, a: [7, R()] }); for (let k = 0; k < 44; k++) M.extra.push({ p: [x + (R() - 0.5) * 0.7, 10.2 + R() * 0.5, zc + (R() - 0.5) * 0.7], c: [0.8, 0.8, 0.88], s: 1.45, a: [7, R()] }); }
    const pr = []; for (let k = 0; k <= 44; k++) { const q = pot(k / 44); pr.push([q[0], q[1]]); } M.lathe(pr, 40, [x, 0, zc], cu);
    ring([x, 4.4, zc], 2.06, 0.09, BRS); ring([x, 6.6, zc], 1.05, 0.07, BRS); ring([x, 8.6, zc], 0.55, 0.06, BRS); ring([x, 9.52, zc], 0.81, 0.06, BRS);
    for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; M.ball([x + 2.1 * cos(a), 4.4, zc + 2.1 * sin(a)], 0.055, { col: BRS, mat: [0.25, 1, 0] }, 4); }
    M.tube([[x, 10.0, zc], [x, 10.75, zc - 0.5], [x, 10.6, zc - 1.7], [x, 9.0, zc - 2.9], [x, 7.6, zc - 3.7]], t => mix(0.5, 0.27, t), 22, 12, cu); ring([x, 7.75, zc - 3.58], 0.0, 0.0, BRS); M.lathe([[0.5, 0], [0.5, 0.12], [0.3, 0.12]], 14, [x, 7.5, zc - 3.58], { col: BRS, mat: [0.25, 1, 0] });
    // the gauge: a glass column in a brass cage
    M.lathe([[0.7, 1.2], [0.7, 1.36], [0.5, 1.52], [0.5, g0]], 20, [x, 0, gz], { col: BRS, mat: [0.25, 1, 0] }); M.lathe([[0.5, gt], [0.56, gt + 0.12], [0.32, gt + 0.36], [0.1, gt + 0.5], [0.02, gt + 0.75]], 20, [x, 0, gz], { col: BRS, mat: [0.25, 1, 0] });
    M.lathe([[0.36, g0], [0.36, lvl], [0.02, lvl]], 20, [x, 0, gz], { col: liq, mat: [0.3, 0, ok ? 1.5 : 1.0] }); if (lvl < gt - 0.05) M.lathe([[0.36, lvl], [0.36, gt]], 20, [x, 0, gz], { col: [0.03, 0.035, 0.045], mat: [0.05, 0.9, 0] });
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + PI / 4; M.tube([[x + 0.46 * cos(a), g0, gz + 0.46 * sin(a)], [x + 0.46 * cos(a), gt, gz + 0.46 * sin(a)]], 0.035, 1, 5, { col: BRS, mat: [0.25, 1, 0] }); }
    ring([x, g0 + per * 0.9, gz], 0.46, 0.05, [0.9, 0.93, 1], 0.5); ring([x, g0 + per, gz], 0.46, 0.07, [1, 0.66, 0.22], 0.25);
    M.tube([[x, gt + 0.55, gz], [x, gt + 1.1, gz - 0.7], [x, 8.6, zc + 1.4], [x, 8.1, zc + 0.55]], 0.08, 14, 6, cu);
    M.extra.push({ p: [x, lvl - 0.2, gz + 0.1], c: liq, s: 4.5 }); L.push(x, mix(g0, lvl, 0.6), gz + 1.0, ok ? 0.5 : 0.3); T.push(x, i % 2 ? 12.6 : 11.1, zc);
  });
  // oak barrels
  const barrel = (c, s, lay) => { const h = 1.55 * s, q = t => 0.6 * s * (1 - 0.2 * pow(2 * t - 1, 2)), tone = 0.7 + 0.5 * R(); M.X = lay ? p => [c[0] + p[0], c[1] + p[2], c[2] + p[1]] : p => [c[0] + p[0], c[1] + h / 2 + p[1], c[2] + p[2]];
    M.grid(20, 8, (u, v) => { const a = u * TAU; return [q(v) * cos(a), (v - 0.5) * h, q(v) * sin(a)]; }, { col: (u, v) => OAK.map(k => k * tone * (0.7 + 0.45 * hash3(floor(u * 20), 3, floor(c[0] * 9))) * ((u * 20) % 1 < 0.08 ? 0.5 : 1)), mat: [0.6, 0, 0] });
    for (const e of [-1, 1]) M.grid(20, 1, (u, v) => { const a = u * TAU, k = q(0) * v * 0.96; return [k * cos(a), e * (h / 2 - 0.06 * s), k * sin(a)]; }, { col: (u, v, p) => OAK.map(k => k * tone * (0.8 + 0.25 * sin(p[0] * 14))), mat: [0.65, 0, 0] });
    for (const t of [0.06, 0.26, 0.74, 0.94]) M.grid(20, 1, (u, v) => { const a = u * TAU, k = q(t) + 0.02 * s; return [k * cos(a), (t - 0.5) * h + (v - 0.5) * 0.11 * s, k * sin(a)]; }, { col: IR, mat: [0.42, 0.85, 0] }); M.X = null; };
  for (const [x, z, s] of [[-4.3, 7.2, 1], [-3.1, 7.6, 1], [-3.8, 8.5, 1.05], [4.4, 9.3, 1], [-12.3, 3.6, 1.1], [-11.1, 4.3, 1.1], [-12.1, 2.2, 1.05]]) barrel([x, z > 5.6 ? 0.82 : 1.2, z], s); barrel([-3.7, 2.38, 7.7], 0.95);
  const lr = 0.66; [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]].forEach(([a, b]) => barrel([10.6 + a * lr * 2.02, 1.2 + lr + b * lr * 1.76, 3.9], 1.1, 1)); for (const x of [10.45, 13.4]) M.box([x, 1.32, 3.9], [0.3, 0.26, 1.6], { col: WD, mat: [0.7, 0, 0] });
  // the landing: a plank dock, lanterns and a rowboat
  S1.mbox(-3, 3, -0.5, 0.98, 5.6, 6.3); for (let i = 0; i < 12; i++) { const x = -5.5 + i, k = 0.8 + 0.6 * R(); M.box([x, 0.72, 8.4], [0.94, 0.12, 4.6], { col: WD.map(c => c * k * 1.5), mat: [0.72, 0, 0] }); }
  for (const x of [-5.9, -2, 2, 5.9]) for (const z of [6.5, 10.6]) M.tube([[x, -0.6, z], [x, z > 10 && abs(x) > 5 ? 3.1 : 1.15, z]], 0.16, 1, 8, { col: WD, mat: [0.7, 0, 0] });
  for (const x of [-5.9, 5.9]) { const z = 10.6; M.tube([[x, 3.1, z], [x - Math.sign(x) * 0.5, 3.3, z], [x - Math.sign(x) * 0.7, 3.05, z]], 0.04, 5, 5, { col: IR, mat: [0.5, 0.7, 0] }); M.ball([x - Math.sign(x) * 0.7, 2.8, z], 0.22, { col: [1, 0.7, 0.32], mat: [0.3, 0, 6] }, 8); M.extra.push({ p: [x - Math.sign(x) * 0.7, 2.8, z], c: WARM, s: 5.5 }); L.push(x - Math.sign(x) * 0.9, 2.8, z - 0.3, 0.9); }
  boat(M, 7.2, 8.6, WD); M.tube([[6.6, 0.62, 10.2], [6.2, 0.5, 10.4], [5.9, 1.0, 10.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  return M;
}

function fort(r) {
  const M = new Mesh(), R = rng(42), ST = [0.30, 0.285, 0.265], DK = [0.012, 0.012, 0.015], IR = [0.03, 0.03, 0.035], WD = hex('#3a2212'), gold = [1, 0.66, 0.22], cob = hex('#1746ff'), cor = hex('#ff4a2e'), MAS = [0.85, -1, 0], WARM = [1, 0.5, 0.14];
  const HX = 9, HZ = 7, TH = 1.5, YW = 7.6, L = M.L = [], T = M.T = [];
  const { side, top, mbox } = mason(M, ST, MAS);
  const crenX = (x0, x1, z0, z1, y) => { mbox(x0, x1, y, y + 0.3, z0, z1); const n = Math.round((x1 - x0) / 1.6); for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * (x1 - x0) / n; mbox(c - 0.42, c + 0.42, y + 0.3, y + 1.15, z0, z1); } };
  const crenZ = (z0, z1, x0, x1, y) => { mbox(x0, x1, y, y + 0.3, z0, z1); const n = Math.round((z1 - z0) / 1.6); for (let i = 0; i < n; i++) { const c = z0 + (i + 0.5) * (z1 - z0) / n; mbox(x0, x1, y + 0.3, y + 1.15, c - 0.42, c + 0.42); } };
  const flame = (p, s, pow_) => {
    M.lathe([[0.01, 0], [0.28, 0.12], [0.36, 0.4], [0.27, 0.8], [0.12, 1.25], [0.01, 1.7]].map(([a, b]) => [a * s, b * s]), 10, p, { col: [1, 0.36, 0.06], mat: [0.5, 0, 5], anim: (u, v) => [8, 0.2 * s * v] });
    M.lathe([[0.01, 0.05], [0.16, 0.15], [0.2, 0.4], [0.12, 0.75], [0.01, 1.1]].map(([a, b]) => [a * s, b * s]), 8, p, { col: [1, 0.78, 0.36], mat: [0.5, 0, 10], anim: (u, v) => [8, 0.14 * s * v] });
    M.extra.push({ p: [p[0], p[1] + 0.6 * s, p[2]], c: WARM, s: 4.5 + 4.5 * s }); for (let i = 0; i < 34 * s; i++) M.extra.push({ p: [p[0] + (R() - 0.5) * 0.3 * s, p[1] + 0.7 * s, p[2] + (R() - 0.5) * 0.3 * s], c: [1, 0.55, 0.16], s: 1.9, a: [7, R()] });
    L.push(p[0], p[1] + 0.8 * s, p[2], pow_);
  };
  const torch = (x, y, z, nx, nz) => { M.tube([[x, y - 0.5, z], [x + nx * 0.42, y, z + nz * 0.42]], 0.05, 1, 5, { col: IR, mat: [0.5, 0.6, 0] }); M.lathe([[0.02, -0.25], [0.1, -0.2], [0.16, 0.05], [0.13, 0.08]], 8, [x + nx * 0.45, y, z + nz * 0.45], { col: IR, mat: [0.5, 0.6, 0] }); flame([x + nx * 0.45, y + 0.02, z + nz * 0.45], 0.6, 1.25); };
  // curtain walls
  mbox(-HX, -2.6, 0.4, YW, HZ - TH, HZ); mbox(2.6, HX, 0.4, YW, HZ - TH, HZ); mbox(-HX, HX, 0.4, YW, -HZ, -HZ + TH); mbox(-HX, -HX + TH, 0.4, YW, -HZ, HZ); mbox(HX - TH, HX, 0.4, YW, -HZ, HZ);
  crenX(-HX + 2.3, -2.6, HZ - 0.45, HZ, YW); crenX(2.6, HX - 2.3, HZ - 0.45, HZ, YW); crenX(-HX + 2.3, HX - 2.3, -HZ, -HZ + 0.45, YW); crenZ(-HZ + 2.3, HZ - 2.3, -HX, -HX + 0.45, YW); crenZ(-HZ + 2.3, HZ - 2.3, HX - 0.45, HX, YW);
  top(-HX + TH, -HZ + TH, HX - TH, HZ - TH, 1.35, ST.map(c => c * 0.7));
  // gatehouse with an arched passage and a half-raised portcullis
  const zb = HZ - 2.4, zf = HZ + 1, GT = 10.2, aw = 1.3, y0 = 1.4, ys = 4.3;
  for (const z of [zf, zb]) { side(-2.6, z, -aw, z, 0.4, GT); side(aw, z, 2.6, z, 0.4, GT); side(-aw, z, aw, z, 0.4, y0); M.grid(18, 1, (u, v) => { const x = mix(-aw, aw, u); return [x, mix(ys + sqrt(max(aw * aw - x * x, 0)), GT, v), z]; }, { col: ST, mat: MAS, anim: u => [6, mix(-aw, aw, u)] }); }
  side(-2.6, zb, -2.6, zf, 0.4, GT); side(2.6, zb, 2.6, zf, 0.4, GT); top(-2.6, zb, 2.6, zf, GT); crenX(-2.6, 2.6, zf - 0.45, zf, GT); crenZ(zb, zf - 0.45, -2.6, -2.15, GT); crenZ(zb, zf - 0.45, 2.15, 2.6, GT);
  side(-aw, zb, -aw, zf, y0, ys, ST.map(c => c * 0.8)); side(aw, zb, aw, zf, y0, ys, ST.map(c => c * 0.8)); top(-aw, zb, aw, zf, y0, ST.map(c => c * 0.7));
  M.grid(12, 1, (u, v) => [aw * cos(PI * u), ys + aw * sin(PI * u), mix(zf, zb, v)], { col: ST.map(c => c * 0.8), mat: MAS, anim: (u, v) => [6, mix(zf, zb, v)] });
  for (let i = -3; i <= 3; i++) { const x = i * 0.36; M.tube([[x, 3.15, zf - 0.4], [x, ys + sqrt(aw * aw - x * x), zf - 0.4]], 0.05, 1, 5, { col: IR, mat: [0.45, 0.8, 0] }); M.lathe([[0.05, 0.15], [0.01, -0.12]], 4, [x, 3.0, zf - 0.4], { col: IR, mat: [0.45, 0.8, 0] }); }
  for (const y of [3.45, 4.15, 4.85]) { const w = y > ys ? sqrt(max(aw * aw - (y - ys) * (y - ys), 0)) : aw; M.tube([[-w, y, zf - 0.4], [w, y, zf - 0.4]], 0.045, 1, 5, { col: IR, mat: [0.45, 0.8, 0] }); }
  M.grid(10, 6, (u, v) => { const x = (u - 0.5) * 1.5 * (1 - 0.55 * pow(1 - v, 2.2)); return [x, mix(6.5, 8.4, v) - 0.12 * (1 - v), zf + 0.07]; }, { col: gold, mat: [0.25, 1, 0] });
  M.grid(10, 6, (u, v) => { const x = (u - 0.5) * 1.2 * (1 - 0.55 * pow(1 - v, 2.2)); return [x, mix(6.75, 8.25, v) - 0.1 * (1 - v), zf + 0.11]; }, { col: cob, mat: [0.4, 0, 0.06] });
  torch(-1.95, 5.2, zf, 0, 1); torch(1.95, 5.2, zf, 0, 1); torch(-6, 5.3, HZ, 0, 1); torch(6, 5.3, HZ, 0, 1); torch(HX, 5.3, 2.4, 1, 0); torch(HX, 5.3, -2.4, 1, 0); torch(-HX, 5.3, 2.4, -1, 0); torch(-HX, 5.3, -2.4, -1, 0);
  L.push(0, 3.1, zb + 0.6, 1.5, -4, 3.6, 2.2, 1.0, 4.6, 3.6, 2.6, 1.0);
  // four corner towers: banner height and beacon follow percent to goal
  const tw = [[-HX, HZ], [HX, HZ], [HX, -HZ], [-HX, -HZ]], TT = 11.6;
  tw.forEach(([cx, cz], i) => {
    const p = r.kp[i], ok = r.ok[i], uo = i * 13.1, um = u => [6, u * 14.7 + uo], rnd = (pr, c) => M.grid(44, pr.length - 1, (u, v) => { const [q, y] = pr[Math.round(v * (pr.length - 1))], a = u * TAU; return [cx + q * cos(a), y, cz + q * sin(a)]; }, { col: c || ST, mat: MAS, anim: um });
    rnd([[2.95, 0.3], [2.6, 1.6], [2.4, 3.2], [2.3, 5], [2.3, 10.7], [2.42, 11.0], [2.78, 11.45], [2.78, 12.0], [2.36, 12.0], [2.36, TT]]); rnd([[2.36, TT], [0.02, TT]], ST.map(c => c * 0.7));
    for (let k = 0; k < 8; k++) { const a0 = (k + 0.2) / 8 * TAU, a1 = (k + 0.72) / 8 * TAU, P = (q, a, y) => [cx + q * cos(a), y, cz + q * sin(a)], o = { col: ST, mat: MAS };
      for (const q of [2.36, 2.78]) M.grid(3, 1, (u, v) => P(q, mix(a0, a1, u), mix(12, 12.9, v)), Object.assign({ anim: u => [6, mix(a0, a1, u) * 2.34 + uo] }, o)); M.grid(3, 1, (u, v) => P(mix(2.36, 2.78, v), mix(a0, a1, u), 12.9), Object.assign({ anim: [6, 0] }, o)); for (const a of [a0, a1]) M.grid(1, 1, (u, v) => P(mix(2.36, 2.78, u), a, mix(12, 12.9, v)), Object.assign({ flat: 1, anim: u => [6, u * 0.42 + uo + k] }, o)); }
    const out = Math.atan2(cz, cx); [[out, 5.2, 1], [out + 1.2 * (i % 2 ? -1 : 1), 8.4, 0], [out - 1.2 * (i % 2 ? -1 : 1), 8.4, 1], [out, 9.6, 0]].forEach(([a, y, lit]) => { M.X = q => [cx + q[0] * cos(a) - q[2] * sin(a), q[1], cz + q[0] * sin(a) + q[2] * cos(a)]; M.box([2.3, y, 0], [0.1, 1.25, 0.17], lit ? { col: [1, 0.6, 0.24], mat: [0.5, 0, 2.2] } : { col: DK, mat: [0.9, 0, 0] }); M.X = null; });
    // pole, goal marks and banner
    const yb = 13.3 + 5.4 * min(p, 1.45), PT = 22.4; M.tube([[cx, TT, cz], [cx, PT, cz]], t => mix(0.11, 0.06, t), 4, 8, { col: WD, mat: [0.55, 0, 0] }); M.ball([cx, PT + 0.12, cz], 0.2, { col: gold, mat: [0.2, 1, 0] }, 8);
    M.lathe([[0.1, -0.09], [0.21, -0.05], [0.21, 0.05], [0.1, 0.09]], 12, [cx, 13.3 + 5.4, cz], { col: gold, mat: [0.2, 1, 0.25] }); M.lathe([[0.09, -0.05], [0.16, -0.03], [0.16, 0.03], [0.09, 0.05]], 12, [cx, 13.3 + 5.4 * 0.9, cz], { col: [0.9, 0.93, 1], mat: [0.3, 0.2, 0.5] });
    const bc = ok ? cob : cor; M.grid(20, 10, (u, v) => { const h = 1.75 * (1 - 0.18 * u), nt = u > 0.8 ? (u - 0.8) * 2.2 * (1 - abs(2 * v - 1)) : 0; return [cx + 0.09 + (u - nt * 0.5) * 3.3, yb + (v - 0.5) * h - 0.3 * u * u, cz + 0.35 * sin(u * 2.6)]; }, { col: (u, v) => (abs(v - 0.5) > 0.36 ? gold : bc).map(c => c * (ok ? 1 : 1)), mat: (u, v) => abs(v - 0.5) > 0.36 ? [0.3, 0.9, 0.05] : [0.6, 0, 0.12], anim: u => [1, 0.3 * u] });
    T.push(cx + 1.6, yb + 1.0, cz);
    // beacon: lit at 90% or better
    const bx = cx + 1.2 * cos(out), bz = cz + 1.2 * sin(out); M.lathe([[0.1, 0.9], [0.5, 1.0], [0.68, 1.3], [0.72, 1.55], [0.6, 1.55], [0.5, 1.25], [0.02, 1.2]], 14, [bx, TT, bz], { col: IR, mat: [0.5, 0.7, 0] }); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; M.tube([[bx + 0.5 * cos(a), TT, bz + 0.5 * sin(a)], [bx + 0.18 * cos(a), TT + 1, bz + 0.18 * sin(a)]], 0.04, 1, 5, { col: IR, mat: [0.5, 0.7, 0] }); }
    if (ok) flame([bx, TT + 1.3, bz], 1.5, 2.6); else M.lathe([[0.02, 1.42], [0.5, 1.36], [0.6, 1.5]], 10, [bx, TT, bz], { col: [0.5, 0.1, 0.03], mat: [0.9, 0, 0.25] });
  });
  // the keep: lit windows, slate roof, the district flag
  const kx = 0.9, kz = -1.3, kh = 2.7, KT = 16; mbox(kx - kh, kx + kh, 1, 15.1, kz - kh, kz + kh); top(kx - kh - 0.4, kz - kh - 0.4, kx + kh + 0.4, kz + kh + 0.4, 15.1); mbox(kx - kh - 0.4, kx + kh + 0.4, 15.1, KT, kz - kh - 0.4, kz + kh + 0.4);
  crenX(kx - kh - 0.4, kx + kh + 0.4, kz + kh - 0.05, kz + kh + 0.4, KT); crenX(kx - kh - 0.4, kx + kh + 0.4, kz - kh - 0.4, kz - kh + 0.05, KT); crenZ(kz - kh + 0.05, kz + kh - 0.05, kx - kh - 0.4, kx - kh + 0.05, KT); crenZ(kz - kh + 0.05, kz + kh - 0.05, kx + kh - 0.05, kx + kh + 0.4, KT);
  M.grid(4, 1, (u, v) => { const a = u * TAU + PI / 4, q = mix(3.55, 0.04, v); return [kx + q * cos(a), mix(16.25, 20.6, v), kz + q * sin(a)]; }, { flat: 1, col: [0.035, 0.05, 0.085], mat: [0.4, 0.3, 0] });
  for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0]]) for (const [y, n] of [[6.3, 2], [9.8, 2], [13.2, 1]]) for (let j = 0; j < n; j++) { const o = n === 1 ? 0 : (j - 0.5) * 2.2, lit = (Math.round(y) + j + (dx > 0 ? 1 : 0)) % 4 !== 0, c = [kx + dx * (kh + 0.02) + dz * o, y, kz + dz * (kh + 0.02) + dx * o], s = dx ? [0.08, 1.35, 0.55] : [0.55, 1.35, 0.08];
    M.box(c, s, lit ? { col: [1, 0.62, 0.26], mat: [0.5, 0, 2.6] } : { col: DK, mat: [0.3, 0.3, 0] }); M.box([c[0], y - 0.78, c[2]], dx ? [0.3, 0.14, 0.85] : [0.85, 0.14, 0.3], { col: ST.map(q => q * 1.2), mat: MAS, anim: [6, 0] }); if (lit) M.extra.push({ p: [c[0] + dx * 0.2, y, c[2] + dz * 0.2], c: [1, 0.6, 0.25], s: 3.2 }); }
  M.tube([[kx, 20.4, kz], [kx, 25.6, kz]], t => mix(0.1, 0.05, t), 3, 8, { col: WD, mat: [0.55, 0, 0] }); M.ball([kx, 25.7, kz], 0.2, { col: gold, mat: [0.2, 1, 0] }, 8);
  M.grid(24, 12, (u, v) => { const nt = u > 0.72 ? (u - 0.72) * 2.4 * (1 - abs(2 * v - 1)) : 0; return [kx + 0.08 + (u - nt * 0.5) * 4.4, 24.1 + (v - 0.5) * 2.5 * (1 - 0.1 * u) - 0.4 * u * u, kz + 0.45 * sin(u * 2.4)]; }, { col: (u, v) => abs(v - 0.5) < 0.13 || abs(u - 0.3) < 0.045 ? gold : cob, mat: (u, v) => abs(v - 0.5) < 0.13 || abs(u - 0.3) < 0.045 ? [0.3, 0.9, 0.05] : [0.6, 0, 0.12], anim: u => [1, 0.34 * u] });
  T.push(kx, 21.5, kz);
  // landing: steps down to the water, a short pier, two lanterns and a boat
  mbox(-2.3, 2.3, 0.3, y0, zf, zf + 2); for (let i = 0; i < 4; i++) mbox(-2.3, 2.3, 0.2, y0 - 0.26 * (i + 1), zf + 2 + i * 0.55, zf + 2.55 + i * 0.55); mbox(-1.7, 1.7, -0.5, 0.38, zf + 4.2, zf + 8.6);
  for (const x of [-1.45, 1.45]) { const z = zf + 8.3; M.tube([[x, 0.38, z], [x, 2.7, z]], 0.06, 1, 6, { col: IR, mat: [0.5, 0.7, 0] }); M.tube([[x, 2.7, z], [x, 2.85, z + 0.3], [x, 2.6, z + 0.45]], 0.04, 4, 5, { col: IR, mat: [0.5, 0.7, 0] }); M.ball([x, 2.38, z + 0.45], 0.2, { col: [1, 0.7, 0.32], mat: [0.3, 0, 6] }, 8); M.extra.push({ p: [x, 2.38, z + 0.45], c: WARM, s: 5 }); L.push(x, 2.4, z + 0.6, 0.8); }
  const bX = 3.3, bZ = zf + 6.4; boat(M, bX, bZ, WD); M.tube([[bX - 0.6, 0.62, bZ + 1.6], [2.2, 0.5, bZ + 1.2], [1.7, 0.42, zf + 7.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  // the rock
  const rk = [rock(R, [-4, -1.6, 0.5], 8.2, 1.22), rock(R, [4.5, -1.6, -0.5], 8.4, 1.25), rock(R, [0, -1.8, -3.5], 8.6, 1.2), rock(R, [0, -1.8, 4.5], 7.2, 1.2)];
  for (let i = 0; i < 20; i++) { const a = mix(1.86, TAU + 1.28, i / 19), q = mix(0.95, 1.12, R()); rk.push(rock(R, [(HX + 2.9) * q * cos(a), mix(-1.6, -0.9, R()), (HZ + 3.1) * q * sin(a)], mix(2.6, 3.6, R()), mix(0.45, 1.5, R()))); }
  M.field(p => { let d = 9; for (const f of rk) d = min(d, f(p)); return d + 0.14 * (noise(p[0] * 1.2, p[1] * 1.2, p[2] * 1.2) - 0.5); }, [-15.5, -1, -14], [15.5, 3.4, 13.5], 0.25, { ne: 0.3, mat: [0.5, 0.1, 0], col: (n, _, p) => { const q = noise(p[0] * 0.9 + 4, p[1] * 2, p[2] * 0.9), moss = ss(0.5, 0.9, n[1]) * ss(0.4, 0.7, noise(p[0] * 0.8, 2, p[2] * 0.8)); return v3([0.04 + 0.06 * q, 0.045 + 0.058 * q, 0.048 + 0.055 * q], [0.02, 0.075, 0.03], moss * 0.7); } });
  return M;
}

// ── scatter dust over the finished surface ──
// ── Harrison, the Village Hidden in the Hee-Hee: a moonlit village of pagodas. Four lantern strings carry the four numbers ──
function village(r) {
  const M = new Mesh(), R = rng(11), ST = [0.23, 0.225, 0.26], MAS = [0.85, -1, 0], RED = [0.42, 0.05, 0.045], PL = [0.5, 0.47, 0.46], TILE = [0.05, 0.04, 0.10], BRS = [1, 0.72, 0.30], IR = [0.03, 0.03, 0.04], DK = [0.012, 0.012, 0.02], WD = hex('#3a2212'), WARM = [1, 0.5, 0.14], INK = [0.012, 0.011, 0.022];
  const L = M.L = [], T = M.T = [], S1 = mason(M, ST, MAS), wood = { col: RED, mat: [0.5, 0, 0] };
  // a swept roof: square in plan, hollow in the slope, corners turned up
  const roof = (c, y, half, inner, rise, lift) => { M.grid(32, 7, (u, v) => { const a = u * TAU + PI / 4, s = 1 / max(abs(cos(a)), abs(sin(a))), k = (s - 1) / 0.4142, q = mix(inner, half, v) * s * (1 + 0.05 * k * v); return [c[0] + q * cos(a), y + rise * pow(1 - v, 1.7) + lift * k * k * v * v - 0.1 * v, c[2] + q * sin(a)]; }, { col: (u, v) => TILE.map(x => x * (0.7 + 0.6 * ((u * 64) % 1 < 0.5 ? 1 : 0.55) + 0.5 * v)), mat: [0.4, 0.35, 0] });
    M.grid(32, 1, (u, v) => { const a = u * TAU + PI / 4, s = 1 / max(abs(cos(a)), abs(sin(a))), k = (s - 1) / 0.4142, q = half * s * (1 + 0.05 * k); return [c[0] + q * cos(a), y + lift * k * k - 0.1 - v * 0.14, c[2] + q * sin(a)]; }, { col: RED.map(x => x * 1.5), mat: [0.5, 0, 0] }); };
  const finial = (c, y, s) => { M.lathe([[0.16 * s, 0], [0.2 * s, 0.12 * s], [0.07 * s, 0.3 * s], [0.05 * s, 1.5 * s], [0.0, 1.9 * s]], 10, [c[0], y, c[2]], { col: BRS, mat: [0.25, 1, 0] }); for (let k = 0; k < 4; k++) M.lathe([[0.05 * s, 0], [(0.24 - k * 0.04) * s, 0.04 * s], [0.05 * s, 0.1 * s]], 10, [c[0], y + (0.5 + k * 0.26) * s, c[2]], { col: BRS, mat: [0.25, 1, 0] }); };
  // one storey: plaster walls, red posts and rails, paper windows that glow when the house is lit
  const storey = (c, y0, y1, w, lit) => { M.box([c[0], (y0 + y1) / 2, c[2]], [w * 2, y1 - y0, w * 2], { col: PL, mat: [0.8, 0, 0] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.box([c[0] + sx * w, (y0 + y1) / 2, c[2] + sz * w], [0.2, y1 - y0, 0.2], wood);
    for (const yy of [y0 + 0.1, y1 - 0.1]) { M.box([c[0], yy, c[2]], [w * 2 + 0.12, 0.16, w * 2 + 0.12], wood); }
    for (let f = 0; f < 4; f++) { const dx = [0, 1, 0, -1][f], dz = [1, 0, -1, 0][f], ww = w * 1.15, h0 = y0 + 0.42, h1 = y1 - 0.38, on = lit && hash3(f, Math.round(c[0] * 7), Math.round(y0 * 5)) > 0.12;
      M.grid(1, 1, (u, v) => [c[0] + dx * (w + 0.02) + dz * (u - 0.5) * ww, mix(h0, h1, v), c[2] + dz * (w + 0.02) - dx * (u - 0.5) * ww], { flat: 1, col: on ? (u, v) => [1, 0.62 + 0.1 * v, 0.24] : [0.05, 0.05, 0.09], mat: on ? [0.5, 0, 1.9] : [0.25, 0.3, 0] });
      for (let k = -1; k <= 1; k++) M.box([c[0] + dx * (w + 0.04) + dz * k * ww / 2, (h0 + h1) / 2, c[2] + dz * (w + 0.04) - dx * k * ww / 2], [dx ? 0.05 : 0.07, h1 - h0, dz ? 0.05 : 0.07], { col: DK, mat: [0.6, 0, 0] });
      M.box([c[0] + dx * (w + 0.04), (h0 + h1) / 2, c[2] + dz * (w + 0.04)], [dx ? 0.05 : ww, 0.06, dz ? 0.05 : ww], { col: DK, mat: [0.6, 0, 0] }); } };
  // the island: a stone terrace with steps down to the landing
  S1.mbox(-13.6, 13.6, -0.8, 1.2, -7.6, 5.6); S1.mbox(-3, 3, -0.5, 0.98, 5.6, 6.3);
  // four pagodas, one behind each lantern string
  const zc = -1.6, gz = 3.5, g0 = 2.2, dy = 0.68, X4 = [-8.1, -2.7, 2.7, 8.1];
  X4.forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], c = [x, 0, zc], n = cl(floor(p * 10 + 1e-6), 0, 14), lc = ok ? [1, 0.58, 0.14] : [1, 0.15, 0.06];
    S1.mbox(x - 2.25, x + 2.25, 1.2, 1.75, zc - 2.25, zc + 2.25);
    storey(c, 1.75, 3.9, 1.7, ok); roof(c, 3.9, 2.55, 1.3, 0.85, 0.5);
    storey(c, 4.6, 6.5, 1.32, ok); roof(c, 6.5, 2.1, 0.95, 0.8, 0.45);
    storey(c, 7.15, 8.8, 0.98, ok); roof(c, 8.8, 1.8, 0, 1.75, 0.45); finial(c, 10.5, 0.8);
    M.box([x, 2.6, zc + 1.74], [0.9, 1.7, 0.06], { col: [0.09, 0.03, 0.03], mat: [0.5, 0, 0] });
    if (ok) { L.push(x, 3.2, zc + 2.6, 0.9); M.extra.push({ p: [x, 3, zc + 1.9], c: WARM, s: 4.5 }); M.extra.push({ p: [x, 5.6, zc + 1.5], c: WARM, s: 3.2 }); }
    // the string: ten paper lanterns to goal, one lit for every ten percent, and more above for a month past goal
    const top = g0 + 14 * dy + 0.1, px = x - 0.7;
    M.tube([[px, 1.2, gz], [px, top + 0.35, gz]], 0.11, 1, 8, { col: WD.map(k => k * 1.3), mat: [0.7, 0, 0] }); M.tube([[px - 0.25, top, gz], [x + 0.5, top, gz]], 0.075, 1, 6, { col: WD.map(k => k * 1.3), mat: [0.7, 0, 0] }); M.lathe([[0.17, 0], [0.12, 0.12], [0.02, 0.3]], 8, [px, top + 0.35, gz], { col: BRS, mat: [0.25, 1, 0] });
    S1.mbox(px - 0.3, px + 0.3, 1.2, 1.5, gz - 0.3, gz + 0.3);
    M.tube([[x, top, gz], [x, g0 - 0.55, gz]], 0.018, 1, 4, { col: INK, mat: [0.9, 0, 0] }); M.lathe([[0.02, 0], [0.09, -0.1], [0.07, -0.42], [0.01, -0.5]], 8, [x, g0 - 0.5, gz], { col: RED.map(k => k * 1.6), mat: [0.6, 0, 0] });
    for (let k = 0; k < 14; k++) { const on = k < n, y = g0 + k * dy; if (k >= 10 && !on) continue;
      M.lathe([[0.12, -0.28], [0.24, -0.23], [0.32, -0.1], [0.335, 0], [0.32, 0.1], [0.24, 0.23], [0.12, 0.28]], 14, [x, y, gz], on ? { col: (u, v) => lc.map(q => q * (0.8 + 0.2 * sin(v * PI))), mat: [0.5, 0, k >= 10 ? 2.6 : 2.0] } : { col: [0.055, 0.045, 0.075], mat: [0.7, 0, 0] });
      for (const e of [-1, 1]) M.lathe([[0.02, e * 0.33], [0.13, e * 0.31], [0.13, e * 0.27]], 10, [x, y, gz], { col: IR, mat: [0.5, 0.6, 0] });
      if (on) M.extra.push({ p: [x, y, gz + 0.12], c: lc, s: k >= 10 ? 3.2 : 2.7 }); }
    M.lathe([[0.38, -0.035], [0.43, 0], [0.38, 0.035]], 18, [x, g0 + 8 * dy, gz], { col: [0.9, 0.93, 1], mat: [0.25, 1, 0.5] }); M.lathe([[0.38, -0.045], [0.44, 0], [0.38, 0.045]], 18, [x, g0 + 9 * dy, gz], { col: [1, 0.66, 0.22], mat: [0.25, 1, 0.3] });
    if (n) L.push(x, g0 + min(n, 10) * dy * 0.5, gz + 0.9, ok ? 0.8 : 0.45);
    T.push(x, i % 2 ? 14.2 : 12.8, zc);
  });
  // the watchtower, and the ninja who keeps it
  const tw = [-5.4, 0, -5.6]; S1.mbox(tw[0] - 1.5, tw[0] + 1.5, 1.2, 2.8, tw[2] - 1.5, tw[2] + 1.5);
  storey(tw, 2.8, 7.2, 1.0, 0); roof(tw, 7.2, 1.85, 0.8, 0.7, 0.4); storey(tw, 7.8, 11.6, 0.86, 0); roof(tw, 11.6, 1.65, 0.7, 0.7, 0.4); storey(tw, 12.2, 14.6, 0.74, 1); roof(tw, 14.6, 1.75, 0, 1.9, 0.5); finial(tw, 16.45, 0.75);
  L.push(tw[0], 13.4, tw[2] + 1.6, 0.6); M.extra.push({ p: [tw[0], 13.4, tw[2] + 0.9], c: WARM, s: 3.6 });
  { const o = [tw[0], 17.87, tw[2]], s = 1.45, J = (a, b, q) => M.tube([a, b].map(k => [o[0] + k[0] * s, o[1] + k[1] * s, o[2] + k[2] * s]), q * s, 1, 7, { col: INK, mat: [0.75, 0, 0] }), B = (k, q) => M.ball([o[0] + k[0] * s, o[1] + k[1] * s, o[2] + k[2] * s], q * s, { col: INK, mat: [0.75, 0, 0] }, 8);
    J([0.02, 0, 0], [0.06, 0.46, 0], 0.055); J([0.06, 0.46, 0], [0, 0.92, 0], 0.07); J([0, 0.92, 0], [-0.3, 0.66, 0.1], 0.07); J([-0.3, 0.66, 0.1], [-0.16, 0.3, 0.02], 0.055);
    J([0, 0.9, 0], [0.03, 1.42, 0], 0.13); B([0.04, 1.62, 0], 0.125);
    J([0.03, 1.38, 0], [0.34, 1.6, 0], 0.05); J([0.34, 1.6, 0], [0.5, 1.95, 0], 0.045); J([0.03, 1.38, 0], [-0.28, 1.2, 0.08], 0.05); J([-0.28, 1.2, 0.08], [-0.1, 0.98, 0.14], 0.045);
    B([0.5, 1.98, 0], 0.06); M.extra.push({ p: [o[0] + 0.5 * s, o[1] + 1.98 * s, o[2]], c: [0.9, 0.9, 1], s: 2.4 });
    M.grid(10, 3, (u, v) => [o[0] + (-0.06 - u * 0.95) * s, o[1] + (1.5 + 0.1 * u - (v - 0.5) * 0.11 * (1 - 0.5 * u) + 0.06 * sin(u * 7)) * s, o[2] + (-0.1 - 0.12 * u) * s], { col: [0.42, 0.12, 0.75], mat: [0.6, 0, 0.5], anim: (u, v) => [1, 0.22 * u] }); }
  // pines at the ends of the terrace, stone lanterns, a gate over the landing, a dock and a rowboat
  const pine = (x, z, h) => { M.tube([[x, 1.2, z], [x + 0.1, 1.2 + h * 0.5, z], [x, 1.2 + h, z]], t => mix(0.24, 0.05, t), 6, 7, { col: WD, mat: [0.8, 0, 0] }); for (let k = 0; k < 5; k++) { const y = 1.2 + h * (0.28 + k * 0.15), q = h * 0.25 * (1 - k * 0.15); M.lathe([[q, 0], [q * 0.55, h * 0.1], [0.04, h * 0.24]], 9, [x + (R() - 0.5) * 0.2, y, z + (R() - 0.5) * 0.2], { col: (u, v) => [0.018, 0.06 + 0.05 * v, 0.055].map(c => c * (0.7 + 0.6 * ((u * 9) % 1))), mat: [0.75, 0, 0] }); } };
  pine(12.1, -5.6, 8.6); pine(11.2, -3.2, 5.8); pine(-12.4, -5.0, 7.2); pine(-11.9, 3.4, 4.6); pine(12.4, 3.2, 4.2);
  const toro = (x, z) => { M.lathe([[0.42, 0], [0.42, 0.14], [0.16, 0.26], [0.13, 1.05], [0.36, 1.2], [0.36, 1.3]], 6, [x, 1.2, z], { col: ST.map(c => c * 1.25), mat: [0.85, 0, 0] }); M.lathe([[0.26, 0], [0.26, 0.42]], 6, [x, 2.5, z], { col: [1, 0.66, 0.28], mat: [0.5, 0, 3.2] }); M.lathe([[0.56, 0], [0.3, 0.22], [0.06, 0.34], [0.09, 0.5], [0.0, 0.58]], 6, [x, 2.92, z], { col: ST.map(c => c * 1.25), mat: [0.85, 0, 0] }); M.extra.push({ p: [x, 2.7, z], c: WARM, s: 4.6 }); L.push(x, 2.7, z + 0.5, 0.8); };
  toro(-5.4, 4.6); toro(5.4, 4.6);
  for (let i = 0; i < 12; i++) { const x = -5.5 + i, k = 0.8 + 0.6 * R(); M.box([x, 0.72, 8.4], [0.94, 0.12, 4.6], { col: WD.map(c => c * k * 1.5), mat: [0.72, 0, 0] }); }
  for (const x of [-5.9, -2, 2, 5.9]) for (const z of [6.5, 10.6]) M.tube([[x, -0.6, z], [x, 1.15, z]], 0.16, 1, 8, { col: WD, mat: [0.7, 0, 0] });
  { M.X = p => [p[0] * 0.5 + 14.2, p[1] * 0.66 - 0.7, p[2] + 3.6]; const z = 10.3, V = { col: RED.map(c => c * 1.7), mat: [0.45, 0, 0] }; for (const x of [-4.6, 4.6]) { M.tube([[x, 0.6, z], [x * 0.965, 6.6, z]], 0.24, 1, 12, V); M.lathe([[0.34, 0], [0.34, 0.5], [0.26, 0.56]], 12, [x, 0.7, z], { col: INK, mat: [0.6, 0, 0] }); }
    M.box([0, 5.55, z], [10.2, 0.34, 0.3], V); M.grid(20, 1, (u, v) => [mix(-5.9, 5.9, u), 6.62 + 0.55 * pow(abs(2 * u - 1), 2.4) + v * 0.36, z + 0], V); M.box([0, 6.1, z], [0.34, 0.8, 0.26], V);
    M.grid(20, 2, (u, v) => [mix(-6.2, 6.2, u), 7.0 + 0.6 * pow(abs(2 * u - 1), 2.4) + 0.14 * (1 - abs(2 * v - 1)), z + (v - 0.5) * 0.7], { col: INK, mat: [0.4, 0.3, 0] }); M.X = null; }
  boat(M, 7.6, 8.4, WD); M.tube([[7.0, 0.62, 10.0], [6.5, 0.5, 10.3], [5.9, 1.0, 10.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  return M;
}

// ── Piqua, Certified Big Dill: a pickle works on the water. Four great jars carry the four numbers ──
function pickle(r) {
  const M = new Mesh(), R = rng(23), ST = [0.24, 0.25, 0.235], MAS = [0.85, -1, 0], BRS = [1, 0.72, 0.30], IR = [0.03, 0.03, 0.035], DK = [0.012, 0.014, 0.012], WD = hex('#3a2212'), WARM = [1, 0.5, 0.14], GRN = [0.10, 0.30, 0.035], BARN = [0.055, 0.15, 0.06], REDC = [0.62, 0.05, 0.04];
  const L = M.L = [], T = M.T = [], S1 = mason(M, ST, MAS);
  // a pickle: a bent, warty tube
  const dill = (a, b, bend, q, gl, tone) => { const mid = v3(a, b, 0.5).map((x, k) => x + bend[k]), t0 = tone || 1; M.tube([a, v3(a, mid, 0.55), mid, v3(mid, b, 0.45), b], t => q * pow(max(sin(PI * (0.04 + 0.92 * t)), 0), 0.42), 18, 12, { col: (u, v, p) => GRN.map((c, k) => c * t0 * (0.62 + 0.75 * noise(p[0] * 3.1 / q * 0.4, p[1] * 1.2 / q * 0.4, p[2] * 3.1 / q * 0.4) + (k === 1 ? 0.12 : 0) + 0.35 * ((u * 6) % 1 < 0.14 ? 1 : 0))), mat: [0.42, 0, gl || 0] });
    for (let k = 0; k < 16; k++) { const t = 0.12 + 0.76 * R(), an = R() * TAU, c = v3(v3(a, mid, min(t * 2, 1)), b, max(t * 2 - 1, 0)), rr = q * pow(sin(PI * (0.04 + 0.92 * t)), 0.42) * 0.96; M.ball([c[0] + rr * cos(an), c[1], c[2] + rr * sin(an)], q * 0.09, { col: GRN.map(x => x * t0 * 1.5), mat: [0.4, 0, gl || 0] }, 5); } };
  const plank = (x0, x1, y0, y1, z, c, n) => M.grid(n, 1, (u, v) => [mix(x0, x1, u), mix(y0, y1, v), z], { flat: 1, col: (u, v) => c.map(k => k * (0.72 + 0.55 * hash3(floor(u * n - 1e-4), 7, floor(x0 * 3)))), mat: [0.7, 0, 0] });
  // the quay and the pickle works behind it: a board barn with a curved roof
  S1.mbox(-13.6, 13.6, -0.8, 1.2, -7.6, 5.6); S1.mbox(-11.8, 11.8, 1.2, 1.9, -7.25, -2.35);
  plank(-11.5, 11.5, 1.9, 8.2, -2.6, BARN, 46); plank(-11.5, 11.5, 1.9, 8.2, -7, BARN, 46);
  for (const x of [-11.5, 11.5]) M.grid(10, 1, (u, v) => { const z = mix(-7, -2.6, u), k = 1 - pow(2 * u - 1, 2); return [x, mix(1.9, 8.2 + 3.1 * pow(k, 0.6), v), z]; }, { flat: 1, col: (u, v) => BARN.map(k => k * (0.75 + 0.5 * hash3(floor(u * 10 - 1e-4), 3, 1))), mat: [0.7, 0, 0] });
  M.grid(16, 1, (u, v) => { const k = 1 - pow(2 * u - 1, 2); return [mix(-12, 12, v), 8.2 + 3.1 * pow(k, 0.6) + 0.06, mix(-7.45, -2.15, u)]; }, { col: (u, v) => [0.05, 0.055, 0.06].map(c => c * (0.7 + 0.6 * ((v * 30) % 1 < 0.9 ? 1 : 0.4))), mat: [0.36, 0.5, 0] });
  M.box([0, 8.2, -2.55], [23.2, 0.22, 0.16], { col: [0.6, 0.56, 0.42], mat: [0.7, 0, 0] });
  for (const cx of [-8.1, -2.7, 2.7, 8.1]) { M.grid(1, 1, (u, v) => [cx + (u - 0.5) * 1.7, mix(4.3, 6.7, v), -2.54], { flat: 1, col: (u, v) => [1, 0.66 + 0.1 * v, 0.26], mat: (u, v) => [0.5, 0, 1.4 + v] });
    M.box([cx, 5.5, -2.5], [0.08, 2.4, 0.08], { col: DK, mat: [0.5, 0.5, 0] }); M.box([cx, 5.5, -2.5], [1.7, 0.08, 0.08], { col: DK, mat: [0.5, 0.5, 0] }); for (const [w, h, y] of [[2.0, 0.16, 4.22], [2.0, 0.16, 6.78]]) M.box([cx, y, -2.5], [w, h, 0.14], { col: [0.6, 0.56, 0.42], mat: [0.7, 0, 0] }); for (const sx of [-1, 1]) M.box([cx + sx * 0.93, 5.5, -2.5], [0.16, 2.72, 0.14], { col: [0.6, 0.56, 0.42], mat: [0.7, 0, 0] }); M.extra.push({ p: [cx, 5.5, -2.3], c: [1, 0.62, 0.26], s: 3.6 }); }
  L.push(-5.4, 5.4, -1.7, 0.5, 5.4, 5.4, -1.7, 0.5);
  // the sign on the roof: the big dill himself, in a bandana and an eye patch
  { const sx = -8.6, sz = -4.8, y0 = 11.5; M.box([sx, y0 - 0.1, sz], [3.4, 0.3, 1.6], { col: WD, mat: [0.7, 0, 0] }); for (const e of [-1.3, 1.3]) M.tube([[sx + e, y0 - 0.9, sz - 0.5], [sx + e * 0.4, y0 + 3.4, sz - 0.25]], 0.07, 1, 5, { col: IR, mat: [0.5, 0.7, 0] });
    dill([sx, y0 - 0.1, sz], [sx + 0.5, y0 + 8.9, sz], [-0.55, 0, 0], 1.75, 0.22, 1.25);
    const fy = y0 + 6.1, fz = sz + 1.62, fx = sx - 0.12; M.ball([fx + 0.62, fy, fz - 0.06], 0.3, { col: [0.95, 0.95, 0.9], mat: [0.3, 0, 0.8] }, 10); M.ball([fx + 0.66, fy, fz + 0.2], 0.13, { col: DK, mat: [0.3, 0, 0] }, 8);
    M.grid(10, 4, (u, v) => { const a = u * TAU, q = 0.36 * sqrt(v); return [fx - 0.62 + q * cos(a), fy + q * sin(a), fz + 0.03 - 0.1 * v]; }, { col: DK, mat: [0.5, 0, 0] });
    M.tube(t => { const a = mix(-0.25, PI + 0.25, t) + PI / 2; return [sx + 0.26 + 1.72 * sin(a - PI / 2) * -1, fy + 0.42 - 0.25 * t, sz + 1.72 * cos(a - PI / 2)]; }, 0.05, 20, 5, { col: DK, mat: [0.5, 0, 0] });
    M.tube(t => [fx + mix(-0.55, 0.75, t), fy - 1.25 - 0.42 * sin(PI * t) + 0.25 * t, fz + 0.1 - 0.5 * pow(2 * t - 1, 2)], 0.075, 12, 6, { col: DK, mat: [0.5, 0, 0] });
    M.grid(28, 4, (u, v) => { const a = u * TAU, yy = y0 + 7.15 + v * 1.2, q = 1.79 * pow(max(sin(PI * (0.04 + 0.92 * (yy - y0 + 0.1) / 9.0)), 0), 0.42) + 0.05; return [sx + 0.36 + (yy - y0 - 4.4) * 0.03 + q * cos(a), yy, sz + q * sin(a)]; }, { col: (u, v) => REDC.map(c => c * (0.8 + 0.4 * ((u * 28 + v * 3) % 2 < 1 ? 1 : 0.55))), mat: [0.65, 0, 0.25] });
    M.ball([sx + 2.1, y0 + 7.75, sz - 0.3], 0.27, { col: REDC, mat: [0.65, 0, 0.25] }, 7);
    for (const e of [0, 1]) M.grid(8, 3, (u, v) => [sx + 2.2 + u * 1.5, y0 + 7.75 - u * (0.35 + e * 0.5) + (v - 0.5) * 0.42 * (1 - 0.4 * u), sz - 0.3 - e * 0.2 + 0.12 * sin(u * 5)], { col: REDC, mat: [0.65, 0, 0.25], anim: (u, v) => [1, 0.3 * u] });
    L.push(sx, y0 + 4.5, sz + 3.2, 0.5); }
  // four jars: the brine rises with percent to goal, and it glows green at 90% or better
  const zc = 1.0, g0 = 1.95, per = 4.5, jr = 1.85, gt = g0 + per * 1.45 + 0.12;
  [-8.1, -2.7, 2.7, 8.1].forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], lvl = g0 + per * cl(p, 0.02, 1.45), liq = ok ? [0.55, 1, 0.16] : [1, 0.17, 0.05], jar = q => M.lathe(q, 36, [x, 0, zc], { col: [0.03, 0.045, 0.04], mat: [0.05, 0.9, 0] });
    for (let k = 0; k < 6; k++) M.box([x, 1.26 + (k % 2) * 0.32, zc - 1.5 + k * 0.6], k % 2 ? [3.7, 0.16, 0.5] : [0.5, 0.5, 0.5].map((s, q) => q ? s : 3.5), { col: WD.map(c => c * (1.2 + 0.6 * R())), mat: [0.72, 0, 0] });
    M.box([x, 1.82, zc], [3.9, 0.16, 3.9], { col: WD.map(c => c * 1.7), mat: [0.72, 0, 0] });
    M.lathe([[jr * 0.86, 1.9], [jr, g0 + 0.08], [jr, lvl], [0.02, lvl]], 36, [x, 0, zc], { col: (u, v, q) => liq.map(c => c * (0.55 + 0.5 * ss(g0, lvl, q[1]))), mat: [0.3, 0, ok ? 0.7 : 0.62] });
    if (lvl < gt - 0.05) jar([[jr, lvl], [jr, gt]]); jar([[jr, gt], [jr * 0.97, gt + 0.25], [jr * 0.74, gt + 0.75], [jr * 0.7, gt + 0.95]]);
    M.lathe([[jr * 0.78, gt + 0.9], [jr * 0.78, gt + 1.5], [jr * 0.7, gt + 1.58], [0.02, gt + 1.6]], 36, [x, 0, zc], { col: (u, v) => BRS.map(c => c * ((u * 36) % 1 < 0.5 ? 1 : 0.7)), mat: [0.28, 1, 0] });
    M.ball([x, gt + 1.72, zc], 0.2, { col: BRS, mat: [0.25, 1, 0] }, 8);
    // pickles pressed against the glass, as many as the brine will cover
    for (let row = 0; row < 3; row++) { const y = g0 + 0.18 + row * 2.1; for (let k = 0; k < 7; k++) { const a = (k + 0.5 * row) / 7 * TAU + 0.3 * i, len = 1.55 + 0.4 * hash3(k, row, i); if (y + len > lvl - 0.1) continue; const q = jr - 0.17, c = [x + q * cos(a), 0, zc + q * sin(a)], sk = (hash3(k, row + 9, i) - 0.5) * 0.5; dill([c[0] - sk * sin(a) * 0.5, y, c[2] + sk * cos(a) * 0.5], [c[0] + sk * sin(a) * 0.5, y + len, c[2] - sk * cos(a) * 0.5], [0.08 * cos(a), 0, 0.08 * sin(a)], 0.34, 0.12, 0.8); } }
    M.lathe([[jr + 0.02, -0.05], [jr + 0.07, 0], [jr + 0.02, 0.05]], 36, [x, g0 + per * 0.9, zc], { col: [0.9, 0.93, 1], mat: [0.25, 1, 0.55] }); M.lathe([[jr + 0.02, -0.07], [jr + 0.08, 0], [jr + 0.02, 0.07]], 36, [x, g0 + per, zc], { col: [1, 0.66, 0.22], mat: [0.25, 1, 0.3] });
    M.extra.push({ p: [x, mix(g0, lvl, 0.7), zc + jr + 0.1], c: liq, s: 4.2 }); L.push(x, mix(g0, lvl, 0.55), zc + jr + 1.1, ok ? 0.55 : 0.35);
    if (ok) for (let k = 0; k < 34; k++) M.extra.push({ p: [x + (R() - 0.5) * 2.6, gt + 1.6 + R() * 0.6, zc + (R() - 0.5) * 2.6], c: [0.6, 1, 0.3], s: 1.5, a: [7, R()] });
    T.push(x, i % 2 ? 13.3 : 11.9, zc);
  });
  // crates of cucumbers, a dock with lanterns, and a rowboat
  for (const [x, z, s] of [[-12.2, 3.4, 1.3], [-11.0, 4.5, 1.1], [12.1, 3.8, 1.3], [-4.2, 7.6, 1.1], [4.5, 9.2, 1]]) { const y = z > 5.6 ? 0.78 : 1.2; M.box([x, y + 0.42 * s, z], [1.5 * s, 0.84 * s, 1.1 * s], { col: WD.map(c => c * (1.3 + 0.5 * R())), mat: [0.72, 0, 0] }); for (const e of [-1, 1]) M.box([x, y + 0.42 * s, z + e * 0.56 * s], [1.56 * s, 0.14 * s, 0.04], { col: WD.map(c => c * 2.2), mat: [0.72, 0, 0] });
    for (let k = 0; k < 7; k++) { const a = R() * TAU, cx = x + (R() - 0.5) * 0.7 * s, cz = z + (R() - 0.5) * 0.5 * s, l = 0.42 * s; dill([cx - l * cos(a), y + 0.9 * s + R() * 0.12, cz - l * sin(a)], [cx + l * cos(a), y + 0.9 * s + R() * 0.12, cz + l * sin(a)], [0, 0.05, 0], 0.17 * s, 0, 1.1); } }
  S1.mbox(-3, 3, -0.5, 0.98, 5.6, 6.3); for (let i = 0; i < 12; i++) { const x = -5.5 + i, k = 0.8 + 0.6 * R(); M.box([x, 0.72, 8.4], [0.94, 0.12, 4.6], { col: WD.map(c => c * k * 1.5), mat: [0.72, 0, 0] }); }
  for (const x of [-5.9, -2, 2, 5.9]) for (const z of [6.5, 10.6]) M.tube([[x, -0.6, z], [x, z > 10 && abs(x) > 5 ? 3.1 : 1.15, z]], 0.16, 1, 8, { col: WD, mat: [0.7, 0, 0] });
  for (const x of [-5.9, 5.9]) { const z = 10.6; M.tube([[x, 3.1, z], [x - Math.sign(x) * 0.5, 3.3, z], [x - Math.sign(x) * 0.7, 3.05, z]], 0.04, 5, 5, { col: IR, mat: [0.5, 0.7, 0] }); M.ball([x - Math.sign(x) * 0.7, 2.8, z], 0.22, { col: [1, 0.7, 0.32], mat: [0.3, 0, 6] }, 8); M.extra.push({ p: [x - Math.sign(x) * 0.7, 2.8, z], c: WARM, s: 5.5 }); L.push(x - Math.sign(x) * 0.9, 2.8, z - 0.3, 0.9); }
  boat(M, 7.2, 8.6, WD); M.tube([[6.6, 0.62, 10.2], [6.2, 0.5, 10.4], [5.9, 1.0, 10.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  return M;
}

// ── Hamilton, the Hamiltucky: a black-sailed ghost ship at anchor. Four masts carry the four numbers ──
function ghost(r) {
  const M = new Mesh(), R = rng(31), wood = [0.035, 0.045, 0.05], dark = [0.012, 0.016, 0.02], bone = [0.5, 0.55, 0.5], rope = [0.05, 0.055, 0.05], GH = [0.25, 1, 0.72], IR = [0.03, 0.03, 0.035];
  const L = M.L = [], T = M.T = [], X0 = -12.6, X1 = 12.3, sx = x => cl((x - X0) / (X1 - X0), 0.02, 0.97);
  const beam = s => 1.18 * (s < 0.7 ? mix(1.95, 2.75, ss(0, 0.42, s)) : 2.75 * sqrt(max(1 - pow((s - 0.7) / 0.3, 2.1), 0)));
  const topY = s => 2.7 + 1.5 * ss(0.36, 0.30, s) + 1.0 * ss(0.19, 0.13, s) + 0.9 * (1 - s) * (1 - s) + 1.05 * ss(0.72, 1, s);
  const hull = (s, v, g) => { const yk = -1.5 + 2.4 * pow(ss(0.8, 1, s), 2), yt = topY(s); return [mix(X0, X1, s) + v * 1.5 * ss(0.8, 1, s) - (1 - s) * (1 - s) * v * 0.9, mix(yk, yt, v), g * beam(s) * pow(sin(min(v * 1.25, 1) * PI / 2), 0.62) * (1 - 0.16 * ss(0.55, 1, v))]; };
  const deck = x => topY(sx(x)) - 0.62;
  for (const g of [-1, 1]) {
    M.grid(110, 26, (u, v) => hull(u, v, g), { col: (u, v, p) => { const pl = 0.6 + 0.8 * noise(p[0] * 0.9, p[1] * 7, g * 3), seam = (v * 26 % 2 < 1) ? 0.75 : 1.1, weed = ss(1.1, 0.1, p[1]) * 0.6; return v3(v3(dark, wood, ss(0.2, 0.6, v)), [0.02, 0.09, 0.06], weed).map(x => x * pl * seam); }, mat: [0.5, 0, 0] });
    for (const [v, q] of [[1, 0.13], [0.905, 0.06], [0.775, 0.06]]) M.tube(t => { const k = hull(mix(0.005, 0.992, t), v, g); k[2] += g * 0.04; return k; }, q, 80, 6, { col: bone.map(c => c * 0.55), mat: [0.55, 0.3, 0] });
    for (let i = 0; i < 11; i++) { const q = hull(0.26 + i * 0.05, 0.655, g); M.box([q[0], q[1], q[2] + g * 0.02], [0.5, 0.46, 0.16], { col: GH, mat: [0.5, 0, 1.6] }); M.tube([[q[0], q[1] - 0.02, q[2]], [q[0], q[1] + 0.04, q[2] + g * 0.72]], 0.12, 1, 8, { col: IR, mat: [0.3, 0.9, 0] }); if (g > 0) M.extra.push({ p: [q[0], q[1], q[2] + 0.25], c: GH, s: 2.3 }); }
  }
  L.push(-5, 2.2, 4.6, 0.5, 4, 2.2, 4.6, 0.5);
  M.grid(70, 6, (u, v) => { const s = mix(0.005, 0.97, u), q = hull(s, 0.9, 1); return [q[0], topY(s) - 0.62, mix(-q[2], q[2], v)]; }, { col: (u, v) => wood.map(x => x * (1.6 + 0.5 * sin(v * 60))), mat: [0.75, 0, 0] });
  M.grid(12, 12, (u, v) => { const a = hull(0, v, 1); return [a[0], a[1], mix(-a[2], a[2], u)]; }, { col: wood, mat: [0.5, 0, 0] });
  for (let q = 0; q < 2; q++) for (let i = 0; i < 5; i++) M.box([X0 - 0.72 - q * 0.24, 3.5 + q * 1.35, (i - 2) * 0.76], [0.16, 0.86, 0.5], { col: GH, mat: [0.4, 0, 1.9] });
  M.extra.push({ p: [X0 - 1, 4.2, 0], c: GH, s: 6 }); L.push(X0 - 2, 4.2, 1.5, 0.7);
  for (const z of [-1.5, 1.5]) { M.tube([[X0 - 0.9, 6, z], [X0 - 1.1, 7.1, z]], 0.05, 1, 6, { col: bone, mat: [0.4, 0.6, 0] }); M.ball([X0 - 1.1, 7.35, z], 0.3, { col: GH, mat: [0.3, 0, 4] }); M.extra.push({ p: [X0 - 1.1, 7.35, z], c: GH, s: 4.6 }); }
  // four masts: each black sail is hoisted to percent to goal, and the masthead burns with ghost fire at 90% or better
  const g0 = 6.5, per = 5.6, top = g0 + per * 1.45 + 0.9, X4 = [-8.1, -2.7, 2.7, 8.1];
  X4.forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], lvl = g0 + per * cl(p, 0.06, 1.45), dk = deck(x), lc = ok ? GH : [1, 0.16, 0.06], hw = 2.25;
    M.tube([[x, dk - 0.3, 0], [x, top, 0]], t => mix(0.27, 0.11, t), 14, 10, { col: wood.map(c => c * 1.6), mat: [0.55, 0, 0] });
    M.lathe([[0.01, 0], [0.5, 0.05], [0.62, 0.45], [0.56, 0.45], [0.42, 0.1]], 12, [x, top - 0.95, 0], { col: wood.map(c => c * 1.4), mat: [0.55, 0, 0] });
    M.tube([[x - hw - 0.3, lvl + 0.1, 0.3], [x + hw + 0.3, lvl + 0.1, 0.3]], t => mix(0.06, 0.12, sin(t * PI)), 6, 6, { col: wood.map(c => c * 1.8), mat: [0.55, 0, 0] });
    M.grid(26, 18, (u, v) => { const jag = 0.5 * hash3(floor(u * 13), i, 2) + 0.28 * hash3(floor(u * 26), i, 5), yb = g0 + 0.1 + jag * min(1, (lvl - g0) / 2.5), bel = 0.85 * pow(sin(PI * mix(0.1, 1, v) * 0.96), 0.8) * (1 - pow(abs(2 * u - 1), 2.4) * 0.8) * min(1, (lvl - g0) / 3); return [x + (u * 2 - 1) * hw * (1 - 0.05 * sin(PI * v)), mix(yb, lvl, v), 0.42 + bel]; },
      { col: (u, v) => { const seam = abs((u * 6) % 1 - 0.5) > 0.46 ? 0.5 : 1, edge = max(ss(0.12, 0, v), ss(0.9, 1, abs(2 * u - 1))); return v3([0.022, 0.026, 0.032].map(c => c * seam), lc, edge * 0.6 + 0.045); }, mat: (u, v) => [0.7, 0, 0.14 + 1.25 * max(ss(0.12, 0, v), ss(0.9, 1, abs(2 * u - 1)))], anim: (u, v) => [1, 0.09 * sin(PI * u) * (1.1 - v)] });
    M.lathe([[0.2, -0.05], [0.34, 0], [0.2, 0.05]], 16, [x, g0 + per * 0.9, 0], { col: [0.9, 0.93, 1], mat: [0.25, 1, 0.6] }); M.lathe([[0.19, -0.07], [0.35, 0], [0.19, 0.07]], 16, [x, g0 + per, 0], { col: [1, 0.66, 0.22], mat: [0.25, 1, 0.35] });
    M.lathe([[0.02, 0], [0.16, 0.06], [0.2, 0.34], [0.14, 0.4], [0.02, 0.42]], 8, [x, top, 0], { col: IR, mat: [0.4, 0.8, 0] });
    if (ok) { M.ball([x, top + 0.7, 0], 0.26, { col: GH, mat: [0.3, 0, 5], anim: [8, 0.5] }, 8); M.extra.push({ p: [x, top + 0.75, 0], c: GH, s: 6 }); L.push(x, top + 0.5, 1.2, 0.8); for (let k = 0; k < 22; k++) M.extra.push({ p: [x + (R() - 0.5) * 0.5, top + 0.7 + R() * 0.4, (R() - 0.5) * 0.5], c: GH, s: 1.5, a: [7, R()] }); }
    else M.ball([x, top + 0.62, 0], 0.18, { col: [0.5, 0.05, 0.03], mat: [0.4, 0, 1.2] }, 8);
    M.extra.push({ p: [x, mix(g0, lvl, 0.5), 1.3], c: lc, s: 3.4 }); L.push(x, mix(g0, lvl, 0.5), 2.4, ok ? 0.4 : 0.3);
    for (const g of [-1, 1]) { for (let k = 0; k < 3; k++) { const q = hull(sx(x - 0.7 + k * 0.7), 1, g); M.tube([q, [x, top - 0.8, g * 0.1]], 0.026, 1, 4, { col: rope, mat: [0.9, 0, 0] }); }
      for (let q = 1; q < 9; q++) { const t = q / 11, A = hull(sx(x - 0.7), 1, g), B = hull(sx(x + 0.7), 1, g), E = [x, top - 0.8, g * 0.1]; M.tube([v3(A, E, t), v3(B, E, t)], 0.018, 1, 4, { col: rope, mat: [0.9, 0, 0] }); } }
    T.push(x, i % 2 ? top + 3.9 : top + 2.5, 0);
  });
  const stay = (a, b) => M.tube([a, v3(a, b, 0.5).map((x, k) => k === 1 ? x - 0.25 : x), b], 0.024, 8, 4, { col: rope, mat: [0.9, 0, 0] });
  for (let i = 0; i < 3; i++) stay([X4[i], top - 0.2, 0], [X4[i + 1], top - 0.2, 0]);
  const bs = [[12.6, 4.7, 0], [17.6, 7.0, 0]]; M.tube(bs, t => mix(0.24, 0.07, t), 6, 8, { col: wood.map(c => c * 1.6), mat: [0.55, 0, 0] }); stay([8.1, top - 0.2, 0], bs[1]); stay([-8.1, top - 0.2, 0], [X0 - 0.6, 6.2, 0]);
  M.grid(14, 14, (u, v) => { const q = v3(v3([10.3, 5.3, 0.1], [17.1, 7.0, 0], u), [8.3, top - 1.2, 0], v); q[2] += sin(PI * u) * sin(PI * v) * 1.2; return q; }, { col: (u, v) => [0.022, 0.026, 0.032].map(c => c * (1 + 2 * ss(0.85, 1, max(u, 1 - u)))), mat: [0.7, 0, 0.1], anim: (u, v) => [1, 0.08 * sin(PI * u) * (1 - v)] });
  // the black flag at the stern, tattered
  M.tube([[X0 + 0.5, 5.4, 0], [X0 - 0.3, 10.2, 0]], 0.07, 1, 6, { col: wood.map(c => c * 1.6), mat: [0.55, 0, 0] });
  M.grid(18, 6, (u, v) => [X0 - 0.3 - u * 3.0, 10.1 - (1 - v) * mix(1.5, 0.9 - 0.5 * hash3(floor(v * 6), 4, 4), u) - u * 0.25, 0.1 * sin(u * 6)], { col: [0.02, 0.022, 0.028], mat: [0.7, 0, 0.12], anim: u => [1, 0.34 * u] });
  // the anchor chain, and mist on the water
  M.tube([[11.2, 3.2, 2.6], [12.6, 1.2, 3.4], [13.4, -0.6, 3.9]], 0.07, 8, 5, { col: IR, mat: [0.5, 0.8, 0] });
  for (let k = 0; k < 150; k++) { const a = R() * TAU, q = 0.55 + 0.6 * R(); M.extra.push({ p: [16.5 * q * cos(a), 0.25 + R() * 0.9, 6.5 * q * sin(a)], c: [0.45, 0.95, 0.8], s: 1.25 + R() * 0.5, a: [5, R()] }); }
  return M;
}

// ── Lebanon Warriors, Champion of the Arena: a torchlit arena on the water. Four marble columns carry the four numbers ──
function arena(r) {
  const M = new Mesh(), R = rng(43), TR = [0.30, 0.25, 0.19], MAS = [0.85, -1, 0], MB = [0.62, 0.59, 0.53], BZ = [0.72, 0.42, 0.16], BRS = [1, 0.72, 0.30], IR = [0.03, 0.03, 0.035], DK = [0.014, 0.011, 0.01], WD = hex('#3a2212'), WARM = [1, 0.5, 0.14], CRIM = [0.55, 0.03, 0.03], SAND = [0.36, 0.28, 0.17];
  const L = M.L = [], T = M.T = [], S1 = mason(M, TR, MAS), bz = { col: (u, v, p) => BZ.map(c => c * (0.7 + 0.6 * noise(p[0] * 2, p[1] * 2, p[2] * 2))), mat: [0.3, 1, 0] };
  const fire = (c, s, pw) => { M.ball([c[0], c[1] + 0.3 * s, c[2]], 0.34 * s, { col: [1, 0.6, 0.16], mat: [0.4, 0, 6], anim: [8, 0.6] }, 8); M.extra.push({ p: [c[0], c[1] + 0.45 * s, c[2]], c: WARM, s: 6.5 * s }); for (let k = 0; k < 18; k++) M.extra.push({ p: [c[0] + (R() - 0.5) * 0.5 * s, c[1] + 0.3 * s + R() * 0.5, c[2] + (R() - 0.5) * 0.5 * s], c: [1, 0.55, 0.16], s: 1.7, a: [7, R()] }); L.push(c[0], c[1] + 0.6, c[2] + 0.8, pw); };
  // the island, sanded, and the curved arcade behind it: two tiers of arches, some with torchlight inside
  S1.mbox(-13.6, 13.6, -0.8, 1.2, -7.6, 5.6); M.grid(30, 14, (u, v) => [mix(-13.3, 13.3, u), 1.215, mix(-7.3, 5.3, v)], { col: (u, v, p) => SAND.map(c => c * (0.75 + 0.5 * noise(p[0] * 0.8, 3, p[2] * 0.8))), mat: [0.9, 0, 0] });
  const A0 = -1.16, A1 = 1.16, NB = 13, arc = (a, q) => [(12.9 + q) * sin(a), -2.1 - (4.9 + q) * cos(a)], H1 = 5.5, H2 = 9.3, H3 = 10.5;
  const wall = (q, flip) => M.grid(NB * 12, 44, (u, v) => { const a = mix(A0, A1, u), k = arc(a, q); return [k[0], mix(1.2, H3, v), k[1]]; }, { col: (u, v) => { const y = mix(1.2, H3, v), bx = (u * NB) % 1 - 0.5, b = floor(u * NB - 1e-5), t2 = y > H1, y0 = t2 ? H1 + 0.55 : 1.2, ht = t2 ? 2.0 : 2.5, hw = 0.29, open = !flip && y < H2 - 0.2 && abs(bx) < hw && y > y0 && (y < y0 + ht || hypot(bx / hw, (y - y0 - ht) / 0.95) < 1);
      if (open) return hash3(b, t2 ? 2 : 1, 9) > (t2 ? 0.7 : 0.72) ? [1, 0.5, 0.15] : DK; const band = abs(y - H1) < 0.14 || abs(y - H2) < 0.14 || y > H3 - 0.14 ? 1.35 : 1, pil = abs(abs(bx) - 0.42) < 0.05 && y < H2 ? 1.25 : 1; return TR.map(c => c * band * pil * (flip ? 0.6 : 1)); },
    mat: (u, v) => { const y = mix(1.2, H3, v), bx = (u * NB) % 1 - 0.5, b = floor(u * NB - 1e-5), t2 = y > H1, y0 = t2 ? H1 + 0.55 : 1.2, ht = t2 ? 2.0 : 2.5, hw = 0.29, open = !flip && y < H2 - 0.2 && abs(bx) < hw && y > y0 && (y < y0 + ht || hypot(bx / hw, (y - y0 - ht) / 0.95) < 1); return open ? [0.6, 0, hash3(b, t2 ? 2 : 1, 9) > (t2 ? 0.7 : 0.72) ? 0.8 : 0] : MAS; }, anim: u => [6, u * 31] });
  wall(0, 0); wall(1.5, 1); M.grid(NB * 6, 1, (u, v) => { const a = mix(A0, A1, u), k = arc(a, v * 1.5); return [k[0], H3, k[1]]; }, { col: TR.map(c => c * 1.2), mat: MAS, anim: u => [6, u * 31] });
  for (const a of [A0, A1]) { const k0 = arc(a, 0), k1 = arc(a, 1.5); M.grid(1, 1, (u, v) => [mix(k0[0], k1[0], u), mix(1.2, H3, v), mix(k0[1], k1[1], u)], { flat: 1, col: TR, mat: MAS, anim: u => [6, u * 1.5] }); }
  for (let b = 0; b < NB; b++) if (hash3(b, 1, 9) > 0.72) { const k = arc(mix(A0, A1, (b + 0.5) / NB), -0.4); M.extra.push({ p: [k[0], 2.6, k[1]], c: WARM, s: 3.4 }); }
  L.push(-6, 3, -4.6, 0.5, 6, 3, -4.6, 0.5, 0, 7.4, -5.6, 0.4);
  for (let b = 0; b <= NB; b += 1) { const k = arc(mix(A0, A1, b / NB), 0.75); M.tube([[k[0], H3, k[1]], [k[0], H3 + 1.5, k[1]]], 0.05, 1, 5, { col: WD, mat: [0.7, 0, 0] }); if (b % 2) M.grid(6, 2, (u, v) => [k[0] + u * 1.1, H3 + 1.45 - v * 0.5 - u * 0.1, k[1]], { col: CRIM, mat: [0.65, 0, 0.3], anim: u => [1, 0.3 * u] }); }
  // the champion's helmet in bronze, high on its pillar, over two crossed swords
  { const hx = -8.7, hz = -5.3, py = 15.9, yaw = 0.5, hb = { col: (u, v, p) => [0.95, 0.6, 0.24].map(c => c * (0.75 + 0.5 * noise(p[0] * 2, p[1] * 2, p[2] * 2))), mat: [0.34, 0.75, 0.07] }, cy = cos(yaw), sy = sin(yaw); S1.mbox(hx - 1.15, hx + 1.15, H3, py - 2.6, hz - 1.15, hz + 1.15, MB.map(c => c * 0.6)); S1.mbox(hx - 1.45, hx + 1.45, py - 2.6, py - 2.25, hz - 1.45, hz + 1.45, MB.map(c => c * 0.7));
    for (const e of [-1, 1]) { M.X = p => { const c = cos(e * 0.6), s = sin(e * 0.6); return [hx + p[0] * c - p[1] * s, 12.0 + p[0] * s + p[1] * c, hz + 1.2 + p[2] + e * 0.03]; }; M.box([0, 0.35, 0], [0.24, 2.5, 0.05], { col: [0.75, 0.78, 0.82], mat: [0.2, 1, 0] }); M.box([0, -0.95, 0], [0.8, 0.12, 0.1], bz); M.box([0, -1.3, 0], [0.13, 0.6, 0.1], { col: WD, mat: [0.6, 0, 0] }); M.ball([0, -1.66, 0], 0.13, bz, 6); }
    M.X = p => [hx + 1.3 * (p[0] * cy + p[2] * sy), py + 1.3 * p[1], hz + 1.3 * (-p[0] * sy + p[2] * cy)];
    M.lathe([[0.02, 2.0], [0.9, 1.82], [1.55, 1.25], [1.86, 0.4], [1.9, -0.45], [2.75, -0.62], [2.75, -0.74], [1.8, -0.6]], 30, [0, 0, 0], hb);
    M.grid(24, 10, (u, v) => { const a = PI / 2 + (u - 0.5) * 2.5; return [1.86 * cos(a), mix(-0.5, -2.2, v), 1.86 * sin(a) * (1 + 0.06 * v)]; }, { col: (u, v) => { const ex = abs(abs(u - 0.5) - 0.17), ey = abs(v - 0.28); return hypot(ex / 0.085, ey / 0.16) < 1 ? DK : (floor(u * 24) + floor(v * 10)) % 2 && v > 0.5 ? [0.95, 0.6, 0.24].map(c => c * 0.4) : [0.95, 0.6, 0.24]; }, mat: [0.34, 0.75, 0.07] });
    M.grid(30, 5, (u, v) => { const a = mix(-0.35, PI + 0.5, u), q = mix(1.93, 2.8 - 0.5 * pow(abs(2 * u - 1), 2), v); return [0, q * sin(a) + 0.1, q * cos(a)]; }, { col: (u, v) => CRIM.map(c => c * (1.1 + 0.7 * ((u * 60) % 1 < 0.5 ? 1 : 0.5)) * (0.7 + 0.6 * v)), mat: [0.6, 0, 0.45], anim: (u, v) => [1, 0.05 * v] });
    M.X = null; L.push(hx + 1, py, hz + 3, 0.6); M.extra.push({ p: [hx, py - 2.1, hz + 1.6], c: WARM, s: 3 }); }
  // four columns: each rises drum by drum with percent to goal, and its fire is lit at 90% or better
  const zc = 0.6, g0 = 2.0, per = 5.2, cr = 0.95, X4 = [-8.1, -2.7, 2.7, 8.1];
  X4.forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], lvl = g0 + per * cl(p, 0.06, 1.45), lc = ok ? [1, 0.6, 0.16] : [1, 0.14, 0.05];
    S1.mbox(x - 1.45, x + 1.45, 1.2, 1.55, zc - 1.45, zc + 1.45, MB.map(c => c * 0.75)); M.lathe([[1.3, 1.55], [1.3, 1.72], [1.08, 1.8], [1.18, 1.9], [1.0, g0]], 30, [x, 0, zc], { col: MB, mat: [0.5, 0, 0] });
    M.grid(48, 40, (u, v) => { const a = u * TAU, y = mix(g0, lvl, v), q = cr * (1 - 0.05 * pow(abs(sin(a * 10)), 0.6)) * (1 - 0.1 * (y - g0) / (per * 1.45)); return [x + q * cos(a), y, zc + q * sin(a)]; }, { col: (u, v, q) => { const d = ((q[1] - g0) / (per / 10)) % 1; return MB.map(c => c * (d < 0.06 ? 0.55 : 1) * (0.85 + 0.25 * noise(q[0] * 1.5, q[1] * 0.6, q[2] * 1.5))); }, mat: [0.45, 0, 0] });
    M.lathe([[0.86, 0], [0.9, 0.1], [0.86, 0.2]], 30, [x, lvl, zc], { col: lc, mat: [0.4, 0, 2.4] }); M.lathe([[0.86, 0.2], [1.0, 0.32], [1.28, 0.55], [1.28, 0.62]], 30, [x, lvl, zc], { col: MB, mat: [0.5, 0, 0] }); M.box([x, lvl + 0.74, zc], [2.75, 0.26, 2.75], { col: MB, mat: [0.5, 0, 0] });
    M.lathe([[0.25, 0.87], [0.2, 1.0], [0.62, 1.32], [0.7, 1.36], [0.55, 1.26], [0.05, 1.2]], 14, [x, lvl, zc], bz);
    if (ok) fire([x, lvl + 1.3, zc], 1.25, 1.5); else for (let k = 0; k < 5; k++) M.extra.push({ p: [x + (R() - 0.5) * 0.5, lvl + 1.34, zc + (R() - 0.5) * 0.5], c: [1, 0.2, 0.05], s: 1.5 });
    M.extra.push({ p: [x, lvl + 0.1, zc + 0.95], c: lc, s: 3.2 });
    // the standard beside it: a white ring at 90% and a gold ring at 100%
    const px = x + 1.75, pz = zc + 1.1, pt = g0 + per * 1.45 + 0.5; M.tube([[px, 1.2, pz], [px, pt, pz]], 0.06, 1, 6, bz); M.lathe([[0.3, 0], [0.3, 0.12], [0.1, 0.24]], 8, [px, 1.2, pz], bz);
    M.lathe([[0.09, -0.05], [0.2, 0], [0.09, 0.05]], 12, [px, g0 + per * 0.9, pz], { col: [0.9, 0.93, 1], mat: [0.25, 1, 0.7] }); M.lathe([[0.09, -0.07], [0.23, 0], [0.09, 0.07]], 12, [px, g0 + per, pz], { col: [1, 0.66, 0.22], mat: [0.25, 1, 0.45] });
    for (const y of [g0 + per * 0.9, g0 + per]) M.tube([[px, y, pz], [x + 0.6, y, zc + 0.75]], 0.018, 1, 4, { col: IR, mat: [0.5, 0.8, 0] });
    M.tube([[px - 0.45, pt - 0.1, pz], [px + 0.45, pt - 0.1, pz]], 0.04, 1, 5, bz); M.grid(6, 6, (u, v) => [px + (u - 0.5) * 0.8, pt - 0.12 - v * 1.0, pz + 0.02], { col: (u, v) => CRIM.map(c => c * (v > 0.86 ? 2.2 : 1.3)), mat: [0.65, 0, 0.3], anim: (u, v) => [1, 0.12 * v] }); M.ball([px, pt + 0.1, pz], 0.12, { col: BRS, mat: [0.25, 1, 0] }, 6);
    T.push(x, i % 2 ? 13.9 : 12.5, zc);
  });
  // weapon racks and shields on the sand, then the landing: torches, a dock and a rowboat
  for (const [x, z] of [[-12.2, 3.2], [12.2, 3.2]]) { for (const e of [-0.7, 0.7]) M.tube([[x + e, 1.2, z], [x + e, 3.0, z]], 0.07, 1, 6, { col: WD, mat: [0.7, 0, 0] }); M.tube([[x - 0.9, 2.8, z], [x + 0.9, 2.8, z]], 0.06, 1, 6, { col: WD, mat: [0.7, 0, 0] }); for (const e of [-0.45, 0, 0.45]) { M.tube([[x + e, 1.25, z + 0.35], [x + e, 4.3, z - 0.05]], 0.03, 1, 5, { col: WD.map(c => c * 2), mat: [0.6, 0, 0] }); M.lathe([[0.09, 0], [0.11, 0.1], [0.0, 0.55]], 6, [x + e, 4.25, z - 0.05], { col: [0.75, 0.78, 0.82], mat: [0.2, 1, 0] }); }
    M.grid(16, 6, (u, v) => { const a = u * TAU, q = 0.78 * sqrt(v); return [x + Math.sign(x) * -1.6 + q * cos(a), 2.05 + q * sin(a), z + 0.25 - 0.22 * v + 0.0]; }, { col: (u, v) => v < 0.07 ? BRS : v > 0.86 ? BRS : CRIM.map(c => c * 1.5), mat: (u, v) => v < 0.07 || v > 0.86 ? [0.25, 1, 0] : [0.55, 0, 0] }); }
  S1.mbox(-3, 3, -0.5, 0.98, 5.6, 6.3); for (let i = 0; i < 12; i++) { const x = -5.5 + i, k = 0.8 + 0.6 * R(); M.box([x, 0.72, 8.4], [0.94, 0.12, 4.6], { col: WD.map(c => c * k * 1.5), mat: [0.72, 0, 0] }); }
  for (const x of [-5.9, -2, 2, 5.9]) for (const z of [6.5, 10.6]) M.tube([[x, -0.6, z], [x, z > 10 && abs(x) > 5 ? 2.9 : 1.15, z]], 0.16, 1, 8, { col: WD, mat: [0.7, 0, 0] });
  for (const x of [-5.9, 5.9]) { M.lathe([[0.1, 0], [0.26, 0.1], [0.3, 0.3], [0.2, 0.3]], 8, [x, 2.9, 10.6], { col: IR, mat: [0.5, 0.7, 0] }); fire([x, 3.1, 10.6], 0.7, 0.9); }
  boat(M, 7.2, 8.6, WD); M.tube([[6.6, 0.62, 10.2], [6.2, 0.5, 10.4], [5.9, 1.0, 10.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  return M;
}

// ── Sycamore, Branch Manager: a giant sycamore in fall color. Four treehouses climb their ladders with the four numbers ──
function sycamore(r) {
  const M = new Mesh(), R = rng(59), ST = [0.21, 0.22, 0.2], MAS = [0.85, -1, 0], BRS = [1, 0.72, 0.30], IR = [0.03, 0.03, 0.035], DK = [0.014, 0.013, 0.01], WD = hex('#3a2212'), PLK = hex('#6b4422'), WARM = [1, 0.5, 0.14];
  const L = M.L = [], T = M.T = [], S1 = mason(M, ST, MAS), FALL = [[0.85, 0.42, 0.04], [0.8, 0.2, 0.03], [0.62, 0.07, 0.03], [0.9, 0.62, 0.08], [0.35, 0.36, 0.05]];
  const bark = { col: (u, v, p) => { const k = noise(p[0] * 0.9, p[1] * 0.45, p[2] * 0.9), j = noise(p[0] * 2.3 + 9, p[1] * 1.1, p[2] * 2.3); return (k > 0.55 ? [0.5, 0.48, 0.4] : j > 0.55 ? [0.2, 0.2, 0.12] : [0.1, 0.075, 0.05]).map(c => c * (0.8 + 0.4 * j)); }, mat: [0.8, 0, 0] };
  // the island: stone below, grass and fallen leaves on top
  S1.mbox(-13.6, 13.6, -0.8, 1.1, -7.6, 5.6); M.grid(40, 20, (u, v) => { const x = mix(-13.5, 13.5, u), z = mix(-7.5, 5.5, v); return [x, 1.12 + 0.22 * sin(PI * u) * sin(PI * v) * (0.6 + 0.8 * noise(x * 0.3, 1, z * 0.3)), z]; }, { col: (u, v, p) => { const k = noise(p[0] * 1.7, 5, p[2] * 1.7); return k > 0.62 ? FALL[floor(hash3(floor(p[0] * 3), 2, floor(p[2] * 3)) * 4)].map(c => c * 0.2) : [0.02, 0.05, 0.018].map(c => c * (0.6 + 0.9 * k)); }, mat: [0.9, 0, 0] });
  // the tree: a mottled trunk, two great limbs, and a canopy of gold and red
  const tx = 0, tz = -3.7; M.tube([[tx, 0.9, tz], [tx + 0.25, 5, tz], [tx - 0.15, 9.5, tz + 0.1], [tx + 0.2, 14.5, tz - 0.2], [tx, 18.4, tz]], t => mix(2.3, 0.5, pow(t, 0.8)) + 0.9 * pow(1 - t, 8), 26, 18, bark);
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + 0.3; M.tube([[tx + 1.5 * cos(a), 1.9, tz + 1.5 * sin(a)], [tx + 2.6 * cos(a), 1.25, tz + 2.6 * sin(a)], [tx + 3.9 * cos(a), 0.95, tz + 3.9 * sin(a)]], t => mix(0.7, 0.16, t), 8, 8, bark); }
  const limb = s => spline([[tx, 9.2, tz + 0.5], [s * 2.7, 11.75, -0.5], [s * 8.1, 11.95, -0.05], [s * 12.2, 12.9, 0.3]]), lr = t => mix(0.95, 0.28, t);
  for (const s of [-1, 1]) { M.tube(limb(s), lr, 30, 12, bark); M.tube([[tx, 11, tz], [s * 3.5, 14.8, tz - 1.2], [s * 7.5, 16.6, tz - 0.8]], t => mix(0.8, 0.2, t), 14, 10, bark); M.tube([[tx, 12.5, tz], [s * 1.6, 15.8, tz + 1.4], [s * 2.8, 18.2, tz + 2.2]], t => mix(0.6, 0.15, t), 12, 8, bark); }
  for (let k = 0; k < 120; k++) { const x = (R() * 2 - 1) * 13.2, e = 1 - pow(x / 14.2, 2), z = mix(-7.6, 3.0, R()), y = 14.1 + R() * 6.6 * e * (1 - 0.5 * pow(abs(z + 2.3) / 5.3, 2)), q = 1.15 + 1.15 * R(), c = FALL[floor(R() * 4.3)], sd = R() * 50;
    M.grid(11, 8, (u, v) => { const a = u * TAU, b = v * PI, d = [sin(b) * cos(a), -cos(b), sin(b) * sin(a)], w = q * (0.6 + 0.85 * noise(d[0] * 2.6 + sd, d[1] * 2.6, d[2] * 2.6)); return [x + d[0] * w * 1.25, y + d[1] * w * 0.8, z + d[2] * w]; }, { col: (u, v, p) => c.map(g => g * 0.5 * (0.3 + 0.6 * v + 0.75 * noise(p[0] * 3.1, p[1] * 3.1, p[2] * 3.1))), mat: [0.8, 0, 0.03] }); }
  for (let k = 0; k < 90; k++) M.extra.push({ p: [(R() * 2 - 1) * 13, 2 + R() * 11, mix(-6, 4.5, R())], c: FALL[floor(R() * 4)], s: 1.5 + R() * 0.5, a: [5, R()] });
  // the big treehouse in the fork, lit
  { const y = 9.9, z = tz + 2.1; M.box([tx, y, z - 0.6], [5.6, 0.2, 4.4], { col: PLK, mat: [0.75, 0, 0] }); M.box([tx, y + 1.25, z - 0.9], [4.2, 2.3, 2.9], { col: PLK.map(c => c * 0.8), mat: [0.75, 0, 0] });
    for (const s of [-1, 1]) M.grid(1, 1, (u, v) => [tx + mix(-2.5, 2.5, u), y + 2.4 + v * 1.25, z - 0.9 + s * mix(1.85, 0, v)], { flat: 1, col: (u, v) => [0.09, 0.035, 0.03], mat: [0.6, 0, 0] });
    for (const x of [-1.2, 1.2]) { M.grid(1, 1, (u, v) => [tx + x + (u - 0.5) * 0.95, y + 0.85 + v * 1.0, z + 0.57], { flat: 1, col: [1, 0.66, 0.26], mat: [0.5, 0, 2.2] }); M.box([tx + x, y + 1.35, z + 0.59], [0.06, 1.0, 0.04], { col: DK, mat: [0.6, 0, 0] }); M.box([tx + x, y + 1.35, z + 0.59], [0.95, 0.06, 0.04], { col: DK, mat: [0.6, 0, 0] }); M.extra.push({ p: [tx + x, y + 1.35, z + 0.8], c: WARM, s: 3.6 }); }
    M.box([tx, y + 0.95, z + 0.57], [0.7, 1.5, 0.05], { col: [0.16, 0.05, 0.03], mat: [0.6, 0, 0] }); for (const x of [-2.7, -1.35, 0, 1.35, 2.7]) M.tube([[tx + x, y, z + 1.5], [tx + x, y + 0.85, z + 1.5]], 0.045, 1, 5, { col: WD, mat: [0.7, 0, 0] }); M.tube([[tx - 2.7, y + 0.85, z + 1.5], [tx + 2.7, y + 0.85, z + 1.5]], 0.05, 1, 5, { col: WD, mat: [0.7, 0, 0] });
    L.push(tx, y + 1.2, z + 2.2, 1.0); }
  // four ladders, a rung for every ten percent; each treehouse sits at its percent to goal, and its lamp is lit at 90% or better
  const zc = 1.0, lz = zc - 1.0, g0 = 2.2, per = 5.0, X4 = [-8.1, -2.7, 2.7, 8.1], topY = x => limb(Math.sign(x))(abs(x) < 5 ? 1 / 3 : 2 / 3)[1];
  X4.forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], lvl = g0 + per * cl(p, 0.04, 1.45), lc = ok ? [1, 0.6, 0.16] : [1, 0.14, 0.05], ty = topY(x);
    for (const e of [-0.42, 0.42]) M.tube([[x + e, 1.1, lz], [x + e, ty, lz]], 0.07, 1, 6, { col: PLK.map(c => c * 1.2), mat: [0.75, 0, 0] });
    for (let k = 0; g0 + k * per / 10 < ty - 0.3; k++) { const y = g0 + k * per / 10, mk = k === 9 ? [0.9, 0.93, 1] : k === 10 ? [1, 0.66, 0.22] : 0; M.tube([[x - (mk ? 0.7 : 0.42), y, lz + 0.02], [x + (mk ? 0.7 : 0.42), y, lz + 0.02]], mk ? 0.075 : 0.04, 1, 5, mk ? { col: mk, mat: [0.25, 1, k === 9 ? 1.1 : 0.8] } : { col: PLK.map(c => c * 1.5), mat: [0.75, 0, 0] }); }
    for (const e of [-1, 1]) { M.box([x + e * 0.98, lvl + 0.02, zc - 0.05], [0.1, 0.1, 2.3], { col: WD, mat: [0.7, 0, 0] }); M.tube([[x + e * 0.98, lvl, zc + 1.0], [x + e * 0.42, lvl - 1.3, lz]], 0.045, 1, 5, { col: WD, mat: [0.7, 0, 0] }); }
    M.box([x, lvl + 0.12, zc], [2.5, 0.13, 2.1], { col: (u, v) => PLK.map(c => c * (1 + 0.4 * sin(u * 30))), mat: [0.75, 0, 0] });
    M.box([x, lvl + 0.88, zc - 0.15], [1.8, 1.4, 1.45], { col: PLK.map(c => c * 0.85), mat: [0.75, 0, 0] });
    for (const s of [-1, 1]) M.grid(1, 1, (u, v) => [x + mix(-1.15, 1.15, u), lvl + 1.58 + v * 0.8, zc - 0.15 + s * mix(1.0, 0, v)], { flat: 1, col: [0.1, 0.035, 0.03], mat: [0.6, 0, 0] });
    for (const e of [-1, 1]) M.grid(1, 1, (u, v) => [x + e * 0.9, lvl + 1.58 + v * 0.8 * (1 - abs(2 * u - 1)), zc - 0.15 + (u - 0.5) * 1.45], { flat: 1, col: PLK.map(c => c * 0.85), mat: [0.75, 0, 0] });
    M.grid(1, 1, (u, v) => [x + (u - 0.5) * 0.8, lvl + 0.62 + v * 0.7, zc + 0.585], { flat: 1, col: ok ? [1, 0.66, 0.26] : [0.04, 0.04, 0.06], mat: ok ? [0.5, 0, 2.4] : [0.25, 0.4, 0] }); M.box([x, lvl + 0.97, zc + 0.6], [0.05, 0.7, 0.03], { col: DK, mat: [0.6, 0, 0] }); M.box([x, lvl + 0.97, zc + 0.6], [0.8, 0.05, 0.03], { col: DK, mat: [0.6, 0, 0] });
    for (const e of [-1.18, 1.18]) M.tube([[x + e, lvl + 0.18, zc + 0.98], [x + e, lvl + 0.8, zc + 0.98]], 0.035, 1, 5, { col: WD, mat: [0.7, 0, 0] }); M.tube([[x - 1.18, lvl + 0.8, zc + 0.98], [x + 1.18, lvl + 0.8, zc + 0.98]], 0.04, 1, 5, { col: WD, mat: [0.7, 0, 0] });
    M.tube([[x + 1.0, lvl + 0.1, zc + 0.9], [x + 1.0, lvl - 0.4, zc + 0.9]], 0.015, 1, 4, { col: IR, mat: [0.6, 0.5, 0] }); M.lathe([[0.02, 0.18], [0.16, 0.1], [0.19, -0.14], [0.1, -0.2], [0.02, -0.2]], 8, [x + 1.0, lvl - 0.58, zc + 0.9], { col: lc, mat: [0.4, 0, ok ? 5 : 3] }); M.extra.push({ p: [x + 1.0, lvl - 0.58, zc + 0.95], c: lc, s: ok ? 5.5 : 3.6 }); L.push(x + 0.9, lvl - 0.5, zc + 1.6, ok ? 1.3 : 0.45);
    if (ok) { M.extra.push({ p: [x, lvl + 0.97, zc + 0.8], c: WARM, s: 3.4 }); for (let k = 0; k < 12; k++) M.extra.push({ p: [x + (R() - 0.5) * 2.4, lvl + 1 + R() * 1.6, zc + (R() - 0.5) * 2], c: [1, 0.85, 0.4], s: 1.4, a: [5, R()] }); }
    T.push(x, i % 2 ? 14.4 : 13.0, zc);
  });
  // string lights under the limbs, a tire swing, a rope ladder, then the dock and a rowboat
  for (let i = 0; i < 3; i++) { const a = [X4[i], topY(X4[i]) - 0.75, 0.75], b = [X4[i + 1], topY(X4[i + 1]) - 0.75, 0.75], f = t => { const q = v3(a, b, t); q[1] -= 1.15 * sin(PI * t); return q; }; M.tube(f, 0.018, 16, 4, { col: IR, mat: [0.6, 0.4, 0] }); for (let k = 1; k < 9; k++) { const q = f(k / 9), c = k % 2 ? [1, 0.75, 0.35] : [1, 0.5, 0.2]; M.ball([q[0], q[1] - 0.12, q[2]], 0.09, { col: c, mat: [0.4, 0, 5] }, 5); M.extra.push({ p: [q[0], q[1] - 0.12, q[2]], c, s: 2.1 }); } }
  { const sx = 11.4, sy = limb(1)(0.93)[1], sz = 0.25; for (const e of [-0.3, 0.3]) M.tube([[sx + e * 0.3, sy, sz], [sx + e, 3.75, sz + 0.3]], 0.022, 1, 4, { col: [0.3, 0.24, 0.14], mat: [0.9, 0, 0] }); M.tube(t => { const a = t * TAU; return [sx + 0.62 * cos(a), 3.1 + 0.62 * sin(a), sz + 0.3]; }, 0.2, 24, 8, { col: [0.018, 0.018, 0.02], mat: [0.55, 0.1, 0] }); }
  { const rx = -11.6, ry = limb(-1)(0.95)[1]; for (const e of [-0.3, 0.3]) M.tube([[rx + e, ry, 0.3], [rx + e, 1.5, 0.5]], 0.025, 1, 4, { col: [0.3, 0.24, 0.14], mat: [0.9, 0, 0] }); for (let y = 2; y < ry - 0.4; y += 0.55) M.tube([[rx - 0.34, y, 0.48], [rx + 0.34, y, 0.48]], 0.03, 1, 4, { col: PLK, mat: [0.75, 0, 0] }); }
  S1.mbox(-3, 3, -0.5, 0.98, 5.6, 6.3); for (let i = 0; i < 12; i++) { const x = -5.5 + i, k = 0.8 + 0.6 * R(); M.box([x, 0.72, 8.4], [0.94, 0.12, 4.6], { col: WD.map(c => c * k * 1.5), mat: [0.72, 0, 0] }); }
  for (const x of [-5.9, -2, 2, 5.9]) for (const z of [6.5, 10.6]) M.tube([[x, -0.6, z], [x, z > 10 && abs(x) > 5 ? 3.1 : 1.15, z]], 0.16, 1, 8, { col: WD, mat: [0.7, 0, 0] });
  for (const x of [-5.9, 5.9]) { const z = 10.6; M.tube([[x, 3.1, z], [x - Math.sign(x) * 0.5, 3.3, z], [x - Math.sign(x) * 0.7, 3.05, z]], 0.04, 5, 5, { col: IR, mat: [0.5, 0.7, 0] }); M.ball([x - Math.sign(x) * 0.7, 2.8, z], 0.22, { col: [1, 0.7, 0.32], mat: [0.3, 0, 6] }, 8); M.extra.push({ p: [x - Math.sign(x) * 0.7, 2.8, z], c: WARM, s: 5.5 }); L.push(x - Math.sign(x) * 0.9, 2.8, z - 0.3, 0.9); }
  boat(M, 7.2, 8.6, WD); M.tube([[6.6, 0.62, 10.2], [6.2, 0.5, 10.4], [5.9, 1.0, 10.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  return M;
}

// a great white along a spine curve; inv maps a finished point back to the curve's own space when the mesh is being moved
function shark(M, sp, inv) {
  const DK = [0.012, 0.014, 0.018], GY = [0.1, 0.135, 0.18], WH = [0.66, 0.68, 0.66], I = inv || (p => p);
  const RT = [0, 0.05, 0.2, 0.4, 0.58, 0.72, 0.84, 0.93, 0.98, 1], RR = [0.1, 0.2, 0.52, 1.02, 1.3, 1.26, 1.0, 0.62, 0.3, 0.05], rad = t => { let k = 0; while (k < RT.length - 2 && t > RT[k + 1]) k++; return mix(RR[k], RR[k + 1], ss(RT[k], RT[k + 1], t) * 0.5 + 0.5 * cl((t - RT[k]) / (RT[k + 1] - RT[k]), 0, 1)); };
  const fr = t => { const q = sp(t), d = norm(sub(sp(min(t + 0.01, 1)), sp(max(t - 0.01, 0)))); return [q, d, [-d[1], d[0], 0]]; }, S = (t, h, side, al) => { const [q, d, n] = fr(t); return [q[0] + n[0] * h + d[0] * (al || 0), q[1] + n[1] * h + d[1] * (al || 0), q[2] + (side || 0)]; };
  const skin = (u, v, P) => { const p = I(P), [q, d, n] = fr(v), rr = rad(v) + 0.01, h = ((p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1]) / rr, mouth = v > 0.83 && v < 0.965 && h < -0.42 - 1.6 * pow(max(v - 0.9, 0) / 0.065, 2) && h > -0.995; return mouth ? [0.16, 0.012, 0.015] : v3(WH, GY, ss(-0.34, -0.2, h + 0.1 * sin(v * 21))).map(c => c * (0.88 + 0.24 * noise(p[0] * 1.5, p[1] * 1.5, p[2] * 1.5))); };
  M.grid(26, 90, (u, v) => { const [q, d, n] = fr(v), a = u * TAU, rr = rad(v); return [q[0] + n[0] * rr * 1.08 * sin(a), q[1] + n[1] * rr * 1.08 * sin(a), q[2] + rr * 0.92 * cos(a)]; }, { col: skin, mat: [0.3, 0.1, 0.05] });
  const fin = (root0, root1, tip, bow, col) => M.grid(8, 8, (u, v) => { const a = v3(root0, root1, u), q = v3(a, tip, v), k = v * (1 - v) * bow; return [q[0] - k * (root0[0] - root1[0]), q[1] - k * (root0[1] - root1[1]), q[2]]; }, { col: col || ((u, v) => GY.map(c => c * (1.15 - 0.3 * v))), mat: [0.32, 0.1, 0.05] });
  fin(S(0.64, 1.25), S(0.47, 1.12), S(0.43, 3.75), -0.5); fin(S(0.24, 0.6), S(0.18, 0.48), S(0.16, 1.1), -0.3);
  fin(S(0.15, 0.1), S(0.0, 0.05), S(0.0, 3.3, 0, -1.5), -0.5); fin(S(0.15, -0.1), S(0.0, -0.05), S(0.0, -2.2, 0, -1.0), -0.5);
  for (const e of [-1, 1]) { fin(S(0.73, -0.55, e * 0.95), S(0.61, -0.6, e * 1.0), S(0.5, -2.3, e * 3.1), -0.4, (u, v) => v3(GY, WH, 0.25).map(c => c * (1.1 - 0.3 * v))); fin(S(0.36, -0.6, e * 0.5), S(0.3, -0.5, e * 0.45), S(0.27, -1.25, e * 1.0), -0.3);
    M.ball(S(0.9, 0.2, e * rad(0.9) * 0.86), 0.1, { col: DK, mat: [0.15, 0.6, 0] }, 7);
    for (let k = 0; k < 5; k++) { const t = 0.79 - k * 0.022, rr = rad(t) * 0.94; M.tube([0.55, 0.25, -0.1].map(a => S(t - 0.012 * a, rr * 1.08 * sin(a), e * rr * cos(a) * 1.01)), 0.022, 6, 4, { col: DK, mat: [0.5, 0, 0] }); }
    for (let k = 0; k < 9; k++) { const t = 0.84 + k * 0.0135, rr = rad(t), h = -0.44 - 1.6 * pow(max(t - 0.9, 0) / 0.065, 2), a = Math.asin(cl(h, -0.98, 0)), q = S(t, rr * 1.08 * sin(a), e * rr * 0.93 * cos(a)), [, , n] = fr(t); M.tube([q, [q[0] - n[0] * 0.2, q[1] - n[1] * 0.2, q[2] - e * 0.02]], w => mix(0.055, 0.004, w), 2, 4, { col: [0.95, 0.95, 0.9], mat: [0.3, 0, 0.35] }); } }
}
// ── Newport, Head Shark: an aquarium on the water. Four great tanks carry the four numbers ──
function aquarium(r) {
  const M = new Mesh(), R = rng(67), ST = [0.22, 0.24, 0.26], MAS = [0.85, -1, 0], BRS = [1, 0.72, 0.30], IR = [0.03, 0.03, 0.035], DK = [0.012, 0.014, 0.018], WD = hex('#3a2212'), WARM = [1, 0.5, 0.14], AQ = [0.12, 0.78, 1], TILE = [0.02, 0.09, 0.13], PINK = [1, 0.32, 0.68];
  const L = M.L = [], T = M.T = [], S1 = mason(M, ST, MAS), brs = { col: BRS, mat: [0.25, 1, 0] };
  // the quay and the great shark tank behind it: lit water between two tiled towers, under a brass lid
  S1.mbox(-13.6, 13.6, -0.8, 1.2, -7.6, 5.6); S1.mbox(-13.2, 13.2, 1.2, 1.9, -7.25, -2.35);
  const WX = 8.0, TY = 14.8, tile = { col: (u, v, p) => TILE.map(c => c * (0.7 + 0.7 * hash3(floor(p[1] * 2.2), floor((p[0] + p[2]) * 2.2), 3)) * ((p[1] * 2.2) % 1 < 0.1 ? 0.45 : 1)), mat: [0.28, 0.25, 0] };
  for (const s of [-1, 1]) { const x0 = s * WX, x1 = s * 13; for (const z of [-2.4, -7.2]) M.grid(10, 22, (u, v) => [mix(x0, x1, u), mix(1.9, TY, v), z], tile); for (const x of [x0, x1]) M.grid(10, 22, (u, v) => [x, mix(1.9, TY, v), mix(-7.2, -2.4, u)], tile);
    M.tube([[x0, 1.9, -2.36], [x0, TY, -2.36]], 0.16, 1, 8, brs); M.grid(16, 4, (u, v) => { const a = u * TAU, q = 0.95 * sqrt(v); return [s * 10.5 + q * cos(a), 9.4 + q * sin(a), -2.36]; }, { col: (u, v) => AQ.map(c => c * (0.5 + 0.5 * v)), mat: [0.4, 0, 1.3] }); M.tube(t => { const a = t * TAU; return [s * 10.5 + 1.0 * cos(a), 9.4 + 1.0 * sin(a), -2.32]; }, 0.12, 24, 6, brs); M.extra.push({ p: [s * 10.5, 9.4, -2.1], c: AQ, s: 3.4 }); }
  M.grid(48, 24, (u, v) => [mix(-WX, WX, u), mix(1.9, TY, v), -6.9], { col: (u, v, p) => { const k = noise(p[0] * 0.55, p[1] * 0.35 + 7, 2) * 0.6 + 0.5 * noise(p[0] * 1.6 + 3, p[1] * 0.5, 9); return [0.02 + 0.1 * v * k, 0.25 + 0.5 * v * k + 0.12 * v, 0.5 + 0.5 * v].map(c => c * (0.55 + 0.75 * k)); }, mat: (u, v) => [0.5, 0, 0.75 + 0.5 * v] });
  M.grid(24, 6, (u, v) => { const x = mix(-WX, WX, u), z = mix(-6.9, -2.5, v); return [x, 1.93 + 0.35 * noise(x * 0.6, 2, z * 0.6), z]; }, { col: (u, v, p) => [0.2, 0.26, 0.24].map(c => c * (0.6 + 0.7 * noise(p[0] * 2, 1, p[2] * 2))), mat: [0.9, 0, 0.08] });
  M.box([0, TY + 0.3, -4.8], [26.6, 0.6, 5.2], { col: (u, v) => BRS.map(c => c * 0.55), mat: [0.3, 1, 0] }); for (const y of [1.98, TY - 0.08]) M.tube([[-WX, y, -2.36], [WX, y, -2.36]], 0.13, 1, 8, brs); for (const x of [-4.3, 0, 4.3]) M.tube([[x, 1.9, -2.36], [x, TY, -2.36]], 0.07, 1, 6, brs);
  for (let k = 0; k < 16; k++) { const x = (R() * 2 - 1) * (WX - 0.5), z = mix(-6.5, -4.6, R()), h = 1.6 + R() * 4.6; M.tube([[x, 2, z], [x + 0.3, 2 + h * 0.5, z], [x - 0.2, 2 + h, z]], t => mix(0.16, 0.05, t), 8, 5, { col: [0.01, 0.07, 0.05], mat: [0.6, 0, 0.05], anim: (u, v) => [1, 0.16 * v] }); }
  for (const [x, z, q] of [[-6.2, -5.4, 1.2], [5.6, -5.8, 1.5], [1.0, -6.1, 0.9], [-2.4, -4.4, 0.7]]) M.grid(10, 6, (u, v) => { const a = u * TAU, b = v * PI / 2, w = q * (0.75 + 0.5 * noise(cos(a) * 2 + x, b * 2, sin(a) * 2)); return [x + w * 1.3 * sin(b) * cos(a), 1.95 + w * 0.9 * cos(b), z + w * sin(b) * sin(a)]; }, { col: [0.06, 0.08, 0.09], mat: [0.8, 0, 0.03] });
  for (const [x0, y, z, s, d] of [[-5.5, 12.6, -5.0, 0.46, 1], [3.5, 10.3, -3.9, 0.42, -1], [8.0, 13.5, -5.8, 0.36, 1], [-1.5, 8.7, -5.6, 0.38, -1], [-9.5, 11.4, -4.2, 0.32, -1], [6.0, 5.2, -4.0, 0.3, 1], [0.5, 6.9, -6.0, 0.26, 1]]) {
    M.da = [d > 0 ? 9 : 10, x0]; M.X = p => [x0 + d * s * p[0], y + s * p[1], z + s * p[2]]; shark(M, spline([[-5.3, 0, 0], [-2.6, 0.12, 0], [0, 0, 0], [2.6, -0.1, 0], [5.3, 0.05, 0]]), p => [(p[0] - x0) / (d * s), (p[1] - y) / s, (p[2] - z) / s]); M.X = null; M.da = null; }
  for (let k = 0; k < 70; k++) M.extra.push({ p: [(R() * 2 - 1) * (WX - 0.6), 2.2 + R() * 8, mix(-6.4, -3, R())], c: [0.7, 0.95, 1], s: 1.2 + R() * 0.4, a: [7, R()] });
  L.push(-4.5, 10, -1.2, 0.45, 4.5, 10, -1.2, 0.45);
  // the head shark, breaching over the lid: a great white, nose up, jaws open
  { const sx = -8.0, sz = -4.8, y0 = 15.9, sp = spline([[sx - 5.4, y0 + 0.5, sz], [sx - 3.1, y0 + 1.7, sz], [sx - 0.5, y0 + 3.3, sz], [sx + 2.3, y0 + 5.0, sz], [sx + 4.9, y0 + 6.3, sz]]);
    M.tube([[sx - 2.6, y0 - 0.6, sz], [sx - 2.2, y0 + 1.6, sz]], 0.15, 1, 8, brs); shark(M, sp);
    L.push(sx + 2.5, y0 + 3.4, sz + 4, 0.6); for (let k = 0; k < 60; k++) M.extra.push({ p: [sx - 4 + (R() - 0.5) * 3.4, y0 - 0.3 + R() * 2.4, sz + (R() - 0.5) * 2.4], c: [0.7, 0.9, 1], s: 1.4, a: [7, R()] }); }
  // four tanks: the water rises with percent to goal, and it glows blue at 90% or better
  const zc = 1.4, g0 = 1.95, per = 3.3, jr = 1.5, gt = g0 + per * 1.45 + 0.12;
  [-8.1, -2.7, 2.7, 8.1].forEach((x, i) => {
    const p = r.kp[i], ok = r.ok[i], lvl = g0 + per * cl(p, 0.02, 1.45), liq = ok ? AQ : [1, 0.17, 0.05];
    M.lathe([[jr + 0.45, 1.2], [jr + 0.45, 1.45], [jr + 0.12, 1.7], [jr + 0.12, g0]], 36, [x, 0, zc], { col: (u, v) => BRS.map(c => c * (0.75 + 0.25 * sin(u * 72))), mat: [0.28, 1, 0] });
    M.lathe([[jr, g0], [jr, lvl], [0.02, lvl]], 36, [x, 0, zc], { col: (u, v, q) => liq.map((c, k) => c * (0.35 + 0.6 * ss(g0, lvl, q[1])) + (ok && k === 1 ? 0.12 * ss(g0, lvl, q[1]) : 0)), mat: [0.3, 0, ok ? 0.5 : 0.5] });
    if (lvl < gt - 0.05) M.lathe([[jr, lvl], [jr, gt]], 36, [x, 0, zc], { col: [0.02, 0.04, 0.055], mat: [0.05, 0.9, 0] });
    M.lathe([[jr + 0.12, gt], [jr + 0.12, gt + 0.3], [jr * 0.8, gt + 0.75], [jr * 0.3, gt + 1.05], [0.16, gt + 1.12], [0.16, gt + 1.4], [0.02, gt + 1.5]], 36, [x, 0, zc], brs);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.26; M.tube([[x + (jr + 0.04) * cos(a), g0, zc + (jr + 0.04) * sin(a)], [x + (jr + 0.04) * cos(a), gt, zc + (jr + 0.04) * sin(a)]], 0.05, 1, 5, brs); }
    // jellyfish against the glass, as many as the water will cover
    for (let row = 0; row < 4; row++) { const y = g0 + 0.85 + row * 1.3; for (let k = 0; k < 5; k++) { const a = (k + 0.5 * row) / 5 * TAU + 0.5 * i + 0.4; if (y + 0.6 > lvl - 0.1) continue; const q = jr - 0.16, c = [x + q * cos(a), y + 0.3 * hash3(k, row, i), zc + q * sin(a)], s = 0.3 + 0.08 * hash3(k, row + 5, i), jc = ok ? PINK : [1, 0.55, 0.3];
      M.grid(10, 5, (u, v) => { const b = u * TAU, e = v * PI / 2; return [c[0] + s * sin(e) * cos(b), c[1] + s * 0.8 * cos(e), c[2] + s * sin(e) * sin(b)]; }, { col: (u, v) => jc.map(g => g * (0.6 + 0.4 * v)), mat: [0.4, 0, 0.9], anim: [5, 0.02] });
      for (let t = 0; t < 4; t++) { const b = a + (t - 1.5) * 0.12; M.tube([[x + (q + 0.1) * cos(b), c[1], zc + (q + 0.1) * sin(b)], [x + (q + 0.14) * cos(b + 0.03), c[1] - 0.45, zc + (q + 0.14) * sin(b + 0.03)], [x + (q + 0.1) * cos(b - 0.02), c[1] - 0.95, zc + (q + 0.1) * sin(b - 0.02)]], 0.03, 6, 4, { col: jc, mat: [0.4, 0, 0.7] }); } } }
    M.lathe([[jr + 0.03, -0.05], [jr + 0.1, 0], [jr + 0.03, 0.05]], 36, [x, g0 + per * 0.9, zc], { col: [0.9, 0.93, 1], mat: [0.25, 1, 0.6] }); M.lathe([[jr + 0.03, -0.07], [jr + 0.11, 0], [jr + 0.03, 0.07]], 36, [x, g0 + per, zc], { col: [1, 0.66, 0.22], mat: [0.25, 1, 0.35] });
    M.extra.push({ p: [x, mix(g0, lvl, 0.7), zc + jr + 0.1], c: liq, s: 4.2 }); L.push(x, mix(g0, lvl, 0.55), zc + jr + 1.1, ok ? 0.5 : 0.35);
    if (ok) for (let k = 0; k < 30; k++) M.extra.push({ p: [x + (R() - 0.5) * 2.4, gt + 1.3 + R() * 0.6, zc + (R() - 0.5) * 2.4], c: [0.6, 0.95, 1], s: 1.45, a: [7, R()] });
    T.push(x, i % 2 ? 11.1 : 9.1, zc);
  });
  // coral in stone tubs, a dock with lanterns, and a rowboat
  for (const [x, z] of [[-12.2, 3.6], [12.2, 3.6], [-11.4, 1.6]]) { M.lathe([[0.75, 0], [0.85, 0.55], [0.7, 0.6], [0.02, 0.5]], 10, [x, 1.2, z], { col: ST.map(c => c * 1.3), mat: [0.85, 0, 0] }); for (let k = 0; k < 6; k++) { const a = R() * TAU, h = 0.8 + R() * 1.1, c = k % 2 ? [1, 0.3, 0.4] : [1, 0.55, 0.2]; M.tube([[x + 0.25 * cos(a), 1.7, z + 0.25 * sin(a)], [x + 0.5 * cos(a), 1.7 + h * 0.6, z + 0.5 * sin(a)], [x + 0.45 * cos(a + 0.6), 1.7 + h, z + 0.45 * sin(a + 0.6)]], t => mix(0.11, 0.05, t), 6, 5, { col: c.map(g => g * 0.6), mat: [0.6, 0, 0.35] }); } }
  S1.mbox(-3, 3, -0.5, 0.98, 5.6, 6.3); for (let i = 0; i < 12; i++) { const x = -5.5 + i, k = 0.8 + 0.6 * R(); M.box([x, 0.72, 8.4], [0.94, 0.12, 4.6], { col: WD.map(c => c * k * 1.5), mat: [0.72, 0, 0] }); }
  for (const x of [-5.9, -2, 2, 5.9]) for (const z of [6.5, 10.6]) M.tube([[x, -0.6, z], [x, z > 10 && abs(x) > 5 ? 3.1 : 1.15, z]], 0.16, 1, 8, { col: WD, mat: [0.7, 0, 0] });
  for (const x of [-5.9, 5.9]) { const z = 10.6; M.tube([[x, 3.1, z], [x - Math.sign(x) * 0.5, 3.3, z], [x - Math.sign(x) * 0.7, 3.05, z]], 0.04, 5, 5, { col: IR, mat: [0.5, 0.7, 0] }); M.ball([x - Math.sign(x) * 0.7, 2.8, z], 0.22, { col: [1, 0.7, 0.32], mat: [0.3, 0, 6] }, 8); M.extra.push({ p: [x - Math.sign(x) * 0.7, 2.8, z], c: WARM, s: 5.5 }); L.push(x - Math.sign(x) * 0.9, 2.8, z - 0.3, 0.9); }
  boat(M, 7.2, 8.6, WD); M.tube([[6.6, 0.62, 10.2], [6.2, 0.5, 10.4], [5.9, 1.0, 10.6]], 0.025, 6, 4, { col: [0.1, 0.075, 0.05], mat: [0.9, 0, 0] });
  return M;
}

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
  const acc = hex(r.acc), M = r.kind === 'ship' ? ship() : r.kind === 'goat' ? goat() : r.kind === 'crane' ? crane() : r.kind === 'light' ? light() : r.kind === 'bridge' ? bridge() : r.kind === 'command' ? command(r.cols.map(hex)) : r.kind === 'fort' ? fort(r) : r.kind === 'still' ? still(r) : r.kind === 'hee' ? village(r) : r.kind === 'pickle' ? pickle(r) : r.kind === 'ghost' ? ghost(r) : r.kind === 'glad' ? arena(r) : r.kind === 'tree' ? sycamore(r) : r.kind === 'aqua' ? aquarium(r) : chart(r.stores, acc);
  const d = sample(M, r.n, acc, r.tint === undefined ? 0.5 : r.tint), F = a => new Float32Array(a);
  if (M.L) for (let i = M.extra.length; i < r.n; i++) { let k = 0; for (let j = 0; j < M.L.length; j += 4) { const x = d.P[i * 3] - M.L[j], y = d.P[i * 3 + 1] - M.L[j + 1], z = d.P[i * 3 + 2] - M.L[j + 2]; k += M.L[j + 3] / (1 + (x * x + y * y + z * z) * 0.3); } k = min(k, 1.2); for (let q = 0; q < 3; q++) d.C[i * 4 + q] = mix(d.C[i * 4 + q], [1, 0.55, 0.2][q], min(k * 0.7, 0.85)); d.C[i * 4 + 3] = min(d.C[i * 4 + 3] * (1 + k * 0.7), 1.55); }
  return { key: r.key, p: F(M.p), n: F(M.n), c: F(M.c), m: F(M.m), a: F(M.a), P: d.P, Q: d.Q, C: d.C, A: d.A, L: F(M.L || []), T: F(M.T || []) };
}
root.DS_BUILD = build;
if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) root.onmessage = e => { const o = build(e.data); root.postMessage(o, [o.p, o.n, o.c, o.m, o.a, o.P, o.Q, o.C, o.A].map(x => x.buffer)); };
})(typeof self !== 'undefined' ? self : globalThis);
