{
'use strict';
// ── Ft. Wright, store 502. Final December 2026: [name, actual, goal, money]. Towers run front left, front right, back right, back left.
// Inside the store page the fort is a header: the page passes its own numbers in the address and draws the words itself.
// Each scene: how it is built, its night, and where the camera stands for the whole view and for each of the four numbers.
const SCENES = {
  fort: { kind: 'fort', acc: '#ffb24a', tint: .12, moon: [-.34, .30, -1], moonC: [1.15, .97, .72], zen: [.0035, .0075, .030], hor: [.060, .070, .150], sea: [.0022, .0060, .0190], fillC: [.30, .37, .56], wx: [0, .3], over: { az: .42, el: .07, w: 15, wt: 12.5, h: 27, tx: 0, tz: 1, ty: 11.2, low: .45 },
    spot: i => { const [x, z] = [[-9, 7], [9, 7], [9, -7], [-9, -7]][i], f = z > 0; return { az: f ? Math.sign(x) * .62 + .1 : Math.sign(x) * .8, el: f ? .10 : .26, w: 4.8, wt: 4.6, h: 12.5, tx: x + .9, tz: z, ty: 16.8, low: f ? .16 : 0 }; } },
  still: { kind: 'still', acc: '#ffb24a', tint: .12, moon: [-.52, .27, -1], moonC: [1.2, .90, .58], zen: [.0085, .0055, .0170], hor: [.135, .060, .040], sea: [.0070, .0040, .0050], fillC: [.42, .40, .48], wx: [0, .45], over: { az: .30, el: .10, w: 12.4, wt: 12, h: 25.5, tx: 0, tz: 0, ty: 10.4, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 4.7, wt: 4.3, h: 12.5, tx: [-8.1, -2.7, 2.7, 8.1][i], tz: 2.4, ty: 6.4, low: .18 }) },
  hee: { kind: 'hee', acc: '#ffb24a', tint: .12, moon: [-.50, .33, -1], moonC: [1.02, .95, 1.08], zen: [.0050, .0035, .0200], hor: [.070, .040, .135], sea: [.0040, .0030, .0125], fillC: [.36, .33, .60], wx: [0, .35], over: { az: .30, el: .10, w: 12.4, wt: 12, h: 22.5, tx: 0, tz: 0, ty: 9.4, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 4.7, wt: 4.3, h: 13.5, tx: [-8.1, -2.7, 2.7, 8.1][i], tz: 2.4, ty: 7.2, low: .18 }) },
  pickle: { kind: 'pickle', acc: '#ffb24a', tint: .12, moon: [-.52, .30, -1], moonC: [1.08, 1.06, .80], zen: [.0030, .0085, .0110], hor: [.045, .105, .070], sea: [.0030, .0085, .0065], fillC: [.34, .44, .42], wx: [0, .4], over: { az: .30, el: .10, w: 12.4, wt: 12, h: 24.5, tx: 0, tz: 0, ty: 10.2, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 4.9, wt: 4.5, h: 13, tx: [-8.1, -2.7, 2.7, 8.1][i], tz: 2.4, ty: 6.8, low: .18 }) },
  ghost: { kind: 'ghost', acc: '#7fffd0', tint: .2, moon: [-.40, .34, -1], moonC: [.98, 1.06, 1.0], zen: [.0030, .0060, .0090], hor: [.045, .085, .090], sea: [.0030, .0072, .0080], fillC: [.32, .44, .50], wx: [0, .5], over: { az: .30, el: .10, w: 15.2, wt: 13.2, h: 27.5, tx: 1, tz: 0, ty: 11.2, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 5.2, wt: 4.6, h: 15, tx: [-8.1, -2.7, 2.7, 8.1][i], tz: 1, ty: 10.6, low: .18 }) },
  glad: { kind: 'glad', acc: '#ffb24a', tint: .12, moon: [-.50, .31, -1], moonC: [1.22, .93, .62], zen: [.0100, .0045, .0110], hor: [.150, .050, .034], sea: [.0080, .0036, .0040], fillC: [.46, .38, .40], wx: [0, .4], over: { az: .30, el: .11, w: 12.6, wt: 12.2, h: 24.5, tx: 0, tz: 0, ty: 10.2, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 4.9, wt: 4.5, h: 13, tx: [-8.1, -2.7, 2.7, 8.1][i] + .4, tz: 2.2, ty: 6.8, low: .18 }) },
  tree: { kind: 'tree', acc: '#ffb24a', tint: .12, moon: [-.56, .40, -1], moonC: [1.16, 1.0, .74], zen: [.0030, .0070, .0115], hor: [.060, .090, .068], sea: [.0032, .0075, .0070], fillC: [.38, .44, .46], wx: [0, .4], over: { az: .30, el: .10, w: 13.2, wt: 12.6, h: 27, tx: 0, tz: 0, ty: 11.2, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 4.9, wt: 4.5, h: 13, tx: [-8.1, -2.7, 2.7, 8.1][i], tz: 2.2, ty: 6.9, low: .18 }) },
  aqua: { kind: 'aqua', acc: '#7fd8ff', tint: .14, moon: [-.50, .31, -1], moonC: [.95, 1.04, 1.12], zen: [.0022, .0060, .0170], hor: [.030, .095, .140], sea: [.0022, .0078, .0125], fillC: [.30, .42, .58], wx: [0, .4], over: { az: .30, el: .10, w: 12.4, wt: 12, h: 29, tx: 0, tz: 0, ty: 12.4, low: .44 },
    spot: i => ({ az: .36 - i * .09, el: .10, w: 4.9, wt: 4.5, h: 13, tx: [-8.1, -2.7, 2.7, 8.1][i], tz: 2.4, ty: 6.6, low: .18 }) }
};
const HM = /^(?:([a-z]+)_)?([\d._]+)$/.exec(location.hash.slice(1)), EMBED = !!HM, EV = HM ? HM[2].split('_').map(Number) : [], SC = SCENES[HM && HM[1]] || SCENES.fort;
if (EMBED) { document.documentElement.classList.add('embed'); addEventListener('hashchange', () => location.reload()); }
const S = { name: 'Ft. Wright', sub: 'Store 502, Cincinnati. Stephen Cardwell, store manager.', more: 'Upgrades 67 of 92. HTP 3.', k: [['Voice', 50, 36, 0], ['Internet', 10, 13, 0], ['Accessories', 4725.06, 5250.34, 1], ['Revenue', 25836.12, 24200, 1]] };
const $ = id => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// the app's rule: a number under 90% never rounds up to 90
const pct = r => Math.round(r < .9 && r >= .895 ? 89 : r * 100), usd = x => '$' + Math.round(x).toLocaleString('en-US');
if (EV.length === 8 && EV.every(isFinite)) S.k.forEach((k, i) => { k[1] = EV[i * 2]; k[4] = !(EV[i * 2 + 1] > 0); k[2] = EV[i * 2 + 1] || 1; });
// A number whose goal is not loaded yet shows what has been sold so far, with no percent and no warning color.
const K = S.k.map(([n, a, g, m, ng]) => { const r = ng ? 0 : a / g, f = m ? usd : String, need = m ? g * .9 - a : Math.ceil(g * .9 - 1e-9) - a, over = a - g;
  return { n, r, p: pct(r), t: ng ? (m ? usd(a) : String(a)) : pct(r) + '%', ng, ok: r >= .9, low: !ng && r < .9, line: `${f(a)} against a goal of ${f(g)}.`, gap: over >= 0 ? `${m ? usd(over) : over} over goal.` : need <= 0 ? `${m ? usd(-over) : -over} short of goal.` : `${m ? (need < 1 ? '$' + need.toFixed(2) : usd(need)) : need} short of 90%.` }; });
