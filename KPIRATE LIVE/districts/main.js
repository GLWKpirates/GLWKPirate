{
'use strict';
// ── districts and their stores: [name, latitude, longitude, voice, goal, internet, goal, accessories, goal, revenue, goal].
// The numbers written here are placeholders; the page's loader hands over this month's live ones (window.DS_LIVE) before this file runs.
const D = [
  { id: 'cincinnati', name: 'Cincinnati', crew: 'KPIrates', dm: 'District manager: Captain Gil D.', kind: 'ship', acc: '#4f74ff', ui: '#ffc043', where: 'Ohio, Kentucky and Indiana', yaw: 3.72, fit: [12.6, 20.5], cy: 8.9,
    moon: [1.0, .84, .60], zen: [.0035, .0075, .030], hor: [.060, .070, .150], sea: [.0022, .0060, .0190], fill: [1.15, 1.05, .92], aur: [0, .2], aA: [.1, .3, 1], aB: [.5, .2, 1], tint: .30, chord: [110, 164.8, 220, 277.2],
    st: [['Lawrenceburg', 39.09, -84.85, 46, 51, 19, 13, 6164, 7903, 25245, 35354], ['Ft. Wright', 39.05, -84.53, 50, 36, 10, 13, 4725, 5250, 25836, 24200], ['Newport', 39.09, -84.49, 126, 94, 21, 27, 6373, 12043, 70381, 55092], ['Sycamore', 39.27, -84.33, 100, 66, 22, 24, 10111, 9886, 63507, 45652], ['Hamilton', 39.40, -84.56, 35, 47, 8, 15, 3476, 6926, 18082, 31579], ['Harrison', 39.26, -84.82, 41, 34, 19, 12, 5720, 4933, 25326, 22654], ['Lebanon', 39.43, -84.21, 27, 32, 8, 11, 3689, 4613, 24300, 21281], ['Piqua', 40.14, -84.24, 43, 35, 14, 11, 5797, 5450, 27053, 24714]] },
  { id: 'kpod-goats', name: 'KPOD Goats', dm: 'District manager: Brad D.', kind: 'goat', acc: '#25e08e', ui: '#4df0a8', where: 'Louisville and southern Indiana', yaw: 3.62, fit: [10.2, 19.5], cy: 9.0,
    moon: [.90, 1.0, .92], zen: [.0025, .0120, .0150], hor: [.020, .082, .078], sea: [.0015, .0095, .0095], fill: [1.0, 1.12, 1.02], aur: [1.25, .0], aA: [.06, 1.0, .52], aB: [.10, .42, .95], tint: .55, chord: [98, 146.8, 196, 246.9],
    st: [['Corydon', 38.21, -86.12, 89, 62, 10, 11, 10571, 9232, 54678, 40675], ['Jeffersonville', 38.29, -85.73, 49, 53, 14, 20, 3934, 7605, 30580, 35355], ['New Albany', 38.30, -85.83, 85, 67, 11, 29, 6958, 9340, 46067, 44108], ['Veterans Pkwy', 38.34, -85.76, 75, 58, 17, 21, 3509, 8381, 39645, 38787], ['Dixie Highway', 38.14, -85.85, 44, 49, 11, 14, 4052, 7439, 26746, 33639], ['Factory Lane', 38.31, -85.52, 31, 32, 6, 10, 2560, 4952, 21648, 22482], ['Holiday Manor', 38.29, -85.64, 61, 50, 6, 15, 7871, 7241, 42745, 32951], ['La Grange', 38.40, -85.38, 71, 56, 10, 15, 4689, 8242, 35730, 37242], ['Louisville', 38.22, -85.75, 73, 52, 24, 19, 4628, 7450, 36890, 34496], ['Mt. Washington', 38.05, -85.54, 40, 53, 10, 16, 5258, 7855, 30318, 35697], ['Radcliff', 37.84, -85.95, 37, 57, 11, 12, 5248, 8799, 27204, 38787], ['S. Hurstbourne Pkwy', 38.20, -85.58, 94, 85, 19, 30, 11680, 12374, 70096, 56980], ['Shelbyville Rd', 38.25, -85.63, 74, 56, 14, 18, 5180, 8574, 38441, 38958], ['Tyler Center', 38.19, -85.53, 39, 41, 7, 8, 5549, 6517, 31117, 28661]] },
  { id: 'michiana', name: 'Michiana', dm: 'District manager: Tami H.', kind: 'crane', acc: '#a874ff', ui: '#cfa6ff', where: 'Indiana, Michigan and Ohio', yaw: 3.86, fit: [11.4, 18.5], cy: 8.6,
    moon: [.95, .86, 1.0], zen: [.0110, .0070, .0320], hor: [.110, .060, .155], sea: [.0065, .0045, .0165], fill: [1.1, 1.0, 1.2], aur: [.28, .75], aA: [.75, .25, 1], aB: [.3, .3, 1], tint: .45, chord: [103.8, 155.6, 207.7, 311.1],
    st: [['Adrian', 41.90, -84.04, 44, 58, 10, 15, 6215, 8696, 35258, 38958], ['Coldwater', 41.94, -85.00, 56, 64, 10, 15, 6714, 9972, 34521, 44279], ['Defiance', 41.28, -84.36, 72, 47, 14, 11, 7904, 7026, 40933, 31408], ['Frankfort Plaza', 40.28, -86.51, 36, 42, 9, 14, 5420, 6117, 26978, 27974], ['Glenbrook Sq Mall', 41.11, -85.14, 166, 118, 17, 34, 11951, 17667, 76689, 79463], ['Hillsdale', 41.92, -84.63, 35, 49, 9, 9, 3063, 7663, 17749, 33639]] },
  { id: 'sw-michigan', name: 'Southwest Michigan', dm: 'District manager: Justin F.', kind: 'light', acc: '#31c3ef', ui: '#79dcff', where: 'The Lake Michigan side', yaw: .62, fit: [9.2, 21], cy: 9.2, beam: 1,
    moon: [.72, .88, 1.0], zen: [.0022, .0100, .0200], hor: [.026, .070, .098], sea: [.0012, .0085, .0125], fill: [.95, 1.05, 1.12], aur: [.0, 1.0], aA: [.1, .6, 1], aB: [.2, .3, 1], tint: .40, chord: [87.3, 130.8, 174.6, 261.6],
    st: [['Grand Haven', 43.06, -86.23, 63, 29, 25, 13, 4184, 4302, 31880, 20251], ['Hastings', 42.65, -85.29, 19, 26, 9, 8, 2266, 4158, 12606, 18879], ['Kalamazoo', 42.29, -85.59, 52, 47, 20, 17, 8610, 6693, 45698, 30893], ['Paw Paw', 42.22, -85.89, 95, 51, 14, 11, 12590, 7680, 48765, 34153], ['Plainwell', 42.44, -85.65, 49, 42, 16, 12, 7726, 6228, 35072, 27975], ['South Haven', 42.40, -86.27, 70, 52, 20, 13, 5449, 7707, 39991, 34496], ['Sturgis', 41.80, -85.42, 49, 52, 10, 12, 4658, 7850, 27170, 35011], ['Three Rivers', 41.94, -85.63, 24, 42, 2, 4, 2861, 6515, 13861, 28147]] },
  { id: 'toledo', name: 'Toledo', dm: 'District manager: Olyvia W.', kind: 'bridge', acc: '#ff4f86', ui: '#ff8fb1', where: 'The Glass City and northwest Ohio', yaw: .74, fit: [11.5, 23.2], cy: 10.2,
    moon: [1.0, .78, .80], zen: [.0090, .0045, .0200], hor: [.120, .038, .085], sea: [.0060, .0030, .0100], fill: [1.15, .98, 1.05], aur: [0, .45], aA: [1, .2, .5], aB: [.5, .2, 1], tint: .55, chord: [116.5, 174.6, 233.1, 293.7],
    st: [['Findlay', 41.04, -83.65, 103, 94, 28, 40, 9165, 13503, 61997, 63502], ['Franklin Park Mall', 41.69, -83.64, 91, 76, 14, 12, 6147, 10705, 49155, 47025], ['Fremont', 41.35, -83.12, 68, 54, 12, 18, 3516, 8045, 32496, 36900], ['Holland', 41.62, -83.71, 76, 72, 14, 23, 14539, 10348, 54297, 47368], ['Maumee', 41.56, -83.65, 63, 64, 15, 17, 7051, 9503, 42774, 42563], ['Monroe', 41.92, -83.40, 60, 61, 15, 20, 5795, 8897, 43158, 40504], ['Oregon', 41.64, -83.49, 75, 78, 22, 23, 5562, 11366, 47451, 51486], ['Tiffin', 41.11, -83.18, 55, 47, 12, 12, 1972, 7012, 28600, 31579], ['Toledo', 41.66, -83.56, 67, 43, 16, 13, 4453, 6469, 38813, 29347]] },
  { id: 'command-center', name: 'Command Center', dm: 'Market Director: Kris Keith', kind: 'command', acc: '#ffc978', ui: '#ffffff', where: 'Every district on one screen', yaw: .25, fit: [9.6, 21], cy: 10.2,
    moon: [1.0, .95, .86], zen: [.0045, .0060, .0160], hor: [.058, .056, .080], sea: [.0030, .0040, .0100], fill: [1.15, 1.08, 1.0], aur: [0, .35], aA: [1, .7, .3], aB: [.5, .4, 1], tint: .35, chord: [110, 165, 220, 330], st: null }
];
const $ = id => document.getElementById(id), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// month to date = the saved month so far plus today's pull, the same sum the app's own pages make. A district whose feed did not load shows no numbers.
const CINNUM = { Sycamore: '319', Newport: '501', Lebanon: '327', Harrison: '325', Piqua: '317', 'Ft. Wright': '502', Lawrenceburg: '401', Hamilton: '1163' }, NUMOF = {}, LIVE = window.DS_LIVE || {};
let NODATA = false;
for (const d of D) if (d.st) { const v = LIVE[d.id], ok = !!(v && v.stores && v.today), by = {}, vd = (window.V3_D || {})[d.id], nums = d.id === 'cincinnati' ? CINNUM : Object.fromEntries((vd ? vd.stores : []).map(([n, nm]) => [nm, n]));
  if (ok) (v.rows || []).forEach(r => { if (r[0] === v.today) by[r[1]] = r; }); else NODATA = true;
  for (const s of d.st) { const n = nums[s[0]], q = (ok && v.stores[n]) || {}, g = q.goals || [0, 0, 0, 0, 0], m = q.mtd || [0, 0, 0, 0, 0], r = by[n], P = x => Math.max(0, +x || 0); NUMOF[d.id + '/' + s[0]] = n;
    s[3] = P(m[0] + (r ? r[6] : 0)); s[4] = P(g[0]); s[5] = P(m[2] + (r ? r[9] + (r[16] || 0) : 0)); s[6] = P(g[1]); s[7] = P(m[3] + (r ? r[12] : 0)); s[8] = P(g[3]); s[9] = P(m[4] + (r ? r[3] : 0)); s[10] = P(g[4]); } }
// the app's rule: a number under 90% never rounds up to 90. No goal, no percent.
const pc = (a, g) => g > 0 ? Math.round(a / g < .9 && a / g >= .895 ? 89 : 100 * a / g) : NaN, pctText = p => isFinite(p) ? p + '%' : '—';
const sum = (st, i) => st.reduce((a, s) => a + s[i], 0);
const stat = s => [['Voice', 3], ['Internet', 5], ['Accessories', 7], ['Revenue', 9]].map(([n, i]) => [n, pc(s[i], s[i + 1])]);
for (const d of D) if (d.st) { d.tot = [d.name, sum(d.st, 1) / d.st.length, sum(d.st, 2) / d.st.length, ...[3, 4, 5, 6, 7, 8, 9, 10].map(i => sum(d.st, i))]; }
const five = D.slice(0, 5), cc = D[5]; cc.st = five.map(d => d.tot); cc.tot = [cc.name, 0, 0, ...[3, 4, 5, 6, 7, 8, 9, 10].map(i => sum(cc.st, i))];
const stores = five.reduce((a, d) => a + d.st.length, 0);

// ── words and controls ──
let cur = 0, view = 'emblem', store = -1, open = false;
const dock = $('dock'), labels = $('labels');
dock.innerHTML = D.map((d, i) => `<button type="button" id="go-${d.id}" style="--c:${d.ui}"><b>${d.name}</b><span>${i < 5 ? d.st.length + ' stores' : 'Market view'}</span></button>`).join('');
const tabs = [...dock.children];
function words() {
  const d = D[cur], s = store >= 0 ? d.st[store] : d.tot, isCC = cur === 5;
  root.style.setProperty('--c', d.ui);
  $('name').textContent = s[0]; $('name').classList.toggle('long', s[0].length > 12);
  $('sub').textContent = store >= 0 ? d.name : isCC ? `${stores} stores in five districts` : `${d.st.length} stores. ${d.where}.`;
  $('crew').hidden = !(d.crew && store < 0); $('crew').textContent = d.crew || ''; $('dm').textContent = store >= 0 ? '' : d.dm || '';
  $('kpi').innerHTML = stat(s).map(([n, p]) => `<li class="${p < 90 ? 'low' : ''}"><strong>${pctText(p)}</strong><span>${n}</span><i style="--w:${Math.min(p || 0, 140) / 1.4}%"></i></li>`).join('');
  $('open').textContent = 'Open ' + s[0];
  $('note').textContent = NODATA ? 'Numbers are not loading right now. You can still open any district.' : (D[cur].tot[10] > 0 ? 'This month so far, percent to goal. White line: 90%.' : 'This month\'s goals are not loaded yet, so there are no percents. Stores show revenue so far.');
  $('chart').textContent = view === 'chart' ? (isCC ? 'Hide districts' : 'Hide stores') : (isCC ? 'Show districts' : 'Show stores'); $('chart').setAttribute('aria-pressed', view === 'chart');
  tabs.forEach((b, i) => b.setAttribute('aria-current', i === cur ? 'true' : 'false'));
  const t = $('info'); if (!calm) { t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); }
}
let world = null;
function pick(i, o) { i = (i + 6) % 6; if (open) close_(); const same = i === cur; cur = i; view = 'emblem'; store = -1; words(); if (world) world.show(); if (!(o && o.quiet)) { try { localStorage.setItem('ds-last', D[i].id); } catch (e) {} if (location.hash.slice(1) !== D[i].id) history.replaceState(null, '', '#' + D[i].id); } if (!same && snd.on) snd.chime(D[i]); tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); }
tabs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
$('chart').addEventListener('click', () => { view = view === 'chart' ? 'emblem' : 'chart'; store = -1; words(); if (world) world.show(); });
const urlOf = () => { const d = D[cur], t = cur === 5 && store >= 0 ? five[store] : d, n = cur < 5 && store >= 0 ? NUMOF[d.id + '/' + d.st[store][0]] : ''; return t.id === 'command-center' ? '/v3/#cc' : '/v3/' + (t.id === 'cincinnati' ? '' : '?d=' + t.id) + (n ? '#store-' + n : '#today'); };
$('open').addEventListener('click', () => { const d = D[cur], s = store >= 0 ? d.st[store][0] : d.name, u = urlOf(); open = true; $('gname').textContent = s; $('gtext').textContent = 'Opening…'; root.classList.add('opening'); if (world) world.burst(1); setTimeout(() => { if (open) { $('gate').classList.add('on'); location.href = u; } }, calm || !world ? 0 : 900); });
addEventListener('pageshow', e => { if (e.persisted && open) close_(); });
function close_() { open = false; root.classList.remove('opening'); $('gate').classList.remove('on'); if (world) world.burst(0); }
$('back').addEventListener('click', () => { close_(); $('open').focus(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && open) return close_(); if (open || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(cur + (e.key === 'ArrowRight' ? 1 : -1)); } });
addEventListener('hashchange', () => { const i = D.findIndex(d => d.id === location.hash.slice(1)); if (i >= 0 && i !== cur) pick(i); });
{ let i = D.findIndex(d => d.id === location.hash.slice(1)); if (i < 0) try { i = D.findIndex(d => d.id === localStorage.getItem('ds-last')); } catch (e) {} cur = Math.max(i, 0); words(); }