const V = ['fort', ...K.map(k => k.n.toLowerCase())]; let view = 0, world = null;
const dock = $('dock'); dock.innerHTML = `<button type="button"><b>Fort</b><span>4 towers</span></button>` + K.map(k => `<button type="button" class="${k.low ? 'low' : ''}"><b>${k.n}</b><span>${k.t}</span></button>`).join(''); const tabs = [...dock.children];
function words() {
  const k = K[view - 1]; $('name').textContent = k ? k.n : S.name; $('big').textContent = k ? k.t : ''; $('big').className = k && !k.ok ? 'low' : ''; $('sub').textContent = k ? `${k.line} ${k.gap}` : S.sub;
  $('kpi').hidden = $('more').hidden = !!k; $('note').textContent = k ? (k.ok ? 'Beacon lit: 90% or better. The gold ring on the pole is 100%.' : 'Beacon dark: under 90%. The white ring on the pole is 90%.') : 'Final December 2026, percent to goal. A tower lights its beacon at 90%.';
  $('next').textContent = view === 0 ? 'Tour the towers' : view === 4 ? 'Back to the whole fort' : 'Next: ' + K[view].n; tabs.forEach((b, i) => b.setAttribute('aria-current', i === view ? 'true' : 'false'));
  const t = $('info'); if (!calm) { t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); } }