// ── sound: surf made of filtered noise, and a soft chord for each district. Off until asked for.
const snd = { on: false, init() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(), g = this.g = c.createGain(); g.gain.value = 0; g.connect(c.destination); const b = c.createBuffer(1, c.sampleRate * 6, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .985 + (Math.random() * 2 - 1) * .09; d[i] = l; } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[d.length - 4000 + i] * (1 - i / 4000);
    for (const [r, q, v, f] of [[.8, 420, .5, .09], [1.2, 1300, .22, .063]]) { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (d.length - 4000) / c.sampleRate; s.playbackRate.value = r; const lp = c.createBiquadFilter(); lp.frequency.value = q; const a = c.createGain(); a.gain.value = v; const o = c.createOscillator(), k = c.createGain(); o.frequency.value = f; k.gain.value = v * .6; o.connect(k).connect(a.gain); o.start(); s.connect(lp).connect(a).connect(g); s.start(); } },
  toggle() { if (!this.c) this.init(); if (!this.c) return; this.on = !this.on; this.c.resume(); this.g.gain.setTargetAtTime(this.on ? .55 : 0, this.c.currentTime, .5); $('sound').setAttribute('aria-pressed', this.on); $('sound').textContent = this.on ? 'Sound on' : 'Sound off'; if (this.on) this.chime(D[cur]); },
  chime(d) { const c = this.c, t = c.currentTime; d.chord.forEach((f, i) => [1, 2.003].forEach((m, j) => { const o = c.createOscillator(), g = c.createGain(); o.type = j ? 'sine' : 'triangle'; o.frequency.value = f * m * 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(j ? .03 : .05, t + .25 + i * .22); g.gain.exponentialRampToValueAtTime(.0001, t + 4.2 + i * .3); o.connect(g).connect(this.g); o.start(t + i * .12); o.stop(t + 5.5); })); } };