$('kpi').innerHTML = K.map(k => `<li class="${k.low ? 'low' : ''}"><strong>${k.t}</strong><span>${k.n}</span><i style="--w:${Math.min(k.r * 100, 140) / 1.4}%"></i></li>`).join(''); $('more').textContent = S.more;
function go(i, quiet) { i = (i + 5) % 5; quiet = quiet || EMBED; const same = i === view; view = i; words(); if (world) world.cams(); if (!quiet && location.hash.slice(1) !== V[i]) history.replaceState(null, '', '#' + V[i]); if (!same && snd.on) snd.chime(i); tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); }
tabs.forEach((b, i) => b.addEventListener('click', () => go(i))); $('next').addEventListener('click', () => go(view + 1));
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(view + (e.key === 'ArrowRight' ? 1 : -1)); } });
if (!EMBED) addEventListener('hashchange', () => { const i = V.indexOf(location.hash.slice(1)); if (i >= 0 && i !== view) go(i, 1); });
view = Math.max(V.indexOf(location.hash.slice(1)), 0); words();

// ── sound: surf made of filtered noise and a soft note per tower. Off until asked for.
const snd = { on: false, init() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(), g = this.g = c.createGain(); g.gain.value = 0; g.connect(c.destination); const b = c.createBuffer(1, c.sampleRate * 6, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .985 + (Math.random() * 2 - 1) * .09; d[i] = l; } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[d.length - 4000 + i] * (1 - i / 4000);
    for (const [r, q, v, f] of [[.8, 420, .5, .09], [1.2, 1300, .22, .063]]) { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (d.length - 4000) / c.sampleRate; s.playbackRate.value = r; const lp = c.createBiquadFilter(); lp.frequency.value = q; const a = c.createGain(); a.gain.value = v; const o = c.createOscillator(), k = c.createGain(); o.frequency.value = f; k.gain.value = v * .6; o.connect(k).connect(a.gain); o.start(); s.connect(lp).connect(a).connect(g); s.start(); } },
  toggle() { if (!this.c) this.init(); if (!this.c) return; this.on = !this.on; this.c.resume(); this.g.gain.setTargetAtTime(this.on ? .55 : 0, this.c.currentTime, .5); $('sound').setAttribute('aria-pressed', this.on); $('sound').textContent = this.on ? 'Sound on' : 'Sound off'; if (this.on) this.chime(view); },
  chime(i) { const c = this.c, t = c.currentTime; (i ? [[220, 277.2, 329.6, 415.3, 440][i]] : [110, 164.8, 220, 277.2]).forEach((f, j) => [1, 2.003].forEach((m, q) => { const o = c.createOscillator(), g = c.createGain(); o.type = q ? 'sine' : 'triangle'; o.frequency.value = f * m * 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(q ? .03 : .05, t + .25 + j * .22); g.gain.exponentialRampToValueAtTime(.0001, t + 4.2 + j * .3); o.connect(g).connect(this.g); o.start(t + j * .12); o.stop(t + 5.5); })); } };
$('sound').addEventListener('click', () => snd.toggle());

// ── the world ──
function start() {
  const T = window.THREE, G_ = window.DS_GLSL; if (!T || !G_) throw new Error('library');
  const cv = $('gl'), R = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.DS_TEST });
  if (!R.capabilities.isWebGL2 || !R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) throw new Error('webgl2');
  R.autoClear = false; R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.debug.checkShaderErrors = !!window.DS_TEST;
  const V2 = (x, y) => new T.Vector2(x, y), V3 = (...a) => new T.Vector3(...a), V4 = (...a) => new T.Vector4(...a);
  const small = Math.min(screen.width, screen.height) < 700 || matchMedia('(pointer: coarse)').matches, N = small ? 28000 : 60000, test = window.DS_TEST || null;
  const U = { uT: 0, uMir: 1, uPix: .001, uCam: V3(), uMoon: V3(...SC.moon).normalize(), uMoonC: V3(...SC.moonC), uAcc: V3(1, .45, .10), uZen: V3(...SC.zen), uHor: V3(...SC.hor), uSea: V3(...SC.sea), uFill: V3(-.50, .62, .72).normalize(), uFillC: V3(...SC.fillC), tSky: null, uVP: new T.Matrix4(), uInv: new T.Matrix4(), uLP: new T.Matrix4(), tSh: null, tMir: null, uRay: V3(0, 0, -1), uHov: 0, uBurst: 0, uGlow: 1.6, uRes: V2(1, 1), uPx: 1, uAurA: V3(.1, .3, 1), uAurB: V3(.5, .2, 1), uWx: V2(...SC.wx), uA: 0, uBeam: 0, uMorph: 0, uCalm: calm ? 1 : 0, uLive: 0, uFade: 1, uX: V4(0, 0, 0, 0), uX1: V4(0, 0, 0, 0), uDis: 1, uAsp: 1, uIn: 0, uCtr: V2(.5, .5), uPCol: V3(1, .50, .17), uFogR: 40 };
  for (const k in U) U[k] = { value: U[k] };
  const rip = Array.from({ length: 6 }, () => V4(0, 0, -99, 0)); U.uRip = { value: rip }; const pl = Array.from({ length: 18 }, () => V4()); U.uPL = { value: pl };
  const mat = (vs, fs, o, own) => new T.RawShaderMaterial(Object.assign({ glslVersion: T.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, U, own) }, o));
  const rt = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
  const skyRT = rt(small ? 512 : 768, small ? 256 : 384, { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: T.RepeatWrapping }); U.tSky.value = skyRT.texture;
  const shN = small ? 1024 : 2048, shRT = new T.WebGLRenderTarget(shN, shN, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); shRT.depthTexture = new T.DepthTexture(shN, shN, T.UnsignedIntType); U.tSh.value = shRT.depthTexture;
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const flat = { depthTest: false, depthWrite: false }, qs = new T.Scene(), qm = new T.Mesh(tri); qm.frustumCulled = false; qs.add(qm); const cam0 = new T.Camera();
  const blit = (m, to) => { qm.material = m; R.setRenderTarget(to); R.render(qs, cam0); };
  const mSky = mat(G_.FULL, G_.SKY, flat), mDown = mat(G_.FULL, G_.DOWN, flat, { tA: { value: null }, uS: { value: V2() }, uFirst: { value: 0 } }), mUp = mat(G_.FULL, G_.UP, flat, { tA: { value: null }, tB: { value: null }, uS: { value: V2() }, uK: { value: 1 } }), mFin = mat(G_.FULL, G_.FIN, flat, { tA: { value: null }, tB: { value: null } });
  const sc = new T.Scene(), sh = new T.Scene(), back = new T.Mesh(tri, mat(G_.FULL, G_.BACK, flat)); back.renderOrder = -10; back.frustumCulled = false; sc.add(back);
  const add = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation };
  let stars; { const n = small ? 1500 : 2800, a = new Float32Array(n * 4), b = new Float32Array(n * 3).map(Math.random); for (let i = 0; i < n; i++) { const y = Math.pow(Math.random(), 1.2), r = Math.sqrt(1 - y * y), g = Math.random() * 6.2832; a.set([r * Math.cos(g), y, r * Math.sin(g), .05 + .95 * Math.pow(Math.random(), 9)], i * 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new T.BufferAttribute(a, 4)); g.setAttribute('aK', new T.BufferAttribute(b, 3)); stars = new T.Points(g, mat(G_.STARV, G_.STARF, Object.assign({ depthTest: false }, add))); stars.renderOrder = -9; stars.frustumCulled = false; sc.add(stars); }
  const fm = new T.Mesh(new T.BufferGeometry(), mat(G_.MESHV, G_.MESHF, { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })), fs = new T.Mesh(fm.geometry, mat(G_.SHV, G_.SHF, { side: T.DoubleSide })); fm.frustumCulled = fs.frustumCulled = false; fm.visible = fs.visible = false; sc.add(fm); sh.add(fs);
  const dg = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(N * k), k); dg.setAttribute(n, a); return a; }, a0 = [at('aP0', 3), at('aN0', 3), at('aC0', 4), at('aA0', 2)], a1 = [at('aP1', 3), at('aN1', 3), at('aC1', 4), at('aA1', 2)];
  dg.setAttribute('position', a0[0]); dg.setAttribute('aR', new T.BufferAttribute(new Float32Array(N * 4).map(Math.random), 4));
  const dust = new T.Points(dg, mat(G_.DUSTV, G_.DUSTF, add)); dust.renderOrder = 5; dust.frustumCulled = false; sc.add(dust);
  // the fort is sculpted in a worker; if that is blocked, it is built here
  const req = { key: SC.kind, kind: SC.kind, acc: SC.acc, tint: SC.tint, n: N, kp: K.map(k => k.r), ok: K.map(k => k.ok ? 1 : 0) };
  const inline = () => new Promise((ok, no) => { const run = () => setTimeout(() => ok(window.DS_BUILD(req)), 30); if (window.DS_BUILD) return run(); const s = document.createElement('script'); s.src = 'models.js'; s.onload = run; s.onerror = no; document.head.appendChild(s); });
  const built = new Promise(ok => { try { const W = new Worker('models.js'); W.onmessage = e => ok(e.data); W.onerror = e => { e.preventDefault && e.preventDefault(); ok(null); }; W.postMessage(req); } catch (e) { ok(null); } }).then(o => o || inline());
  let W0 = 1, H0 = 1, tall = false, morph = 0, ready = false, anchors = [];
  // ── camera: the whole fort, or one tower ──
  const C = { az: .42, el: .07, r: 50, ty: 10, tx: 0, tz: 0, sx: 0, sy: 0, low: .5 }, G = Object.assign({}, C), user = { az: 0, el: 0, z: 1, px: 0, py: 0 }, cam = new T.PerspectiveCamera(36, 1, .5, 900); let boot = true;
  function cams() {
    const asp = W0 / H0, th2 = Math.tan(18 * Math.PI / 180); user.az = user.el = 0; user.z = 1;
    const box = EMBED ? (asp < 1.1 ? { x: .5, y: .27, w: .98, h: .46 } : { x: .69, y: .47, w: .58, h: .84 }) : tall ? { x: .5, y: .285, w: .98, h: .46 } : asp < 1.25 ? { x: .5, y: .33, w: .96, h: .56 } : { x: .655, y: .455, w: .66, h: .80 }, fit = (w, h) => Math.max(w / (th2 * asp * box.w), h / 2 / (th2 * box.h)) + 3;
    const c = view === 0 ? SC.over : SC.spot(view - 1); Object.assign(G, { az: c.az, el: c.el, r: fit(tall ? c.wt : c.w, c.h), tx: c.tx, tz: c.tz, ty: c.ty, low: c.low });
    G.sx = box.x - .5; G.sy = box.y - .5; if (boot) { Object.assign(C, G); if (!calm) { C.r *= 1.45; C.el = .2; C.az = G.az - .35; } boot = false; } if (calm) Object.assign(C, G); frame.force = 1;
  }
  // ── banner labels ──
  const labels = $('labels'), tg = K.map((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag' + (k.low ? ' low' : ''); const q = document.createElement('span'), e = document.createElement('em'); q.textContent = k.n; e.textContent = k.t; b.append(q, e); b.addEventListener('click', () => go(view === i + 1 ? 0 : i + 1)); labels.append(b); return { b, i, w: 0, h: 0 }; });
  const tv = V3(); function placeTags() { if (!anchors.length) return; labels.classList.toggle('on', morph > .8); const put = []; for (const t of tg) { if (!t.w) { t.w = t.b.offsetWidth; t.h = t.b.offsetHeight; } const a = anchors[t.i]; tv.set(a[0], a[1], a[2]).applyMatrix4(U.uVP.value); const x = (tv.x * .5 + .5) * W0; let y = Math.max((.5 - tv.y * .5) * H0 - t.h, EMBED ? (tall || W0 < 700 ? 62 : 8) : 60); for (let k = 0; k < 6; k++) { const h = put.find(p => Math.abs(p[0] - x) < (p[2] + t.w) / 2 + 4 && Math.abs(p[1] - y) < t.h + 1); if (!h) break; y = h[1] + t.h + 3; } put.push([x, y, t.w]); const on = (view === 0 || (EMBED && view === t.i + 1)) && tv.z < 1 && x > 0 && x < W0 && y > 4 && y < H0 * (tall ? .5 : .95); t.b.style.opacity = on ? 1 : 0; t.b.style.pointerEvents = on ? '' : 'none'; t.b.setAttribute('aria-pressed', view === t.i + 1); t.b.style.transform = `translate(${Math.max(6, Math.min(W0 - t.w - 6, x - t.w / 2)).toFixed(1)}px,${y.toFixed(1)}px)`; } }
  // ── size ──
  const caps = small ? [1.5, 1.2, 1, .8, .6] : [1.6, 1.25, 1, .8, .62]; let q = 0, main, mir, mips = [];
  function size() {
    const b = cv.getBoundingClientRect(); W0 = Math.max(b.width, 1); H0 = Math.max(b.height, 1); tall = W0 / H0 < .8; const pr = test && test.pr || Math.min(devicePixelRatio || 1, caps[q]), w = Math.max(2, Math.round(W0 * pr)), h = Math.max(2, Math.round(H0 * pr)); R.setPixelRatio(1); R.setSize(w, h, false);
    [main, mir, ...mips].forEach(t => t && t.dispose()); main = rt(w, h, { depthBuffer: true, samples: 4 }); mir = rt(w >> 1, h >> 1, { depthBuffer: true }); mips = []; for (let i = 1; i < 7; i++) { const a = Math.max(w >> i, 2), c = Math.max(h >> i, 2); mips.push(rt(a, c), rt(a, c)); }
    U.tMir.value = mir.texture; U.uRes.value.set(w, h); U.uAsp.value = w / h; cam.aspect = W0 / H0; for (const t of tg) t.w = 0; cams();
  }
  // ── pointer: drag to orbit, pass over the stone to scatter its dust, tap the water for ripples ──
  const ptr = new Map(), ray = V3(0, 0, -1), aim = V3(0, 0, -1); let hov = 0, last = -9, moved = 0, pin = 0;
  const cast = e => { const b = cv.getBoundingClientRect(); aim.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, 1).applyMatrix4(U.uInv.value).sub(U.uCam.value).normalize(); last = performance.now(); };
  cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); moved = 0; cast(e); ray.copy(aim); });
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); cast(e); user.px = e.clientX / W0 - .5; user.py = e.clientY / H0 - .5; if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (ptr.size === 2) { p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...ptr.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) user.z = Math.max(.5, Math.min(1.5, user.z * pin / l)); pin = l; moved = 99; return; } moved += Math.abs(dx) + Math.abs(dy); user.az -= dx * .0052; user.el = Math.max(-.05, Math.min(.85, user.el + dy * .0036)); p[0] = e.clientX; p[1] = e.clientY; });
  const up = e => { if (!ptr.delete(e.pointerId)) return; pin = 0; if (e.type === 'pointerup' && moved < 8 && aim.y < -.004) { const c = U.uCam.value, t = -c.y / aim.y; if (t < 260) { rip.unshift(rip.pop()); rip[0].set(c.x + aim.x * t, c.z + aim.z * t, U.uT.value, 1.2); } } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  if (!EMBED) cv.addEventListener('wheel', e => { e.preventDefault(); user.z = Math.max(.5, Math.min(1.5, user.z * Math.exp(e.deltaY * .0009))); }, { passive: false });
  // ── one frame ──
  let seen = true; if (EMBED && window.IntersectionObserver) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(cv);
  let t0 = 0, acc = 0, cnt = 0, fr = 0; const ls = new T.OrthographicCamera(-23, 23, 23, -23, 1, 110), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function frame(ms) {
    if (!test) requestAnimationFrame(frame); if ((document.hidden || !seen) && !test) { t0 = ms; return; } let dt = Math.min((ms - t0) / 1000 || 0, .05); t0 = ms; if (test && test.dt) dt = test.dt;
    if (calm && !frame.force && !ptr.size && performance.now() - last > 400 && fr > 3) return; frame.force = 0;
    const u = U, t = u.uT.value += calm ? 0 : dt; fr++;
    if (!test) { acc += dt; if (++cnt === 45) { const f = acc / cnt; acc = cnt = 0; if (f > 1 / 34 && q < caps.length - 1 && fr > 90) { q++; size(); } } }
    if (ready && morph < 1) morph = calm ? 1 : Math.min(1, morph + dt / 3.2); u.uMorph.value = morph; u.uDis.value = 1 - st(.5, .98, morph); fm.visible = fs.visible = ready && u.uDis.value < .999;
    u.uIn.value = ready ? Math.min(1, u.uIn.value + (calm ? 1 : dt / 1.6)) : 0; u.uLive.value = u.uIn.value;
    for (const k in G) C[k] = ease(C[k], G[k], k === 'el' || k === 'r' ? 1.5 : 1.9, dt); user.saz = ease(user.saz || 0, user.az, 7, dt); user.sel = ease(user.sel || 0, user.el, 7, dt); user.sz = ease(user.sz || 1, user.z, 6, dt); user.sx = ease(user.sx || 0, user.px, 2, dt); user.sy = ease(user.sy || 0, user.py, 2, dt);
    const az = C.az + user.saz - user.sx * .10 + (calm ? 0 : .03 * Math.sin(t * .13)), el = Math.max(.012, Math.min(1.35, C.el + user.sel + user.sy * .03)), r = C.r * user.sz; u.uCam.value.set(C.tx + r * Math.cos(el) * Math.sin(az), Math.max(C.ty * (1 - C.low) + r * Math.sin(el), 1.1), C.tz + r * Math.cos(el) * Math.cos(az));
    u.uFogR.value = r + 12; cam.position.copy(u.uCam.value); cam.lookAt(C.tx, C.ty, C.tz); cam.setViewOffset(W0, H0, -C.sx * W0, -C.sy * H0, W0, H0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); u.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uInv.value.copy(u.uVP.value).invert();
    u.uPix.value = 2 * Math.tan(18 * Math.PI / 180) / u.uRes.value.y; u.uPx.value = u.uRes.value.y / (2 * Math.tan(18 * Math.PI / 180)); u.uCtr.value.set(.5 + C.sx, .5 - C.sy);
    ray.lerp(aim, 1 - Math.exp(-9 * dt)).normalize(); hov = ease(hov, performance.now() - last < 900 && ready ? 1 : 0, 3.2, dt); u.uRay.value.copy(ray); u.uHov.value = test ? test.hov || 0 : hov; if (test && test.ray) u.uRay.value.copy(tv.set(...test.ray).applyMatrix4(u.uInv.value).sub(u.uCam.value).normalize());
    ls.position.copy(u.uFill.value).multiplyScalar(55).add(tv.set(0, 11, 1)); ls.lookAt(0, 11, 1); ls.updateMatrixWorld(); u.uLP.value.multiplyMatrices(ls.projectionMatrix, ls.matrixWorldInverse);
    if (fr % (small ? 3 : 2) === 1 || test) blit(mSky, skyRT);
    R.setRenderTarget(shRT); R.clear(); R.render(sh, cam0);
    u.uMir.value = -1; back.visible = stars.visible = false; dg.setDrawRange(0, N >> 1); R.setClearColor(0, 0); R.setRenderTarget(mir); R.clear(); R.render(sc, cam0);
    u.uMir.value = 1; back.visible = stars.visible = true; dg.setDrawRange(0, N); R.setRenderTarget(main); R.clear(); R.render(sc, cam0);
    let src = main.texture, sw = main.width, shh = main.height; for (let i = 0; i < 6; i++) { const o = mips[i * 2]; mDown.uniforms.tA.value = src; mDown.uniforms.uS.value.set(1 / sw, 1 / shh); mDown.uniforms.uFirst.value = i ? 0 : 1; blit(mDown, o); src = o.texture; sw = o.width; shh = o.height; }
    let bl = mips[10].texture, bw = mips[10]; for (let i = 4; i >= 0; i--) { const o = mips[i * 2 + 1]; mUp.uniforms.tA.value = mips[i * 2].texture; mUp.uniforms.tB.value = bl; mUp.uniforms.uS.value.set(1 / bw.width, 1 / bw.height); mUp.uniforms.uK.value = 1.15; blit(mUp, o); bl = o.texture; bw = o; }
    mFin.uniforms.tA.value = main.texture; mFin.uniforms.tB.value = bl; blit(mFin, null); placeTags();
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('nogl'); });
  size(); new ResizeObserver(() => { size(); frame.force = 1; }).observe(cv);
  world = { cams, frame, U, C, G, user };
  built.then(o => { const g = fm.geometry, f = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(a, k)); f('position', o.p, 3); f('aN', o.n, 3); f('aC', o.c, 3); f('aM', o.m, 3); f('aA', o.a, 2);
    const src = [o.P, o.Q, o.C, o.A]; a1.forEach((a, k) => { a.array.set(src[k]); a.needsUpdate = true; }); a0.forEach((a, k) => { if (k === 0) for (let j = 0; j < N; j++) { const w = Math.random() * 6.28, d = 9 + 30 * Math.sqrt(Math.random()); a.array.set([d * Math.cos(w), .2 + Math.random() * .5, d * Math.sin(w)], j * 3); } else if (k === 2) for (let j = 0; j < N; j++) a.array.set([.6, .75, 1, .8], j * 4); else if (k === 1) a.array.set(src[k]); a.needsUpdate = true; });
    for (let i = 0; i < Math.min(18, o.L.length / 4); i++) pl[i].set(o.L[i * 4], o.L[i * 4 + 1], o.L[i * 4 + 2], o.L[i * 4 + 3]); for (let i = 0; i < 4; i++) anchors.push([o.T[i * 3], o.T[i * 3 + 1], o.T[i * 3 + 2]]);
    ready = true; root.classList.add('live'); frame.force = 1; });
  if (!test) requestAnimationFrame(frame); window.DS = { world, go };
}
try { start(); } catch (e) { root.classList.add('nogl'); console.warn('3D view unavailable:', e.message); }
}