$('sound').addEventListener('click', () => snd.toggle());

// ── the world ──
function start() {
  const T = window.THREE, S = window.DS_GLSL; if (!T || !S) throw new Error('library');
  const cv = $('gl'), R = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.DS_TEST });
  if (!R.capabilities.isWebGL2 || !R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) throw new Error('webgl2');
  R.autoClear = false; R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.debug.checkShaderErrors = !!window.DS_TEST;
  const V2 = (x, y) => new T.Vector2(x, y), V3 = (...a) => new T.Vector3(...a), V4 = (...a) => new T.Vector4(...a), lin = h => h.match(/\w\w/g).map(x => Math.pow(parseInt(x, 16) / 255, 2.2));
  const small = Math.min(screen.width, screen.height) < 700 || matchMedia('(pointer: coarse)').matches, N = small ? 26000 : 56000, test = window.DS_TEST || null;
  // shared uniforms: one object, every material points at it
  const U = { uT: 0, uMir: 1, uPix: .001, uCam: V3(), uMoon: V3(-.10, .335, -1).normalize(), uMoonC: V3(), uAcc: V3(), uZen: V3(), uHor: V3(), uSea: V3(), uFill: V3(-.50, .62, .72).normalize(), uFillC: V3(), tSky: null, uVP: new T.Matrix4(), uInv: new T.Matrix4(), uLP: new T.Matrix4(), tSh: null, tMir: null, uRay: V3(0, 0, -1), uHov: 0, uBurst: 0, uGlow: 1, uRes: V2(1, 1), uPx: 1, uAurA: V3(), uAurB: V3(), uWx: V2(), uA: 0, uBeam: 0, uMorph: 1, uCalm: calm ? 1 : 0, uLive: 0, uFade: 1, uX: V4(), uX1: V4(), uDis: 0, uAsp: 1, uIn: 0, uCtr: V2(.5, .5) };
  for (const k in U) U[k] = { value: U[k] };
  const rip = Array.from({ length: 6 }, () => V4(0, 0, -99, 0)); U.uRip = { value: rip };
  const mat = (vs, fs, o, own) => new T.RawShaderMaterial(Object.assign({ glslVersion: T.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, U, own) }, o));
  const half = T.HalfFloatType, rt = (w, h, o) => new T.WebGLRenderTarget(w, h, Object.assign({ type: half, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
  const skyRT = rt(small ? 512 : 768, small ? 256 : 384, { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: T.RepeatWrapping }); U.tSky.value = skyRT.texture;
  const shN = small ? 1024 : 1536, shRT = new T.WebGLRenderTarget(shN, shN, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); shRT.depthTexture = new T.DepthTexture(shN, shN, T.UnsignedIntType); U.tSh.value = shRT.depthTexture;
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const flat = { depthTest: false, depthWrite: false }, qs = new T.Scene(), qm = new T.Mesh(tri); qm.frustumCulled = false; qs.add(qm); const cam0 = new T.Camera();
  const blit = (m, to) => { qm.material = m; R.setRenderTarget(to); R.render(qs, cam0); };
  const mSky = mat(S.FULL, S.SKY, flat), mDown = mat(S.FULL, S.DOWN, flat, { tA: { value: null }, uS: { value: V2() }, uFirst: { value: 0 } }), mUp = mat(S.FULL, S.UP, flat, { tA: { value: null }, tB: { value: null }, uS: { value: V2() }, uK: { value: 1 } }), mFin = mat(S.FULL, S.FIN, flat, { tA: { value: null }, tB: { value: null } });
  // scene
  const sc = new T.Scene(), sh = new T.Scene(), back = new T.Mesh(tri, mat(S.FULL, S.BACK, flat)); back.renderOrder = -10; back.frustumCulled = false; sc.add(back);
  const add = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation };
  { const n = small ? 1500 : 2800, a = new Float32Array(n * 4), b = new Float32Array(n * 3).map(Math.random); for (let i = 0; i < n; i++) { const y = Math.pow(Math.random(), 1.2), r = Math.sqrt(1 - y * y), g = Math.random() * 6.2832; a.set([r * Math.cos(g), y, r * Math.sin(g), .05 + .95 * Math.pow(Math.random(), 9)], i * 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new T.BufferAttribute(a, 4)); g.setAttribute('aK', new T.BufferAttribute(b, 3)); const p = new T.Points(g, mat(S.STARV, S.STARF, Object.assign({ depthTest: false }, add))); p.renderOrder = -9; p.frustumCulled = false; sc.add(p); var stars = p; }
  const mk = () => { const X = { value: V4() }, dis = { value: 1 }, m = new T.Mesh(new T.BufferGeometry(), mat(S.MESHV, S.MESHF, { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }, { uX: X, uDis: dis })), s = new T.Mesh(m.geometry, mat(S.SHV, S.SHF, { side: T.DoubleSide }, { uX: X, uDis: dis })); m.frustumCulled = s.frustumCulled = false; m.visible = s.visible = false; sc.add(m); sh.add(s); return { m, s, X, dis, d: null }; };
  let A = mk(), B = mk();
  const dg = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(N * k), k); a.setUsage(T.DynamicDrawUsage); dg.setAttribute(n, a); return a; }, a0 = [at('aP0', 3), at('aN0', 3), at('aC0', 4), at('aA0', 2)], a1 = [at('aP1', 3), at('aN1', 3), at('aC1', 4), at('aA1', 2)];
  dg.setAttribute('position', a0[0]); dg.setAttribute('aR', new T.BufferAttribute(new Float32Array(N * 4).map(Math.random), 4));
  const dust = new T.Points(dg, mat(S.DUSTV, S.DUSTF, add, { uX: A.X, uX1: B.X })); dust.renderOrder = 5; dust.frustumCulled = false; sc.add(dust);
  const bg = new T.CylinderGeometry(6.6, .5, 95, 28, 1, true); bg.rotateZ(-Math.PI / 2); bg.translate(47.5, 0, 0); const beam = new T.Mesh(bg, mat(S.BEAMV, S.BEAMF, Object.assign({ side: T.FrontSide }, add))); beam.renderOrder = 6; beam.frustumCulled = false; beam.visible = false; sc.add(beam);
  // geometry arrives from a worker; if that is blocked, it is built here
  const shapes = new Map(), wait = new Map(); let W = null, queue = Promise.resolve();
  try { W = new Worker('models.js'); W.onmessage = e => { const f = wait.get(e.data.key); wait.delete(e.data.key); f(e.data); }; W.onerror = e => { e.preventDefault && e.preventDefault(); W = null; for (const [k, f] of wait) f(null); wait.clear(); }; } catch (e) { W = null; }
  const inline = r => new Promise((ok, no) => { const go = () => setTimeout(() => ok(window.DS_BUILD(r)), 30); if (window.DS_BUILD) return go(); const s = document.createElement('script'); s.src = 'models.js'; s.onload = go; s.onerror = no; document.head.appendChild(s); });
  const geom = o => { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(a, k)); f('position', o.p, 3); f('aN', o.n, 3); f('aC', o.c, 3); f('aM', o.m, 3); f('aA', o.a, 2); o.g = g; return o; };
  function need(r) { if (!shapes.has(r.key)) { const p = queue.then(() => W ? new Promise(ok => { wait.set(r.key, ok); W.postMessage(r); }).then(o => o || inline(r)) : inline(r)).then(geom); queue = p.catch(() => {}); shapes.set(r.key, p); } return shapes.get(r.key); }
  let W0 = 1, H0 = 1, tall = false;
  // stores keep their true compass directions, then are nudged apart so every label can be read
  function layout(d) { const k = tall ? 'pt' : 'pw'; if (d[k]) return d[k]; const st = d.st, mx = Math.cos(41 * Math.PI / 180), P = st.map(s => [s[2] * mx, -s[1]]), lo = [0, 1].map(i => Math.min(...P.map(p => p[i]))), hi = [0, 1].map(i => Math.max(...P.map(p => p[i]))), bx = tall ? [6.6, 11] : [14.5, 8.5], f = [0, 1].map(i => bx[i] / Math.max(hi[i] - lo[i], .01) * 2), q = Math.min(f[0], f[1]) ; const Q = P.map(p => [0, 1].map(i => (p[i] - (lo[i] + hi[i]) / 2) * (q * .45 + f[i] * .55))), md = tall ? 4.2 : Math.min(7, 26 / Math.sqrt(st.length) * .74);
    for (let it = 0; it < 260; it++) for (let i = 0; i < Q.length; i++) { for (let j = 0; j < i; j++) { let x = Q[i][0] - Q[j][0], z = (Q[i][1] - Q[j][1]) * 1.25, l = Math.hypot(x, z) || .01; if (l < md) { const m = (md - l) * .25 / l; Q[i][0] += x * m; Q[j][0] -= x * m; Q[i][1] += z * m * .8; Q[j][1] -= z * m * .8; } } for (const a of [0, 1]) Q[i][a] = Math.max(-bx[a], Math.min(bx[a], Q[i][a])); }
    return d[k] = Q.map((p, i) => ({ p, h: 1.4 + 3.4 * Math.min(st[i][10] > 0 ? st[i][9] / st[i][10] : 0, 1.6) })); }
  const req = (i, v) => { const d = D[i]; return v === 'chart' ? { key: d.id + (tall ? '-t' : '-w'), kind: 'chart', acc: d.acc, n: N, stores: layout(d) } : { key: d.id, kind: d.kind, acc: d.acc, tint: d.tint, n: N, cols: five.map(x => x.acc) }; };
  // ── moving from one shape to the next ──
  let shown = null, morph = 1, token = 0, th = null, mood = 1, busy = false, again = false;
  const look = d => ({ moon: d.moon, acc: lin(d.acc.slice(1)), zen: d.zen, hor: d.hor, sea: d.sea, fill: d.fill, aA: d.aA, aB: d.aB, wx: d.aur, beam: 0 });
  let L0 = look(D[cur]), L1 = L0; const mixA = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  async function show() {
    if (busy) { again = true; return; } busy = true; const i = cur, v = view, r = req(i, v), o = await need(r).catch(() => null);
    if (o && (!shown || shown.key !== r.key)) {
      if (i !== cur || v !== view) { busy = false; return show(); }
      const first = !shown; L0 = first ? look(D[i]) : now(); L1 = look(D[i]); L1.beam = D[i].beam && v === 'emblem' ? 1 : 0;
      const src = [o.P, o.Q, o.C, o.A]; if (first) a0.forEach((a, k) => { if (k === 0) for (let j = 0; j < N; j++) { const g = Math.random() * 6.28, q = 8 + 26 * Math.sqrt(Math.random()); a.array.set([q * Math.cos(g), .2 + Math.random() * .5, q * Math.sin(g)], j * 3); } else a.array.set(src[k]); a.needsUpdate = true; }); else a0.forEach((a, k) => { a.array.set(a1[k].array); a.needsUpdate = true; });
      a1.forEach((a, k) => { a.array.set(src[k]); a.needsUpdate = true; });
      [A, B] = [B, A]; dust.material.uniforms.uX = A.X; dust.material.uniforms.uX1 = B.X; B.m.geometry = B.s.geometry = o.g; B.d = D[i]; B.v = v; morph = calm ? .999 : 0; shown = { key: r.key, i, v }; poses(); cams(); tags(); if (calm) { frame.force = 1; }
    } else if (o) { cams(); }
    busy = false; if (morph >= 1 && again) { again = false; show(); }
  }
  const now = () => { const o = {}; for (const k in L1) o[k] = Array.isArray(L1[k]) ? mixA(L0[k], L1[k], mood) : L0[k] + (L1[k] - L0[k]) * mood; return o; };
  function poses() { const t = U.uT.value; for (const q of [A, B]) { if (!q.d) continue; const d = q.d, ch = q.v === 'chart', x = q.X.value; if (ch) { x.set(0, 0, 0, 0); continue; } const s = calm ? 0 : 1; x.set(d.yaw + s * .05 * Math.sin(t * .21), 0, 0, 0); if (d.kind === 'ship') { x.y = s * .034 * Math.sin(t * .62); x.w = s * .022 * Math.sin(t * .47 + 1); x.z = s * .16 * Math.sin(t * .55) - .1; } if (d.kind === 'crane') { x.y = s * .07 * Math.sin(t * .5); x.z = 0; } if (d.kind === 'command') x.x = .25 + s * .12 * Math.sin(t * .15); } }
  // ── camera ──
  const C = { az: 0, el: .03, r: 40, ty: 8, tx: 0, sx: 0, sy: 0 }, G = Object.assign({}, C), user = { az: 0, el: 0, z: 1, px: 0, py: 0 }, cam = new T.PerspectiveCamera(36, 1, .5, 900); let boot = true;
  function cams() {
    const d = D[cur], ch = shown && shown.v === 'chart', asp = W0 / H0, th2 = Math.tan(18 * Math.PI / 180); user.az = user.el = 0; user.z = 1;
    // the part of the screen the emblem may use, clear of the words
    const box = tall ? (ch ? { x: .5, y: .285, w: .9, h: .40 } : { x: .5, y: .285, w: .98, h: .46 }) : asp < 1.25 ? { x: .5, y: .33, w: .96, h: .56 } : { x: .655, y: .455, w: .66, h: .80 };
    if (ch) { const hw = tall ? 9 : 17.5, hh = tall ? 12.5 : 12; G.el = tall ? .74 : .50; G.r = Math.max(hw / (th2 * asp * box.w), hh * (tall ? .86 : .80) / (th2 * box.h)); G.ty = 1.6; }
    else { G.el = .025; G.r = Math.max(d.fit[0] / (th2 * asp * box.w), d.fit[1] / 2 / (th2 * box.h)) + 3; G.ty = d.cy; }
    G.az = 0; G.sx = box.x - .5; G.sy = box.y - .5; if (boot) { Object.assign(C, G); C.r *= calm ? 1 : 1.5; C.el = calm ? G.el : .16; boot = false; } if (calm) Object.assign(C, G);
  }
  // ── store labels ride on their columns of light ──
  let tg = [];
  function tags() { labels.textContent = ''; tg = []; if (!shown || shown.v !== 'chart') return; const d = D[shown.i], P = layout(d); d.st.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; const q = document.createElement('span'), e = document.createElement('em'); q.textContent = s[0]; e.textContent = s[10] > 0 ? pctText(pc(s[9], s[10])) : '$' + Math.round(s[9]).toLocaleString('en-US'); b.append(q, e); b.addEventListener('click', () => { if (shown.i === 5) return pick(i); store = store === i ? -1 : i; words(); [...labels.children].forEach((c, j) => c.setAttribute('aria-pressed', j === store)); ripple(P[i].p[0], P[i].p[1], 1.1); }); labels.append(b); tg.push({ b, i, p: P[i], w: 0, h: 0 }); }); tg.forEach(t => { t.w = t.b.offsetWidth; t.h = t.b.offsetHeight; }); }
  const tv = V3(); function placeTags() { if (!tg.length) return; const on = morph > .72 && !open; labels.classList.toggle('on', on); const B_ = [], maxY = tall ? $('info').getBoundingClientRect().top - 36 : H0; for (const t of tg) { tv.set(t.p.p[0], t.p.h + .5, t.p.p[1]).applyMatrix4(U.uVP.value); t.x = (tv.x * .5 + .5) * W0; t.y = (.5 - tv.y * .5) * H0 - t.h; } for (const t of tg.slice().sort((a, b) => tall ? a.y - b.y : b.y - a.y)) { let x = Math.max(t.w / 2 + 8, Math.min(W0 - t.w / 2 - 8, t.x)), y = Math.max(t.y, 58); for (let k = 0; k < 30; k++) { const h = B_.find(q => Math.abs(q.x - x) < (q.w + t.w) / 2 + 4 && Math.abs(q.y - y) < t.h + 1); if (!h) break; y = tall ? h.y + t.h + 2 : h.y - t.h - 2; } B_.push({ x, y, w: t.w }); y = Math.min(y, maxY); t.b.style.transform = `translate(${(x - t.w / 2).toFixed(1)}px,${Math.max(y, 54).toFixed(1)}px)`; } }
  // ── size ──
  const caps = small ? [1.5, 1.2, 1, .8, .6] : [1.6, 1.25, 1, .8, .62]; let q = 0, main, mir, mips = [];
  function size() {
    const b = cv.getBoundingClientRect(); W0 = Math.max(b.width, 1); H0 = Math.max(b.height, 1); const was = tall; tall = W0 / H0 < .8; const pr = test && test.pr || Math.min(devicePixelRatio || 1, caps[q]), w = Math.max(2, Math.round(W0 * pr)), h = Math.max(2, Math.round(H0 * pr)); R.setPixelRatio(1); R.setSize(w, h, false);
    [main, mir, ...mips].forEach(t => t && t.dispose()); main = rt(w, h, { depthBuffer: true, samples: 4 }); mir = rt(w >> 1, h >> 1, { depthBuffer: true }); mips = []; for (let i = 1; i < 7; i++) { const a = Math.max(w >> i, 2), c = Math.max(h >> i, 2); mips.push(rt(a, c), rt(a, c)); }
    U.tMir.value = mir.texture; U.uRes.value.set(w, h); U.uAsp.value = w / h; cam.aspect = W0 / H0; cams(); if (was !== tall && shown) { if (shown.v === 'chart') { shown.key = ''; show(); } } tags();
  }
  // ── touch and pointer: drag to orbit, pass over to scatter the dust, tap the water for ripples ──
  const ptr = new Map(), ray = V3(0, 0, -1), aim = V3(0, 0, -1); let hov = 0, last = -9, moved = 0, pin = 0, px0 = 0;
  const cast = e => { const b = cv.getBoundingClientRect(); aim.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, 1).applyMatrix4(U.uInv.value).sub(U.uCam.value).normalize(); last = performance.now(); };
  function ripple(x, z, s) { rip.unshift(rip.pop()); rip[0].set(x, z, U.uT.value, s); }
  cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); moved = 0; px0 = e.clientX; cast(e); ray.copy(aim); });
  cv.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); cast(e); user.px = e.clientX / W0 - .5; user.py = e.clientY / H0 - .5; if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (ptr.size === 2) { p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...ptr.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) user.z = Math.max(.55, Math.min(1.5, user.z * pin / l)); pin = l; moved = 99; return; } moved += Math.abs(dx) + Math.abs(dy); user.az -= dx * .0052; user.el = Math.max(-.02, Math.min(.85, user.el + dy * .0036)); p[0] = e.clientX; p[1] = e.clientY; });
  const up = e => { if (!ptr.delete(e.pointerId)) return; pin = 0; if (e.type === 'pointerup' && moved < 8 && aim.y < -.004) { const c = U.uCam.value, t = -c.y / aim.y; if (t < 260) ripple(c.x + aim.x * t, c.z + aim.z * t, 1.2); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); user.z = Math.max(.55, Math.min(1.5, user.z * Math.exp(e.deltaY * .0009))); }, { passive: false });
  // ── one frame ──
  let t0 = 0, acc = 0, cnt = 0, fr = 0, burstTo = 0, started = 0; const ls = new T.OrthographicCamera(-15, 15, 15, -15, 1, 90), pv = new T.Matrix4(), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  function frame(ms) {
    if (!test) requestAnimationFrame(frame); if (document.hidden && !test) { t0 = ms; return; } let dt = Math.min((ms - t0) / 1000 || 0, .05); t0 = ms; if (test && test.dt) dt = test.dt;
    if (calm && !frame.force && !ptr.size && performance.now() - last > 400 && U.uBurst.value === burstTo && fr > 3) return; frame.force = 0;
    const u = U, t = u.uT.value += calm ? dt * .0 : dt; fr++;
    if (!test) { acc += dt; if (++cnt === 45) { const f = acc / cnt; acc = cnt = 0; if (f > 1 / 34 && q < caps.length - 1 && fr > 90) { q++; size(); } } }
    if (morph < 1) { morph = Math.min(1, morph + dt / 2.7); if (morph >= 1) { A.m.visible = A.s.visible = false; if (again) { again = false; show(); } } } mood = morph * morph * (3 - 2 * morph);
    const st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    u.uMorph.value = morph; u.uBurst.value = calm ? burstTo : Math.abs(burstTo - u.uBurst.value) < .004 ? burstTo : burstTo > u.uBurst.value ? Math.min(1, u.uBurst.value + dt * (.35 + u.uBurst.value * 1.5)) : ease(u.uBurst.value, 0, 2.6, dt);
    const bd = Math.min(1, u.uBurst.value * 1.5); A.dis.value = Math.max(st(0, .42, morph), bd); B.dis.value = Math.max(1 - st(.56, .98, morph), bd); for (const k of [A, B]) k.m.visible = k.s.visible = !!k.d && k.dis.value < .999 && (k === B || morph < 1);
    const l = now(), s3 = (k, a) => u[k].value.set(a[0], a[1], a[2]); u.uMoonC.value.set(...l.moon).multiplyScalar(1.15); s3('uAcc', l.acc); s3('uZen', l.zen); s3('uHor', l.hor); s3('uSea', l.sea); u.uFillC.value.set(...l.fill).multiplyScalar(.92); s3('uAurA', l.aA); s3('uAurB', l.aB); u.uWx.value.set(l.wx[0], l.wx[1]); u.uBeam.value = l.beam * (1 - bd); beam.visible = u.uBeam.value > .01; u.uA.value = calm ? 2.6 : t * .42 + 2.2;
    u.uIn.value = started ? Math.min(1, u.uIn.value + (calm ? 1 : dt / 1.6)) : 0; u.uLive.value = u.uIn.value; u.uGlow.value = 1 - bd * .6; poses();
    // camera
    for (const k in G) C[k] = ease(C[k], G[k], k === 'el' || k === 'r' ? 1.5 : 2, dt); user.saz = ease(user.saz || 0, user.az, 7, dt); user.sel = ease(user.sel || 0, user.el, 7, dt); user.sz = ease(user.sz || 1, user.z, 6, dt); user.sx = ease(user.sx || 0, user.px, 2, dt); user.sy = ease(user.sy || 0, user.py, 2, dt);
    const br = u.uBurst.value, az = C.az + user.saz - user.sx * .10 + (calm ? 0 : .025 * Math.sin(t * .13)), el = Math.max(.012, Math.min(1.35, C.el + user.sel + user.sy * .03)), r = C.r * user.sz * (1 - .42 * br * br), cy = C.ty + r * Math.sin(el); u.uCam.value.set(r * Math.cos(el) * Math.sin(az), Math.max(cy - (G.el < .1 ? C.ty * .52 : 0), 1.1), r * Math.cos(el) * Math.cos(az));
    cam.position.copy(u.uCam.value); cam.lookAt(0, C.ty, 0); cam.setViewOffset(W0, H0, -C.sx * W0, -C.sy * H0, W0, H0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); u.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uInv.value.copy(u.uVP.value).invert();
    u.uPix.value = 2 * Math.tan(18 * Math.PI / 180) / u.uRes.value.y; u.uPx.value = u.uRes.value.y / (2 * Math.tan(18 * Math.PI / 180)) ; u.uCtr.value.set(.5 + C.sx, .5 - C.sy);
    ray.lerp(aim, 1 - Math.exp(-9 * dt)).normalize(); hov = ease(hov, performance.now() - last < 900 && !open && shown && shown.v === 'emblem' ? 1 : 0, 3.2, dt); u.uRay.value.copy(ray); u.uHov.value = test ? test.hov || 0 : hov; if (test && test.ray) u.uRay.value.copy(tv.set(...test.ray).applyMatrix4(u.uInv.value).sub(u.uCam.value).normalize());
    // light's point of view
    const w = G.el > .1 ? 21 : 16; ls.left = -w; ls.right = w; ls.top = w; ls.bottom = -w; ls.updateProjectionMatrix(); ls.position.copy(u.uFill.value).multiplyScalar(45).add(tv.set(0, 9, 0)); ls.lookAt(0, 9, 0); ls.updateMatrixWorld(); u.uLP.value.multiplyMatrices(ls.projectionMatrix, ls.matrixWorldInverse);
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
  world = { sc, mFin, mDown, show, burst: x => { burstTo = x; frame.force = 1; last = performance.now(); }, frame, ripple, U, C, G, user };
  show().then(() => { started = 1; root.classList.add('live'); frame.force = 1; D.forEach((d, i) => { if (i !== cur) setTimeout(() => need(req(i, 'emblem')), 400 + i * 250); }); });
  if (!test) requestAnimationFrame(frame); window.DS = { world, pick, D };
}
try { start(); } catch (e) { root.classList.add('nogl'); console.warn('3D view unavailable:', e.message); }
}
