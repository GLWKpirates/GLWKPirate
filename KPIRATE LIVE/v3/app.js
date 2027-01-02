// KPIrates V3. One file, three parts: live numbers, page logic, and the small engine that draws tpl.js.
// Numbers come from the site's own functions. Nothing here holds a passcode, a private link, or a seller's name.
(() => {
'use strict';
/* ==================== live numbers ==================== */
const CIN = { name: 'KPIrates', brand: ['KPI', 'rates'], faceoff: { title: 'KPIrates Face-Off', cup: 'Armada Cup', feed: 'cinlive' }, ORD: [6, 5, 1, 0, 7, 3, 2, 4], ABC: [5, 7, 3, 6, 2, 1, 4, 0],
  NUM: ['319', '501', '327', '325', '317', '502', '401', '1163'], NAMES: ['Sycamore', 'Newport', 'Lebanon', 'Harrison', 'Piqua', 'Ft. Wright', 'Lawrenceburg', 'Hamilton'],
  pics: [['./img/flagship.jpg', 'A tall ship with cobalt sails on a sunrise sea', '76% 32%', '#2B4BD8'], ['./img/fleet.jpg', 'Eight tall ships sailing together, one for each store', '50% 42%', '#0A6FC2']] };
let PAGE = '#F2F5FC', TRACK = '#3A4678', KEY = 'cincinnati', DC = CIN, NUM = CIN.NUM, NAMES = CIN.NAMES, ORD = CIN.ORD, ABC = CIN.ABC, LOOK = {};
const at = (n) => NUM.indexOf(String(n)), cin = () => KEY === 'cincinnati';
const CLOSED = { '2026-12-25': 1, '2027-12-25': 1 };
const utc = (d) => { const p = d.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); };
const say = (d, o) => utc(d).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
const addDay = (d, n) => { const x = utc(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const gap = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const nice = (d) => say(d, { weekday: 'short', month: 'short', day: 'numeric' });
const clock = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
const etNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
const isoOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// Everything the pages read. Each load*() below refills its own part, so one feed failing leaves the rest alone.
let S, DAY, DLEFT, WHEN, READY, BAD, NOGOAL, APO, OPPS, GREEN, AIAS, HG, HIST, STREAK, BELT, TOP3, SINCE, STREAKROWS, RISK, SNAP, REPS, CESUB, ROSTER, SHOW;
let COACH, COACHAT, BOUNTY, UKG, DAYS, CLOSE, SCAN, MERCH, TICKETS, COPS, OPSLAST, LIVE, PAST;
function blank() {
  const each = (f) => NUM.map(f);
  S = NAMES.map((n) => ({ n, m: '', g: [0, 0, 0, 0, 0], t: [0, 0, 0, 0, 0, 0], d: [0, 0, 0, 0, 0, 0], guests: 0, last: [0, 0, 0] }));
  DAY = ''; DLEFT = 1; WHEN = 'Loading live numbers'; READY = BAD = NOGOAL = false;
  [APO, OPPS, GREEN, HG, AIAS] = [0, 1, 2, 3, 4].map(() => each(() => 0)); HIST = each(() => []); STREAK = each(() => [[0, '', 0], [0, '', 0], [0, '', 0], '', '']);
  BELT = []; TOP3 = []; SINCE = []; STREAKROWS = []; RISK = []; SNAP = ''; REPS = []; CESUB = ''; ROSTER = {}; SHOW = {};
  COACH = null; COACHAT = ''; BOUNTY = []; UKG = null; DAYS = []; CLOSE = each(() => ''); SCAN = each(() => ''); MERCH = []; TICKETS = []; COPS = []; OPSLAST = ''; LIVE = null; PAST = null;
}
/* A viewer can pick their own color outside Cincinnati. It is kept on their device only. From the one picked color come the
   dark panels, page tint and quiet bars; a color too light for white text is darkened until it reads. */
const COLORS = [['Green', '#0A6B47'], ['Teal', '#0B6A70'], ['Lake blue', '#0A668F'], ['Royal blue', '#1F4FD8'], ['Purple', '#6B2FA0'], ['Pink', '#B0186A'], ['Burgundy', '#98224A'], ['Rust', '#A33A12'], ['Bronze', '#7A5210'], ['Slate', '#455068']];
const MYCOLOR = { mem: {}, get(k) { let c = this.mem[k]; if (c === undefined) { try { c = localStorage.getItem('v3-color-' + k) || ''; } catch (e) { c = ''; } } return /^#[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : ''; }, set(k, c) { this.mem[k] = c; try { c ? localStorage.setItem('v3-color-' + k, c) : localStorage.removeItem('v3-color-' + k); } catch (e) {} } };
const rgbOf = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255), onWhite = (x) => { const [r, g, b] = rgbOf(x).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05); };
const hsl = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = s / 100 * Math.min(l / 100, 1 - l / 100); return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return ('#' + f(0) + f(8) + f(4)).toUpperCase(); };
function scheme(x) {
  const [r, g, b] = rgbOf(x), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2, sat = d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, h = !d ? 0 : ((hi === r ? (g - b) / d : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  let main = x.toUpperCase(), L = l * 100; while (onWhite(main) < 6 && L > 5) main = hsl(h, Math.min(sat, 88), L -= 1);
  return [hsl(h, Math.min(sat, 52), 11), main, hsl(h, Math.min(sat, 45), 96), hsl(h, Math.min(sat, 36), 84)];
}
function palette() {
  // Panels, buttons and links take the district's own colors; outside Cincinnati every KPI shares one color.
  const [navy, pri, page, off] = DC.colors || ['#0A1033', '#1F3BFF', '#F2F5FC'];
  try { const r = document.documentElement.style; r.setProperty('--navy', navy); r.setProperty('--pri', pri); r.setProperty('--edge', cin() ? '#5B6899' : 'rgba(255,255,255,.38)'); document.querySelector('meta[name=theme-color]').content = navy; } catch (e) {}
  PAGE = page; TRACK = cin() ? '#3A4678' : 'rgba(255,255,255,.2)'; KCOL.forEach((c, k) => { COL[k] = cin() ? c : pri; });
  LOOK = {}; if (!cin()) DC.NAMES.forEach((n) => { LOOK[n] = { page, hero: pri, dark: navy, bar: pri, off }; });
}
function recolor(c) { if (cin()) return; MYCOLOR.set(KEY, c); DC.colors = c ? scheme(c) : window.V3_D[KEY].colors; palette(); app.paint(); }
function setDistrict(k) {
  KEY = window.V3_D && window.V3_D[k] ? k : 'cincinnati'; LOOK = {};
  if (cin()) DC = CIN;
  else {
    const q = window.V3_D[KEY], ord = q.stores.map((_, i) => i), mine = MYCOLOR.get(KEY), colors = mine ? scheme(mine) : q.colors;
    DC = { ...q, colors, own: q.colors[1], ORD: ord, ABC: ord, NUM: q.stores.map((x) => x[0]), NAMES: q.stores.map((x) => x[1]), pics: null };
  }
  palette();
  NUM = DC.NUM; NAMES = DC.NAMES; ORD = DC.ORD; ABC = DC.ABC; blank();
  TABS = ALLTABS.filter((t) => cin() || !(/^(coach|ukg|gm)$/.test(t[0]) || (t[0] === 'live' && !DC.faceoff)));
  if (DC.faceoff && DC.faceoff.page) TABS = [...TABS, ['faceoff', 'Face-Off', 'M4 4l12 12M4 4v3l9.5 9.5M4 4h3l9.5 9.5M13 19l6-6M16 16l4 4M20 4L8 16M20 4v3l-4 4M20 4h-3l-4 4M11 19l-6-6M8 16l-4 4', DC.faceoff.page]]; // its own password page
  TABS = [...TABS, GIFT];
  try { document.title = cin() ? 'KPIrates' : DC.name + ' | KPIrates'; } catch (e) {}
}
// The back of a month card: who pulls that KPI up and who pulls it down. At 100% or better always counts as helping,
// even when the group as a whole is higher. D and every r are ratios to goal; each row has n, r, of and open.
function sides(D, L, o) {
  L = L.filter((x) => isFinite(x.r)); const cut = (r) => Math.round(r * 1000), top = Math.max(1.2, D || 0, ...L.map((x) => x.r)), good = (x) => cut(x.r) >= cut(D) || cut(x.r) >= 1000, has = isFinite(D) && L.length > 0;
  const row = (x) => ({ ...x, p: o.pct(x.r), w: x.r / top * 100 + '%' }), up = has ? L.filter(good).sort((a, b) => b.r - a.r).map(row) : [], down = has ? L.filter((x) => !good(x)).sort((a, b) => a.r - b.r).map(row) : [];
  return { ...o, up, down, upN: up.length, downN: down.length, up0: !up.length, down0: !down.length, has, none: !has, mark: (D || 0) / top * 100 + '%', track: 'rgba(255,255,255,.2)' };
}
const NOMO = { up: [], down: [] };
function monthSides(k, open) { // one district's stores
  if (k < 0) return NOMO;
  const ratio = (i) => goalOf(i, k) > 0 ? Math.round(monthOf(i, k) * 100) / 100 / goalOf(i, k) : NaN;
  return sides(ratio(-1), ORD.map((i) => ({ n: S[i].n, r: ratio(i), of: month(i)[k].of, open: () => open(i) })), { pct, upT: 'At 100% or above the district', downT: 'Below the district', foot: "The gold mark is the district's " + pct(ratio(-1)) + '. Tap a store to open its page.', who: 'No stores',
    noneT: 'Store goals for ' + (DAY ? say(DAY, { month: 'long' }) : 'this month') + " aren't loaded yet, so there is nothing to compare.", sub: 'district, on track for the month (' + month(-1)[k].of + ')' });
}
function marketSides(k, open) { // the market's districts, for Command Center
  if (k < 0) return NOMO;
  const c = CK[k], D = cpaced(-1, c), of = (a) => cval(k, a[0]) + ' of ' + cval(k, a[1]), sum = [0, 1].map((t) => csum(CC.m, (m) => m[c][t]));
  return sides(D == null ? NaN : D / 100, CC.m.map((m, i) => ({ n: CD[i][0].replace('Cincinnati KPIrates', 'Cincinnati'), r: m[c][2] > 0 ? m[c][2] / 100 : NaN, of: of(m[c]), open: () => open(i) })), { pct: (r) => cpc(r * 100), upT: 'At 100% or above the market', downT: 'Below the market', foot: "The gold mark is the market's " + cpc(D) + '. Tap a district to open it.', who: 'No districts',
    noneT: "The month's % to goal hasn't posted yet, so there is nothing to compare.", sub: 'market, on track for the month (' + of(sum) + ')' });
}
const NOCC = { s: [], m: [], n: [], risk: [], tot: [0, 0, 0, 0, 0], snap: '', today: '', left: 1, at: null };
// Command Center's missed AIA and weekly HTP: the district pages' own feeds side by side, so the two always agree.
let FIELD = null, FIELDBAD = false;
function takeField(main, reps, ops) {
  const show = (ops && ops.show) || {}, nm = (n) => show[key(n)] || n, coach = ops && ops.coach, D = [CIN.ORD.map((i) => [CIN.NUM[i], CIN.NAMES[i]]), ...['kpod-goats', 'michiana', 'sw-michigan', 'toledo'].map((k) => window.V3_D[k].stores)];
  const L = D.flatMap((l, d) => l.map(([num, name]) => {
    const boss = ((CC.s.find((x) => x[2] === d && x[0].toLowerCase().replace(/[^a-z]/g, '') === name.toLowerCase().replace(/[^a-z]/g, '')) || [])[1] || '').replace(/^Open$/, ''), R = ((reps[d] || {}).reps || []).filter((r) => String(r.store) === num), c = d === 0 && coach && D[0].every((x) => coach[x[0]]) ? coach[num] : null;
    return { d, n: name, m: boss, q: c ? c[1] + 1 : R.length ? R.length + (boss && !R.some((r) => key(nm(r.name)) === key(boss)) ? 1 : 0) : 0, h: main[d].rows.filter((r) => String(r[1]) === num && !CLOSED[r[0]]).map((r) => [r[0], r[9], r[10], r[13] + (r[15] || 0)]) };
  }));
  FIELD = { day: main.reduce((m, v) => v.today > m ? v.today : m, ''), s: L };
}
let CC = NOCC, OPS = [], OPSWAIT = true, CCBAD = false, GMLINKS = [];
const FAIL = {};

const get = (u, o) => fetch('/.netlify/functions/' + u, { cache: 'no-store', ...o }).then((r) => r.ok ? r.json() : null).catch(() => null);
const post = (u, b) => fetch('/.netlify/functions/' + u, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => ({ s: r.status, b: await r.json().catch(() => ({})) })).catch(() => ({ s: 0, b: {} }));

function takeMain(v) {
  if (!v || !v.today || !v.rows || !v.rows.length) return false;
  DAY = v.today; DLEFT = Math.max(1, v.daysLeft || 1);
  const month = DAY.slice(0, 7), by = {};
  v.rows.forEach((r) => { (by[r[1]] = by[r[1]] || {})[r[0]] = r; });
  NUM.forEach((n, i) => {
    const q = v.stores[n] || {}, g = q.goals, m = q.mtd || [0, 0, 0, 0, 0, 0], r = (by[n] || {})[DAY], s = S[i];
    s.g = g ? [g[4], g[0], g[2], g[1], g[3]] : [0, 0, 0, 0, 0];
    s.d = r ? [r[3], r[6], r[8], r[9] + (r[16] || 0), r[12], r[13]] : [0, 0, 0, 0, 0, 0];
    s.t = [m[4], m[0], m[1], m[2], m[3], m[5]].map((x, k) => Math.round((x + s.d[k]) * 100) / 100);
    if (!cin()) HG[i] = g && g[5] > 0 ? g[5] : 0;
    s.guests = r ? r[2] : 0; OPPS[i] = r ? r[5] : 0; GREEN[i] = r ? r[10] : 0; AIAS[i] = r ? r[9] : 0; // close rate is AIA only; s.d[3] also has fiber and TV
    s.last = (q.last || [DAY, DAY, DAY]).map((d) => Math.max(0, gap(d, DAY)));
    // [day, guests, revenue, opps, PPV, upgrades, AIA, AIA green, accessories, HTP, late PPV, late HTP]
    HIST[i] = Object.keys(by[n] || {}).sort().filter((d) => !CLOSED[d]).map((d) => { const x = by[n][d]; return [d, x[2], x[3], x[5], x[6], x[8], x[9], x[10], x[12], x[13], x[14] || 0, x[15] || 0]; });
    STREAK[i] = streak(HIST[i], month);
  });
  NOGOAL = S.some((s) => !(s.g[0] > 0));
  const et = etNow(); if (et.getHours() < 9) et.setDate(et.getDate() - 1);
  WHEN = say(DAY, { weekday: 'long', month: 'short', day: 'numeric' }) + (DAY < isoOf(et) ? ', final numbers' : v.pulledAt ? ', updated ' + clock(v.pulledAt) : '');
  return true;
}
// A day without a sale ends a streak once the next morning's numbers confirm it, so a zero today is still pending.
function streak(h, month) {
  const sold = [(r) => r[4] >= 1 || r[10] > 0, (r) => r[6] >= 1, (r) => r[9] >= 1 || r[11] > 0], yest = addDay(DAY, -1), m = h.filter((r) => r[0].slice(0, 7) === month);
  const out = sold.map((f) => {
    let i = h.length - 1, cur = 0, since = '', best = 0, run = 0;
    while (i >= 0 && h[i][0] > yest && !f(h[i])) i--;
    for (; i >= 0 && f(h[i]); i--) { cur++; since = h[i][0]; }
    m.forEach((r) => { run = f(r) ? run + 1 : 0; best = Math.max(best, run); });
    return [cur, since ? md(since) : '', Math.max(best, cur)];
  });
  const b = m.reduce((a, r) => !a || r[2] > a[2] ? r : a, null);
  return [...out, b ? usd(b[2]) : '—', b ? dow(b[0]) + ' ' + md(b[0]) : ''];
}
function takeReps(v) {
  if (!v || !v.reps) return;
  const tr = v.trend || 1; ROSTER = {};
  v.reps.forEach((r) => { const i = at(r.store); if (i < 0) return; ROSTER[key(r.name)] = ROSTER[key(called(r.name))] = [i, r.role]; if (r.role === 'SM' && !S[i].m) S[i].m = called(r.name); });
  REPS = v.reps.filter((r) => at(r.store) >= 0).map((r) => { const p = r.pct, a = r.act, g = r.goal, q = r.q, z = (x) => x || 0;
    return [called(r.name), at(r.store), r.summit, [p.nv, p.int, p.ups, p.acc, g.rev ? z(a.rev) / g.rev * tr : null, p.cru], [z(a.nv), z(a.int), z(a.ups), z(a.acc), z(a.rev), z(a.cru) + z(a.fn)], [z(g.nv), z(g.int), z(g.ups), z(g.acc), z(g.rev), z(g.cru)], [q.csat, q.nextup, q.extra, q.pahtp, r.qual], [z(a.htp), z(a.pa4), z(a.aia)]]; });
  CESUB = v.month + ', trending to month-end, through ' + v.month.slice(0, 3) + ' ' + v.dataThrough;
}
// Names the workbook's Manager_Overrides tab says to show differently.
const called = (n) => SHOW[key(n)] || n;
const key = (n) => String(n).toLowerCase().replace(/\s+/g, ' ').trim();
function takeRisk(v) {
  if (!v || !v.act) return;
  SNAP = v.snap || '';
  RISK = v.act.map(([n, store, nv, net]) => { const q = /#(\d+)/.exec(store || ''), i = q ? at(q[1]) : -1; if (i < 0) return null;
    const min = (v.vmin || {})[n] || 7, need = [nv < min ? min - nv + ' new voice' : '', net < 1 ? '1 internet' : ''].filter(Boolean), bad = need.length > 0;
    return { n: called(n), raw: n, at: i, s: S[i].n, v: nv, min, i: net, bad, one: nv >= min && net < 1, st: bad ? 'Needs ' + need.join(' + ') : 'On track', sc: bad ? BAD_ : OK }; }).filter(Boolean)
    .sort((a, b) => b.bad - a.bad || (a.v + a.i) - (b.v + b.i) || a.n.localeCompare(b.n));
}
function takeOps(v) {
  if (!v) return;
  if (v.show) { SHOW = v.show; REPS.forEach((r) => { r[0] = called(r[0]); }); RISK.forEach((r) => { r.n = called(r.raw); }); }
  Object.entries(v.sm || {}).forEach(([n, m]) => { if (m && at(n) >= 0) S[at(n)].m = m; });
  COPS = v.ops || [];
  if (v.dates && v.dates.length) {
    DAYS = v.dates.map((d) => say(d, { weekday: 'short' }) + ' ' + md(d)); OPSLAST = v.dates[v.dates.length - 1];
    CLOSE = NUM.map((n) => ((v.close || {})[n] || v.dates.map(() => null)).map((x) => x == null ? '-' : x ? 'o' : 'x').join(''));
    SCAN = NUM.map((n) => ((v.scans || {})[n] || v.dates.map(() => '')).map((x) => { const u = String(x).toUpperCase(); return !u || u === '#REF!' ? '-' : u === 'COUNTED' || u === 'ADJUSTED' ? 'o' : /^(COUNTING|CANCELL?ED|ADJUSTMENT PENDING)$/.test(u) ? 'w' : 'x'; }).join(''));
  }
  MERCH = ORD.filter((i) => (v.merch || {})[NUM[i]]).map((i) => { const [p, d] = v.merch[NUM[i]]; return { n: S[i].n, v: isNaN(p) || p === '' ? p || '—' : p + '%', d, c: +p >= 90 ? OK : BAD_, bad: +p < 90 }; });
  TICKETS = (v.facilities || []).filter((x) => at(x[0]) >= 0).map((x) => ({ n: NAMES[at(x[0])], t: x[1], s: x[2], d: String(x[3]).replace('Requested ', '') }));
  if (v.coach && NUM.every((n) => v.coach[n])) { COACH = NUM.map((n) => v.coach[n]); COACHAT = v.coachUpdated || ''; }
  // HTP goals are shared out by headcount, as in the current app; the district number itself never shows.
  if (cin() && COACH) { const h = COACH.map((c) => c[1] + 1), tot = h.reduce((a, b) => a + b, 0); HG = h.map((x) => 65 * x / tot); }
  if (v.bounty && v.bounty.length) { BOUNTY = v.bounty; BOUNTY.out = v.bountyExported || ''; }
}
function takeUkg() {
  if (!BOUNTY.length) { UKG = null; return; }
  const last = BOUNTY.reduce((m, r) => r[3] > m ? r[3] : m, ''), kind = (c) => /district manager/i.test(c) ? 2 : /store manager/i.test(c) ? 1 : 0;
  const wk = BOUNTY.filter((r) => r[3] === last).map((r) => { const q = ROSTER[key(r[0])]; return { n: called(r[0]), at: q ? q[0] : -1, k: kind(r[1]), ok: r[2] >= 100, p: r[2] }; }).filter((p) => p.at >= 0 || p.k === 2 || !REPS.length);
  let due = last ? addDay(last, 1) : ''; while (due && utc(due).getUTCDay() !== 3) due = addDay(due, 1);
  const no = /(\d{3,4})\s*$/.exec((BOUNTY.find((r) => r[3] === last) || [])[1] || '');
  UKG = { wk, due, no: no ? no[1] : '', out: BOUNTY.out };
}
function takePast(v) { if (v && v.months) PAST = v.months; }
function takeLive(v) { if (v && v.hist) LIVE = scores(v); }

/* Face-Off scoring: the same rules as the Live Scores page, so records always agree. */
function scores(D) {
  const ST = [['ppv', 'New Voice (PPV)'], ['aia_submits', cin() ? 'Internet (AIA)' : 'Internet'], ['upg', 'Upgrades (UPG)'], ['acc_sale_price', 'Accessories (ACCY)', 1], ['total_rev', 'Revenue', 1], ['htp', 'HTP']];
  const PC = [['ppv', 'New Voice (PPV)', 'voice_goal'], ['aia_submits', cin() ? 'Internet (AIA)' : 'Internet', 'internet_goal'], ['acc_sale_price', 'Accessories (ACCY)', 'accy_goal', 1], ['upg', 'Upgrades (UPG)', 'ups_data_goal']];
  const SN = (n) => NAMES[at(n)] || n, name = (n, day) => (S[at(n)] || {}).m || '';
  const rows = (d) => { const o = {}; (D.rows || []).forEach((r) => { if (r.business_date !== d) return; const x = { ...r }; for (const k in x) if (!/^(store_num|manager_name|pulled_at|business_date)$/.test(k)) x[k] = Number(x[k] || 0); x.upg = x.ups + x.data; x.g = (D.goals || []).find((g) => g.store_num === x.store_num && g.goal_month === d.slice(0, 8) + '01'); o[x.store_num] = x; }); return o; };
  const duel = (a, b, d, md_, day) => {
    const A = day[a], B = day[b]; if (!A || !B) return null;
    const dim = new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate(), s = { a: 0, b: 0, r: [] };
    const win = (n, x, y, la, lb) => { let w = ''; if (x === 0 && y === 0) w = 'void'; else if (Math.abs(x - y) < 1e-9) { s.a += 0.5; s.b += 0.5; w = 'tie'; } else if (x > y) { s.a++; w = 'a'; } else { s.b++; w = 'b'; } s.r.push({ n: n + (w === 'tie' ? ', tied' : w === 'void' ? ', no score' : ''), la, lb, ac: w === 'a' ? '#FFCE4A' : '#FFFFFF', bc: w === 'b' ? '#FFCE4A' : '#FFFFFF' }); };
    if (md_ === 'pace' && A.g && B.g) {
      let ta = 0, tb = 0; const dg = (r, k, m) => { const v = Number(r.g[k]) / dim; return m ? Math.round(v) : Math.max(1, Math.round(v)); };
      PC.forEach(([k, n, gk, m]) => { const ga = dg(A, gk, m), gb = dg(B, gk, m), x = A[k] / ga, y = B[k] / gb, l = (v, g, p) => (m ? usd(v) + ' of ' + usd(g) : v + ' of ' + g) + ', ' + Math.round(p * 100) + '%'; ta += x; tb += y; win(n, x, y, l(A[k], ga, x), l(B[k], gb, y)); });
      [['ppv_cr', 'PPV close rate'], ['aia_close_rate', 'AIA close rate']].forEach(([k, n]) => win('Bonus: ' + n, A[k], B[k], p1(A[k]), p1(B[k])));
      s.lead = s.a > s.b ? 'a' : s.b > s.a ? 'b' : ta > tb ? 'a' : tb > ta ? 'b' : '';
    } else { ST.forEach(([k, n, m]) => { const x = A[k] || 0, y = B[k] || 0, f = (v) => m ? usd(v) : String(Math.round(v)); win(n, x, y, f(x), f(y)); }); s.lead = s.a > s.b ? 'a' : s.b > s.a ? 'b' : A.total_rev > B.total_rev ? 'a' : B.total_rev > A.total_rev ? 'b' : ''; }
    return s;
  };
  const who = (s, a, b, day) => s ? s.lead === 'b' ? b : a : day[a] ? a : day[b] ? b : '';
  const rounds = (C, each) => { let pairs = [[0, 1], [2, 3], [4, 5], [6, 7]].map(([i, j]) => [C.slots[i], C.slots[j]]); for (let k = 0; k < 3; k++) { const fo = C.force && C.force[String(k)]; if (fo && fo.length) { pairs = []; for (let i = 0; i + 1 < fo.length; i += 2) pairs.push([fo[i], fo[i + 1]]); } const W = each(k, pairs); if (!W) break; pairs = k === 0 ? [[W[0], W[1]], [W[2], W[3]]] : [[W[0], W[1]]]; } };
  // records
  const R = {}; NUM.forEach((n) => { R[n] = { w: 0, l: 0, t: 0, Duels: [0, 0, 0], '1-Shot': [0, 0, 0], Cup: [0, 0, 0] }; });
  const add = (w, l, k, tie) => { if (!R[w] || !R[l]) return; if (tie) { R[w].t++; R[l].t++; R[w][k][2]++; R[l][k][2]++; } else { R[w].w++; R[l].l++; R[w][k][0]++; R[l][k][1]++; } };
  (D.hist.duels || []).forEach((x) => { if (!x.a || !x.b || !(x.final || x.date < D.today)) return; let w = x.final ? x.winner : ''; if (!x.final) { const s = duel(x.a, x.b, x.date, D.mode, rows(x.date)); if (!s) return; w = s.lead === 'a' ? x.a : s.lead === 'b' ? x.b : ''; } if (w) add(w, w === x.a ? x.b : x.a, 'Duels'); else add(x.a, x.b, 'Duels', true); });
  (D.hist.oneshots || []).forEach((O) => { if (!(O.done || O.date < D.today)) return; const day = rows(O.date); for (let i = 0; i < 4; i++) { const a = O.slots[2 * i], b = O.slots[2 * i + 1], w = who(duel(a, b, O.date, O.mode || 'pace', day), a, b, day); if (w) add(w, w === a ? b : a, '1-Shot'); } });
  (D.hist.cups || []).forEach((C) => rounds(C, (k, pairs) => { const d = C.dates[k]; if (!((C.done || [])[k] || d < D.today)) return null; const day = rows(d); return pairs.map(([a, b]) => { if (!a || !b) return ''; const w = who(duel(a, b, d, C.mode || 'pace', day), a, b, day); if (w) add(w, w === a ? b : a, 'Cup'); return w; }); }));
  const rec = (x) => x[0] + '-' + x[1] + (x[2] ? '-' + x[2] : ''), wl = (n) => R[n] ? rec([R[n].w, R[n].l, R[n].t]) : '';
  const list = NUM.filter((n) => R[n].w + R[n].l + R[n].t).sort((a, b) => (R[b].w - R[b].l) - (R[a].w - R[a].l) || R[b].w - R[a].w || SN(a).localeCompare(SN(b)));
  const duels = list.map((n, i) => ({ p: i + 1, n: SN(n), r: wl(n), s: ['Duels', '1-Shot', 'Cup'].filter((k) => R[n][k].some(Boolean)).map((k) => k + ' ' + rec(R[n][k])).join(', '), bg: ['#FFB800', '#C9D2EA', '#F0A97E'][i] || '#F2F5FC' }));
  // what's on now
  const games = [], state = (d, fin) => fin || d < D.today ? 'Final' : d > D.today ? 'Up next' : 'Live';
  const card = (t, d, st, p, m) => games.push({ t, p, m, chip: st + ', ' + nice(d), cb: st === 'Live' ? '#00705F' : st === 'Final' ? '#0A1033' : '#FFF0C7', cf: st === 'Up next' ? '#6B4600' : '#FFFFFF' });
  const match = (a, b, s, w, day, full) => ({ a: a ? SN(a) : 'To be decided', b: b ? SN(b) : 'To be decided', am: a ? [name(a), wl(a)].filter(Boolean).join(', ') : '', bm: b ? [name(b), wl(b)].filter(Boolean).join(', ') : '', s: s ? s.a + ' – ' + s.b : 'vs', ac: w && w === a ? '#FFCE4A' : '#FFFFFF', bc: w && w === b ? '#FFCE4A' : '#FFFFFF', r: s && full ? s.r : [] });
  if (D.duel && D.duel.a) { const x = D.duel, day = rows(x.date), s = duel(x.a, x.b, x.date, D.mode, day), st = state(x.date, x.final), w = st === 'Final' ? x.winner || who(s, x.a, x.b, day) : ''; card('Duel of the day', x.date, st, s ? w ? SN(w) + ' took it.' : 'Gold shows who leads each round.' : "Scoring starts with the day's first real-time pull.", [match(x.a, x.b, s, w, day, true)]); }
  if (D.oneshot) { const O = D.oneshot, day = rows(O.date), st = state(O.date, O.done); card('1-Shot', O.date, st, 'Four duels, one day.', [0, 1, 2, 3].map((i) => { const a = O.slots[2 * i], b = O.slots[2 * i + 1], s = duel(a, b, O.date, O.mode || 'pace', day); return match(a, b, s, st === 'Final' ? who(s, a, b, day) : '', day); })); }
  if (D.cup) rounds(D.cup, (k, pairs) => { const C = D.cup, d = C.dates[k], st = state(d, (C.done || [])[k]), day = rows(d), W = []; card(DC.faceoff.cup + ': ' + ['Quarterfinals', 'Semifinals', 'Championship'][k], d, st, k === 2 && st === 'Final' ? 'Champion crowned.' : '% of each store\'s own daily goal.', pairs.map(([a, b]) => { const s = a && b ? duel(a, b, d, C.mode || 'pace', day) : null, w = st === 'Final' && a && b ? who(s, a, b, day) : ''; W.push(w); return match(a, b, s, w, day); })); return W; });
  if (D.battle) { const B = D.battle, sunk = B.ships.filter((x) => x.sunk).length, hit = B.shots.filter((x) => x.h).length, ready = Object.values(B.earn).reduce((t, e) => t + (e.left || 0), 0), st = B.start > D.today ? 'Up next' : 'Live'; card('Battleship Week', B.start, st, sunk + ' of ' + B.ships.length + ' ships sunk, ' + hit + ' hits from ' + B.shots.length + ' shots, ' + ready + ' shots ready to fire. Through ' + nice(B.end) + '.', []); }
  return { hasArc: (D.bsArchive || []).length > 0, duels, games, none: !games.length, sub: 'Live scoreboard, view only. Updated ' + clock(D.at), arc: (D.bsArchive || []).filter((x) => !D.battle || x.id !== D.battle.id).map((x) => ({ u: '/cin-live/?bs=' + encodeURIComponent(x.id), d: nice(x.start) + ' to ' + nice(x.end), s: x.sunk + ' of ' + x.ships + ' ships sunk, ' + x.shots + ' shots fired', r: x.sunk === x.ships ? 'KPIrates won' : 'ClerkBeard won' })) };
}
// Lists that depend on more than one feed, rebuilt after every load.
function settle() {
  takeUkg();
  BELT = NOGOAL ? [] : makeBelt(); TOP3 = makeTop3();
  const gone = DAY ? [0, 1, 2].map((x) => Math.max(...STREAK.map((r) => r[x][0]))) : [0, 0, 0];
  SINCE = DAY ? [['New voice', 0, 1], ['AIA', 1, 3], ['Protection (HTP)', 2, 5]].map(([name, x, k]) => {
    const l = ORD.map((i) => ({ i, d: S[i].last[x] })).sort((a, b) => b.d - a.d), top = l[0];
    return { name, c: COL[k], icon: ICON[k], big: top.d, unit: top.d ? (top.d === 1 ? 'day' : 'days') + ', longest:' : 'every store sold today', who: top.d ? S[top.i].n : '', sold: l.filter((r) => !r.d).length, rows: l.map((r) => ({ n: S[r.i].n, last: md(addDay(DAY, -r.d)), t: r.d ? r.d + (r.d === 1 ? ' day' : ' days') : 'Today', bg: PILL(r.d)[0], fg: PILL(r.d)[1] })) };
  }) : [];
  const sum3 = (i) => STREAK[i][0][0] + STREAK[i][1][0] + STREAK[i][2][0];
  STREAKROWS = ORD.slice().sort((a, b) => sum3(b) - sum3(a)).map((i) => ({ n: S[i].n, m: S[i].m, c: [...[0, 1, 2].map((x) => { const [n, d, b] = STREAK[i][x]; return { v: n || '—', a: n ? 'since ' + d : '', b: 'best ' + b + ' this month', bg: n && n === gone[x] ? '#FFD466' : 'transparent' }; }), { v: STREAK[i][3], a: STREAK[i][4], b: '', bg: 'transparent' }] }));
}

/* ==================== page logic ==================== */
const K = [['Revenue', '#1F3BFF', 1], ['Voice', '#C2127A', 0], ['Upgrades', '#6A2BD9', 0], ['Internet', '#00705F', 0], ['Accessories', '#B84300', 1]];
const CD = [['Cincinnati KPIrates', 'Captain Gil D.'], ['KPOD Goats', 'Brad D.'], ['Michiana', 'Tami H.'], ['Southwest Michigan', 'Justin F.'], ['Toledo', 'Olyvia W.']];
const CAPPS = [['overview', 'Overview'], ['risk', '$ At Risk'], ['rank', 'Rankings'], ['needs', 'Daily needs'], ['aia', 'Missed AIA'], ['htp', 'HTP this week'], ['ops', 'Daily Ops Review'], ['since', 'Days Since'], ['crash', 'Crash Cart'], ['motus', 'Motus'], ['bi', 'BI']];
// Command Center's own bottom bar: the app screen first, then every app.
// Command Center opens on Overview; the old phone-style apps page is gone (Gil, Jan 1, 2027).
const CTABS = [['overview', 'Overview', 'M4 18a8.5 8.5 0 1 1 16 0M12 15l4-5M12 15v.1'], ['risk', 'At Risk', 'M12 3.5L2.5 20h19zM12 10v4.5M12 17.2v.1'], ['rank', 'Rankings', 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H4v1.5a3 3 0 0 0 3 3M17 5.5h3v1.5a3 3 0 0 1-3 3'], ['needs', 'Needs', 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 12v.1'], ['aia', 'Missed AIA', 'M2.5 9.2a13.6 13.6 0 0 1 19 0M5.7 12.6a9 9 0 0 1 12.6 0M9 16a4.3 4.3 0 0 1 6 0M12 19.3v.1'], ['htp', 'HTP week', 'M12 2.8l7.5 2.8v5.8c0 4.7-3.2 8.1-7.5 9.8-4.3-1.7-7.5-5.1-7.5-9.8V5.6zM8.6 12l2.4 2.4 4.5-4.6'], ['ops', 'Daily ops', 'M6 4.5h12a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1M9 3h6v3H9zM8.5 13.5l2.5 2.5 4.5-5'], ['since', 'Days since', 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 7.5V12l3.2 2'], ['crash', 'Crash Cart', 'M4 8h16v11H4zM9 8V5h6v3M12 10.5v6M9 13.5h6'], ['motus', 'Motus', 'M4 15l1.8-5.5A2 2 0 0 1 7.7 8h8.6a2 2 0 0 1 1.9 1.5L20 15v4h-3v-2H7v2H4zM4 15h16'], ['bi', 'BI', 'M4 20.5h16M6.5 20V12M12 20V5M17.5 20v-5']];
const CK = ['rev', 'voice', 'ups', 'net', 'accy', 'htp'], AMB = '#8A5A00';
const cnum = (v) => Math.round(v).toLocaleString('en-US'), cval = (k, v) => isUsd(k) ? usd(v) : cnum(v), csum = (a, f) => a.reduce((t, x) => t + f(x), 0), cpc = (x) => { if (x == null || !isFinite(x)) return '—'; let q = x.toFixed(1); if (x < 90 && q === '90.0') q = '89.9'; return q + '%'; };
const ccol = (p) => p >= 90 ? OK : BAD_, cst = (d) => CC.s.filter((x) => d < 0 || x[2] === d), cds = (d) => d < 0 ? [0, 1, 2, 3, 4] : [d];
const cpaced = (d, k) => { const l = cds(d).map((i) => CC.m[i][k]).filter((x) => x[2] > 0); return l.length ? csum(l, (x) => x[0]) / csum(l, (x) => x[0] / x[2] * 100) * 100 : null; };
// the report's need is what is left after today's sales, so add today back to get the need the day started with
const cgo = (i, k) => CC.m[i][k][1] > 0;
const cneed = (d, k) => { const l = cds(d).map((i) => CC.n[i][k]); if (!cds(d).every((i) => cgo(i, k))) return { v: k === 'rev' ? csum(cst(d), (x) => x[7][0]) : csum(l, (x) => x[0]), n: [NaN, NaN, NaN] }; return { v: k === 'rev' ? csum(cst(d), (x) => x[7][0]) : csum(l, (x) => x[0]), n: [1, 2, 3].map((t) => Math.max(0, csum(l, (x) => x[t]))) }; };
const ctd = (v, k, a, f, w) => ({ v, k: k || '#0A1033', a: a || 'right', f: f || 500, w: w || 'nowrap' }), cth = (l) => l.map((v, i) => ({ v, a: i ? 'right' : 'left' }));
const cseg = (l, cur, f) => l.map(([v, name]) => ({ name, on: v === cur, bg: v === cur ? '#FFB800' : 'transparent', fg: v === cur ? '#0A1033' : '#FFFFFF', pick: () => f(v) }));
const ALLTABS = [['today', 'Today', 'M3 17h18M5 17a7 7 0 0 1 14 0M12 4v3M4.5 8.5l2 2M19.5 8.5l-2 2M7 21h10'], ['stores', 'Stores', 'M4 16h16l-2.5 4h-11zM12 16V3M12 4l7 9h-7M10 7l-5 6h5'], ['rank', 'Rankings', 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3'], ['needs', 'Needs', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15.5 8.5l-2 5-5 2 2-5z'], ['risk', 'At Risk', 'M12 4l9 16H3zM12 10v4M12 17v.1'], ['streaks', 'Streaks', 'M12 3c1 4 6 5.5 6 11a6 6 0 0 1-12 0c0-2.5 1.2-4 2.5-5.2.3 2 1.2 2.7 2 2.9C11 9 10.5 6 12 3z'], ['ops', 'Daily ops', 'M7 5H5v16h14V5h-2M9 3h6v4H9zM8.5 14l2.5 2.5 4.5-5'], ['coach', 'Coachings', 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a6.5 6.5 0 0 1 3.5 5.5'], ['ukg', 'UKG', 'M2 9l10-5 10 5-10 5zM6 11.5V17c3.5 2.700 8.5 2.700 12 0v-5.5M22 9v6'], ['live', 'Live Scores', 'M5 3v18M5 4h13l-3 4 3 4H5'], ['ce', 'CE Results', 'M4 20V10M10 20V4M16 20v-7M21 20H3'], ['gm', 'G-Mobile', 'M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11']];
const SHOP = 'M4 10v10h16V10M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5'; // the Stores tab outside Cincinnati, whose own is a ship
// In every district's nav: AT&T's gift card entry site. It opens in a new tab, so the app stays where it was.
const GIFT = ['gift', 'Gift Card Entry', 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 6.5 5.5 7 4s4-1 5 3c1-4 4.5-4.5 5-3s-1 3-5 3', 'https://www.attagententry.com/Mobility/?ReturnUrl=%2fMobility%2fEntry%2fExclusiveRewards'];
let TABS = ALLTABS;
const sum = (f) => S.reduce((a, s) => a + f(s), 0);
const usd = (v) => '$' + Math.round(v).toLocaleString('en-US');
// a store just under the standard must not round up to 90.0%
const pct = (r) => { if (!isFinite(r)) return '—'; let x = (r * 100).toFixed(1); if (r < 0.9 && x === '90.0') x = '89.9'; return x + '%'; };
// accessory sales per opp this month, then today's total opps and AIA green, in store order
// Top Store Score, same weights as V2
const makeBelt = () => S.map((s, i) => {
  const r = (k) => s.t[k] / s.g[k];
  const parts = [['Voice 30%', r(1), 30], ['Internet/AIA 25%', r(3), 25], ['Revenue 20%', r(0), 20], ['Upgrade/Data 10%', r(2), 10], ['Accy/opp 15%', APO[i] / 55, 15]].map(([l, x, w], j) => ({ l, x, v: j === 4 ? '$' + APO[i].toFixed(2) : pct(x), pts: (x * w).toFixed(1), raw: x * w, c: x >= 0.9 ? '#6FE3C1' : '#FF9E8A' }));
  return { n: s.n, m: s.m, parts, score: parts.reduce((a, p) => a + p.raw, 0) / 100 };
}).sort((a, b) => b.score - a.score);
const makeTop3 = () => [['New lines', '#C2127A', (s) => s.d[1], String], ['Upgrades', '#6A2BD9', (s) => s.d[2], String], ['Total close rate', '#0A1033', (s, i) => OPPS[i] / s.guests, 'p'], ['PPV close rate', '#C2127A', (s) => s.d[1] / s.guests, 'p'], ['Revenue', '#1F3BFF', (s) => s.d[0], 'd'], ['AIA close rate', '#00705F', (s, i) => AIAS[i] / GREEN[i], 'p'], ['Internet', '#00705F', (s) => s.d[3], String], ['Accessories', '#B84300', (s) => s.d[4], 'd'], ['Protection', '#0A1033', (s) => s.d[5], String]].map(([name, c, f, t]) => {
  const list = S.map((s, i) => ({ n: s.n, m: s.m, x: f(s, i) })).filter((r) => r.x > 0).sort((a, b) => b.x - a.x);
  const rows = list.map((r) => ({ n: r.n, m: r.m, place: 1 + list.filter((q) => q.x > r.x + 1e-9).length, v: t === 'p' ? (r.x * 100).toFixed(1) + '%' : t === 'd' ? '$' + Math.round(r.x).toLocaleString('en-US') : String(r.x) })).filter((r) => r.place <= 3);
  return { name, c: cin() ? c : COL[0], rows: rows.map((r) => ({ ...r, bg: ['#FFB800', '#C9D2EA', '#F0A97E'][r.place - 1] })) };
});

// fixed store order, as in V2: Lawrenceburg first
// each store's share of HTP, by headcount
const OK = '#00705F', BAD_ = '#B42A0C';
const ICON = ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15 9.2c-.5-1.2-1.6-1.8-3-1.8-1.7 0-2.9.8-2.9 2.1 0 3 6 1.5 6 4.7 0 1.4-1.3 2.3-3.1 2.3-1.6 0-2.7-.7-3.2-1.8M12 5.8v1.6M12 16.6v1.6', 'M5 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M7.5 18h2M19 8.5v7M15.5 12h7', 'M5 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M7.5 18h2M19 18.5v-12M16 9.5l3-3 3 3', 'M2.5 9.2a13.6 13.6 0 0 1 19 0M5.7 12.6a9 9 0 0 1 12.6 0M9 16a4.3 4.3 0 0 1 6 0M12 19.3v.1', 'M4 15.5V12a8 8 0 0 1 16 0v3.5M4 14h3v7H5a1 1 0 0 1-1-1zM20 14h-3v7h2a1 1 0 0 0 1-1z', 'M12 2.8l7.5 2.8v5.8c0 4.7-3.2 8.1-7.5 9.8-4.3-1.7-7.5-5.1-7.5-9.8V5.6zM8.6 12l2.4 2.4 4.5-4.6'];
const NAME = ['Revenue', 'New voice', 'Upgrades', 'Internet', 'Accessories', 'HTP'], KCOL = [...K.map((k) => k[1]), '#0A1033'], COL = KCOL.slice();
const isUsd = (k) => k === 0 || k === 4;
const val = (k, v) => isUsd(k) ? usd(v) : Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);
const globalVal = val;
// i = a store, or -1 for the district
const all = (f) => (i) => i < 0 ? sum((s) => f(s, S.indexOf(s))) : f(S[i], i);
const goalOf = (i, k) => all((s, j) => k === 5 ? HG[j] : s.g[k])(i), monthOf = (i, k) => all((s) => s.t[k])(i), dayOf = (i, k) => all((s) => s.d[k])(i);
const needOf = (i, k) => goalOf(i, k) > 0 ? [0.9, 1, 1.2].map((t) => { const x = Math.max(0, goalOf(i, k) * t - (monthOf(i, k) - dayOf(i, k))) / DLEFT; return isUsd(k) ? (x < 0.005 ? 0 : x) : Math.ceil(x - 1e-9); }) : [NaN, NaN, NaN];
const pt = (r, a) => { const t = a * Math.PI / 180; return (160 + r * Math.cos(t)).toFixed(1) + ' ' + (160 - r * Math.sin(t)).toFixed(1); };
const ang = (p) => 180 - Math.min(Math.max(p, 0), 140) / 140 * 180;
const gauge = (i, k) => dial(k, dayOf(i, k), needOf(i, k));
function dial(k, v, n, val = globalVal) {
  if (!(n[1] >= 0)) { const text = val(k, v); return { name: NAME[k], c: COL[k], icon: ICON[k], arcs: [{ d: 'M ' + pt(113, 180) + ' A 113 113 0 0 1 ' + pt(113, 0), c: TRACK }], marks: [], needle: 'M ' + pt(90, 180) + ' L ' + pt(133, 180), v: text, fs: text.length > 5 ? 42 : 52, need: '—', status: 'No goal loaded yet', tiers: '—', aria: NAME[k] + ': ' + text + '. No goal loaded yet', sc: '#C5CEEC' }; }
  const zero = n[1] === 0;
  // a need that was already covered before today: run the dial to the 120% need instead
  const base = zero ? n[2] / 1.2 : n[1], at = (x) => base ? ang(x / base * 100) : x ? 0 : 180;
  const a90 = zero ? 180 : at(n[0]), a100 = zero ? 180 : ang(100), a120 = base ? at(n[2]) : 180, av = base ? at(v) : 6;
  const arcs = [[180, a90, TRACK], [a90, a100, '#FFB800'], [a100, a120, '#1FA98C'], [a120, 0, '#6FE3C1']].filter((a) => a[0] - a[1] > 0.5).map(([x, y, c]) => ({ d: 'M ' + pt(113, x) + ' A 113 113 0 0 1 ' + pt(113, y), c }));
  const marks = (zero ? (base ? [[a120, '120']] : []) : [[a90, '90'], [a100, '100'], [a120, '120']]).filter((t, j, l) => !l.slice(j + 1).some((u) => Math.abs(u[0] - t[0]) < 11)).map(([a, t]) => { const q = pt(149, a).split(' ').map(Number); return { x: Math.max(8, Math.min(q[0], 312)), y: q[1] + 5, t }; });
  const more = v < n[0] ? val(k, n[0] - v).replace(/^\$0$/, 'Under $1') + ' short of 90%' : v < n[1] ? val(k, n[1] - v) + ' more = 100%' : v < n[2] ? val(k, n[2] - v) + ' more = 120%' : 'Past 120%';
  const status = (zero ? 'Need already met. ' : (v / n[1] * 100).toFixed(1) + '% of today\'s need. ') + more, text = val(k, v);
  return { name: NAME[k], c: COL[k], icon: ICON[k], arcs, marks, needle: 'M ' + pt(90, av) + ' L ' + pt(133, av), v: text, fs: text.length > 5 ? 42 : 52, need: val(k, n[1]), status, tiers: n.map((x) => val(k, x)).join(' / '), aria: NAME[k] + ': ' + text + ' of ' + val(k, n[1]) + ' needed. ' + status, sc: v >= n[1] ? '#6FE3C1' : v >= n[0] ? '#FFCE4A' : '#FF9E8A' };
}
const month = (i) => NAME.map((name, k) => { const t = Math.round(monthOf(i, k) * 100) / 100, r = goalOf(i, k) > 0 ? t / goalOf(i, k) : NaN; return { name, c: COL[k], pct: pct(r), pc: r >= 0.9 ? OK : BAD_, w: (isFinite(r) ? Math.min(100, r / 1.2 * 100) : 0) + '%', of: k === 5 && (cin() || !isFinite(r)) ? t + ' sold' : !isFinite(r) ? val(k, t) + ' so far' : val(k, Math.round(t)) + ' of ' + val(k, Math.round(goalOf(i, k))) }; });
const p1 = (x) => isFinite(x) ? (x * 100).toFixed(1) + '%' : '—';
function head(i) {
  const g = all((s) => s.guests)(i), o = all((s, j) => OPPS[j])(i), gr = all((s, j) => GREEN[j])(i), v = dayOf(i, 1), a = all((s, j) => AIAS[j])(i);
  const pn = Math.max(0, Math.ceil(0.04 * g - 1e-9) - v), an = Math.max(0, Math.ceil(0.1 * gr - 1e-9) - a), c = (ok) => ok ? '#8FF0D2' : '#FFC0B0';
  return { top: [{ v: usd(dayOf(i, 0)), l: i < 0 ? 'district revenue today' : 'revenue today' }, { v: g, l: 'guests' }, { v: p1(o / g), l: 'total close rate' }],
    cr: [{ v: p1(v / g), l: 'PPV CR (' + v + ' of ' + g + ' guests)', c: g ? c(v / g >= 0.04) : '#FFFFFF' }, { v: !g ? '—' : pn ? '+' + pn + ' PPV' : 'Hit', l: 'gap to 4% PPV CR', c: g ? c(!pn) : '#FFFFFF' }, { v: p1(a / gr), l: 'AIA CR (' + a + ' of ' + gr + ' AIA green)', c: gr ? c(a / gr >= 0.1) : '#FFFFFF' }, { v: !gr ? '—' : an ? '+' + an + ' AIA' : 'Hit', l: gr ? 'gap to 10% AIA CR' : 'no AIA green yet today', c: gr ? c(!an) : '#FFFFFF' }],
    gauges: [0, 1, 2, 3, 4].map((k) => gauge(i, k)), month: month(i), htp: dayOf(i, 5) };
}
const md = (d) => +d.slice(5, 7) + '/' + +d.slice(8), dow = (d) => say(d, { weekday: 'short' });
// streaks count sales that posted late: [current, since, best] for voice, AIA, HTP, then best day
const PILL = (n) => n === 0 ? ['#DDF5EE', '#00574A'] : n < 3 ? ['#FFF0C7', '#6B4600'] : ['#FFE1DA', '#99260A'];
// seller, store, new voice, voice minimum, internet
// one mark per day: o = good, w = counting, x = missed, - = no report
const marks = (t, good, warn, bad) => [...t].map((c, i) => ({ t: DAYS[i] + ': ' + (c === 'o' ? good : c === 'w' ? warn : c === '-' ? 'no report' : bad), s: c === 'o' ? '✓' : c === 'w' ? '!' : c === '-' ? '–' : '✕', c: c === 'o' ? '#00705F' : c === 'w' ? '#FFB800' : c === '-' ? '#E3E8F5' : '#C7330F', f: c === 'w' || c === '-' ? '#0A1033' : '#FFFFFF' }));
const closeOf = (i) => marks(CLOSE[i], 'done', '', 'not done'), scanOf = (i) => marks(SCAN[i], 'counted', 'counting', 'no count or error');

// rep, store, Summit, then voice, internet, upgrades, accessories, revenue, CRU/FN as % trending, sold and goal; CSAT, NextUp, Extra+, PA+HTP, quality; HTP, PA4, AIA
const grade = (x) => x == null ? '#48527A' : x >= 0.9 ? OK : x >= 0.7 ? '#8A5A00' : BAD_;
const p0 = (x) => x == null ? '—' : Math.round(x * 100) + '%';

// store page themes: any store not listed here gets the plain look
const PLAIN = { hero: '#1F3BFF', dark: '#0A1033', bar: '#1F3BFF', off: '#C9D2EA', title: '', rank: '', fw: '114%', hn: 'Today against its needs', hm: 'On track for the month', hh: 'History', ho: 'Ops and people', hr: 'At Risk', heroCss: '', btnCss: '', h1m: '12px 0 0' };
// The 3D store headers need WebGL2; without it each store keeps its picture.
const GL3 = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
const THEME = {
  Piqua: { themed: true, pickle: true, page: '#EFF6E0', hero: '#2F6417', dark: '#17300D', bar: '#5E9C25', off: '#CFE0B4', cards: ['#3C7A1C', '#4B7F12', '#2E7036', '#55780F', '#3A6B2A'], title: 'Certified Big Dill', hn: 'The daily dill: today against its needs', hm: 'Kind of a big dill: on track for the month', hh: 'Well-preserved history', ho: 'The pickle crew: ops and people', hr: 'In a pickle? At Risk' },
  Hamilton: { themed: true, ship: true, page: '#E4EBEA', hero: '#131D22', dark: '#101A1F', bar: '#1F4A4C', off: '#BCCBCB', cards: ['#22414A', '#2C4F48', '#3D4260', '#1C5550', '#54432F'], title: 'Captain of the Hamiltucky', hn: 'Today\'s plunder: today against its needs', hm: 'Plotting the course: on track for the month', hh: 'The captain\'s log: history', ho: 'All hands on deck: ops and people', hr: 'Storm on the horizon? At Risk' },
  Harrison: { themed: true, hee: true, page: '#F1ECFB', hero: '#33206E', dark: '#1B1240', bar: '#6A3CC0', off: '#D3C8EE', cards: ['#B4480E', '#5B2FA8', '#0F6C78', '#93296F', '#7D4F0A'], title: 'The Village Hidden in the Hee‑Hee', rank: 'Master of the Moonwalk', hn: 'Today\'s mission: today against its needs', hm: 'The training arc: on track for the month', hh: 'The secret scrolls: history', ho: 'The villagers: ops and people', hr: 'Hee-hee or uh-oh? At Risk' },
  Lawrenceburg: { themed: true, whiskey: true, page: '#FBF1E2', hero: '#6E370D', dark: '#24140B', bar: '#B8671C', off: '#E8D3B5', cards: ['#8F4A12', '#6B5310', '#A04716', '#5F4028', '#7D331C'], title: 'Master Distiller of Whiskey City', hn: 'Today\'s pour: today against its needs', hm: 'Checking the proof: on track for the month', hh: 'Aged to perfection: history', ho: 'The barrel house: ops and people', hr: 'Running dry? At Risk' },
  Sycamore: { themed: true, tree: true, page: '#F3F4E8', hero: '#1F4436', dark: '#14291F', bar: '#4F7F4A', off: '#D3DDC4', cards: ['#4B6B1F', '#93356A', '#3E59A8', '#0B7562', '#AD4526'], title: 'Branch Manager', hn: 'The climb: today against its needs', hm: 'Branching out: on track for the month', hh: 'Growth rings: history', ho: 'The treehouse crew: ops and people', hr: 'Out on a limb? At Risk' },
  'Ft. Wright': { themed: true, fort: true, page: '#EEF0F4', hero: '#34435C', dark: '#1B2436', bar: '#5B6C8C', off: '#CDD3DF', cards: ['#4A5A78', '#93356A', '#3E59A8', '#0B7562', '#AD4526'], title: 'Commander of the Fort', hn: 'Hold the fort: today against its needs', hm: 'The campaign: on track for the month', hh: 'The war room: history', ho: 'The garrison: ops and people', hr: 'Cracks in the wall? At Risk' },
  Newport: { themed: true, aqua: true, page: '#E4F4F8', hero: '#0B5874', dark: '#062B3D', bar: '#0E86A8', off: '#B9DEE8', cards: ['#0B6E8C', '#93356A', '#3E59A8', '#0B7562', '#AD4526'], title: 'Head Shark', hn: 'Feeding time: today against its needs', hm: 'Making waves: on track for the month', hh: 'The deep-sea log: history', ho: 'The school of fish: ops and people', hr: 'Treading water? At Risk' },
  Lebanon: { themed: true, glad: true, page: '#FAF0DC', hero: '#8E1B16', dark: '#2B1710', bar: '#A8322A', off: '#E6CFA8', cards: ['#9C2A1E', '#7A4A12', '#8F3D10', '#6B5310', '#7D2438'], team: 'Lebanon Warriors', fw: '100%', title: 'Champion of the Arena', hn: 'In the arena: today against its needs', hm: 'The crowd\'s verdict: on track for the month', hh: 'Battle record: history', ho: 'The barracks: ops and people', hr: 'Thumbs down? At Risk' }
};

const waiting = (feed, what) => FAIL[feed] ? what + " couldn't be reached. This page keeps trying." : what + ' are loading.';
const themeOf = (i) => cin() ? THEME[S[i].n] : LOOK[S[i].n];
const pic = (i) => { if (!DC.pics) return {}; const [src, alt, pos, bg] = DC.pics[i]; return { src, alt, pos, bg }; };
const leftText = (n, mon) => mon ? n <= 1 ? 'Last day of ' + mon : n - 1 + (n === 2 ? ' day' : ' days') + ' left in ' + mon + ' after today' : '';
const person = (n, ok) => ({ n, c: ok ? '#00705F' : '#B42A0C' });
const RED = '#B42A0C';

/* At Risk */
const riskLine = (L) => L.length ? L.filter((r) => r.bad).length + ' of ' + L.length + ' sellers short of a bonus qualifier.' + (SNAP ? ' Snapshot ' + SNAP + '.' : '') : waiting('atrisk', 'At-risk numbers');
function riskPage() {
  const bad = RISK.filter((r) => r.bad), one = bad.filter((r) => r.one);
  return { riskText: riskLine(RISK), riskNone: RISK.length > 0 && !bad.length, riskAny: bad.length > 0, riskShort: bad, riskOk: RISK.filter((r) => !r.bad), riskOkN: RISK.length - bad.length || '', riskHot: one.length ? one.length + (one.length === 1 ? ' seller is' : ' sellers are') + ' one internet away:' : '', riskHotWho: one.map((r) => r.n).join(', ') };
}

/* Coachings: the sheet lists who still needs one; anyone else named in either half has been coached. */
// Everyone who works at the store, its manager included: the coaching list where there is one, else the scorecard names.
function staff(i) { if (COACH) return COACH[i][1] + 1; const L = REPS.filter((r) => r[1] === i); return L.length ? L.length + (S[i].m && !L.some((r) => key(r[0]) === key(S[i].m)) ? 1 : 0) : 0; }
const half = () => DAY && +DAY.slice(8) > 15 ? 3 : 0;
const monthEnd = () => { const p = DAY.split('-'); return new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate(); };
function seats(i) {
  const c = COACH[i], o = half(), still = c[o + 2], all = [...new Set([...c[2], ...c[5]])], done = all.filter((n) => !still.includes(n)).slice(0, c[o]);
  const out = done.map((n) => person(n, true)); while (out.length < c[o]) out.push(person('Coached', true));
  return [...out, ...still.map((n) => person(n, false))];
}
function coachCard(i) {
  const s = (half() ? 'Second' : 'First') + ' half, due ' + (DAY ? say(DAY, { month: 'short' }) + ' ' + (half() ? monthEnd() : 15) : '');
  if (!COACH) return { t: 'Coachings', s: 'Not loaded yet', names: [], count: '', cc: OK };
  const c = COACH[i], o = half(); return { t: 'Coachings', s, names: seats(i), count: c[o] + '/' + c[o + 1], cc: c[o] >= c[o + 1] ? OK : RED };
}
function coachPage() {
  if (!COACH || !DAY) return { coach: [], coachB: { big: [], note: 'Not loaded yet', due: waiting('v3ops', 'Coachings'), h: 'This half', oh: '', op: '', w: '0%', c: '#6FE3C1' } };
  const o = half(), q = o ? 0 : 3, end = monthEnd(), due = o ? end : 15, left = due - +DAY.slice(8) + 1, m3 = say(DAY, { month: 'short' }), t = (k) => COACH.reduce((a, c) => a + c[k], 0), D = t(o), N = t(o + 1), full = COACH.filter((c) => c[o] >= c[o + 1]).length, ok = (i) => COACH[i][o] >= COACH[i][o + 1];
  const order = ORD.slice().sort((a, b) => ok(a) - ok(b) || COACH[b][o + 1] - COACH[b][o] - (COACH[a][o + 1] - COACH[a][o]) || S[a].n.localeCompare(S[b].n));
  return { coach: order.map((i) => ({ n: S[i].n, m: S[i].m, names: seats(i), count: COACH[i][o] + '/' + COACH[i][o + 1], cc: ok(i) ? OK : RED })),
    coachB: { big: [{ v: D + ' of ' + N, l: 'employees coached this half' }, { v: full + ' of 8', l: 'stores complete' }], note: COACHAT ? 'Updated ' + COACHAT : '', w: (N ? D / N * 100 : 0) + '%', c: D >= N ? '#6FE3C1' : '#FFCE4A',
      due: (o ? 'Second' : 'First') + ' half is due ' + say(DAY.slice(0, 8) + String(due).padStart(2, '0'), { weekday: 'long' }) + ', ' + m3 + ' ' + due + '. ' + left + (left === 1 ? ' day' : ' days') + ' left, counting today.', h: o ? 'Second half, by the ' + end + (end === 31 ? 'st' : 'th') : 'First half, by the 15th',
      oh: o ? 'First half, ' + m3 + ' 1 to 15' : 'Second half, ' + m3 + ' 16 to ' + end, op: o ? 'Closed. ' + t(q) + ' of ' + t(q + 1) + ' employees were coached in the first half.' : 'Opens ' + m3 + ' 16. ' + t(q + 1) + ' employees across 8 stores will need a second coaching.' } };
}

/* UKG weekly courses */
const ukgPeople = (i) => UKG ? UKG.wk.filter((p) => p.at === i).sort((a, b) => a.ok - b.ok) : [];
function ukgCard(i) { const p = ukgPeople(i), d = p.filter((x) => x.ok).length; return { t: 'UKG', s: UKG ? 'Weekly courses' + (UKG.no ? ' ' + UKG.no : '') + ', ' + (UKG.due < DAY ? 'closed ' : 'close ') + nice(UKG.due) + ' at 8 PM' : 'Not loaded yet', names: p.map((x) => person(x.n, x.ok)), count: p.length ? d + '/' + p.length : '', cc: d >= p.length ? OK : RED }; }
function ukgPage() {
  if (!UKG || !DAY) return { ukg: [], courses: [], ukgB: { big: [], note: 'Not loaded yet', due: waiting('v3ops', 'Weekly courses'), none: false, want: [], w: '0%', c: '#6FE3C1' } };
  const W = UKG.wk, done = W.filter((p) => p.ok), want = W.filter((p) => !p.ok), past = UKG.due < DAY;
  return { ukg: ABC.map((i) => { const c = ukgCard(i); return { n: S[i].n, m: S[i].m, ...c, n: S[i].n }; }),
    ukgB: { big: [{ v: done.length + ' of ' + W.length, l: 'courses complete' }, { v: want.length, l: 'still wanted' }], note: UKG.out ? 'From the training report exported ' + UKG.out : '', w: (W.length ? done.length / W.length * 100 : 0) + '%', c: want.length ? '#FFCE4A' : '#6FE3C1',
      due: 'Weekly courses' + (UKG.no ? ' ' + UKG.no : '') + '. ' + (past ? 'Closed ' : 'Closes ') + say(UKG.due, { weekday: 'long' }) + ', ' + say(UKG.due, { month: 'short', day: 'numeric' }) + ' at 8 PM.' + (past ? " A newer week's report hasn't come in yet." : ''), none: !want.length, want: want.map((p) => p.n + (p.at >= 0 ? ', ' + S[p.at].n : '')) },
    courses: ['Connectivity Expert course', 'Store Manager course', 'District Manager course'].map((n, k) => { const q = W.filter((p) => p.k === k), d = q.filter((p) => p.ok).length; return { n, v: d + '/' + q.length, c: d >= q.length ? OK : RED, w: (q.length ? d / q.length * 100 : 0) + '%', has: q.length }; }).filter((c) => c.has) };
}

/* Daily ops */
const opsFrom = (L) => { const o = L.find((x) => x.k === 'close'), h = o && o.h[o.h.length - 1], m = /^(\d+)-([A-Z][a-z]{2})/.exec(h || ''); return m ? 'Results through ' + m[2] + ' ' + m[1] + '.' : ''; };
const opsAmount = (o) => { const i = o.h.findIndex((h) => /^(Price|Value|Dollars lost)$/.test(h)), t = o.k === 'comp' && o.sub ? o.sub : o, j = o.k === 'comp' ? t.h.indexOf('Total') : i; return j < 0 ? 0 : t.r.reduce((a, r) => a + (parseFloat(String(Array.isArray(r[j + 1]) ? r[j + 1][0] : r[j + 1]).replace(/[^0-9.\-]/g, '')) || 0), 0); };
// One store's rows of a report. Comp offsets keep their store in the by-employee list, so that becomes the report.
const onlyStore = (o, num) => { const t = o.k === 'comp' && o.sub ? o.sub : o, s = t.s || []; return { ...o, h: t.h, r: t.r.filter((_, x) => (s[x] || []).includes(num)), sub: null }; };
const opsPieces = (o) => { const j = o.h.indexOf('On hand'); return o.r.reduce((a, r) => a + (+r[j + 1] || 0), 0); };

/* G-Mobile apps: the names and links arrive from the server after the passcode; only the icons live here. */
const ICONS = [[/hq/i, 'linear-gradient(160deg, #2D6BFF, #0B2A8A)', 'M12 2.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4M12 7v14M8.5 10h7M4 13c0 5 4 8 8 8s8-3 8-8M4 13l-1.5 2.5M4 13l2.5 1.5M20 13l1.5 2.5M20 13l-2.5 1.5'], [/face/i, 'linear-gradient(160deg, #FF6A45, #A3123F)', 'M3.5 3.5h3L16 13M20.5 3.5h-3L8 13M3.5 3.5v3L13 16M20.5 3.5v3L11 16M12.5 17l4.5-4.5M11.5 17L7 12.5M15 15l5 5M9 15l-5 5'],
  [/call/i, 'linear-gradient(160deg, #4BE07A, #0E8F45)', 'M6.5 3.5h3l1.6 4.2-2 1.5a12 12 0 0 0 5.7 5.7l1.5-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2M15 4a5.5 5.5 0 0 1 5 5M15 7.5a2.3 2.3 0 0 1 1.7 1.7'], [/tracker/i, 'linear-gradient(160deg, #FFC545, #D9660B)', 'M6 4.5h12a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1M9 3h6v3H9zM8.5 11l1.2 1.2L12 10M8.5 16l1.2 1.2L12 15M14.5 11.2h1.5M14.5 16.2h1.5'],
  [/./, 'linear-gradient(160deg, #8A7BFF, #3B2A9E)', 'M9.5 14.5l5-5M8 11l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16M16 13l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8']];
const apps = () => GMLINKS.map(([n, u], i) => { const k = ICONS.find((x) => x[0].test(n)); return { n: n.replace(/^[^A-Za-z0-9]+/, ''), u, t: u[0] === '/' ? '_self' : '_blank', g: k[1], p: k[2], d: (i * 0.07).toFixed(2) + 's' }; });
const TOKENS = { get(w) { try { return sessionStorage.getItem('v3-' + w) || ''; } catch (e) { return ''; } }, set(w, v) { try { v ? sessionStorage.setItem('v3-' + w, v) : sessionStorage.removeItem('v3-' + w); } catch (e) {} MEM[w] = v; }, now(w) { return MEM[w] || this.get(w); } }, MEM = {};

/* ==================== the engine ====================
   Draws window.V3_TPL with the values from renderVals(). Each place in the template keeps its own element between
   draws, so a refresh changes only what moved: nothing flashes, animations don't replay, and the keypad keeps focus. */
const SVG = 'http://www.w3.org/2000/svg', EV = { onClick: 'click', onChange: 'change', onInput: 'input' };
const read = (p, x) => { let v = x; for (const k of p.split('.')) { if (v == null) return v; v = v[k]; } return v; };
const fill = (s, x) => { const one = /^{{\s*([\w.]+)\s*}}$/.exec(s); if (one) return read(one[1], x); return s.includes('{{') ? s.replace(/{{\s*([\w.]+)\s*}}/g, (_, p) => { const v = read(p, x); return v == null ? '' : v; }) : s; };
function flat(nodes, x, pre, out) {
  nodes.forEach((n, i) => {
    const k = pre + i;
    if (typeof n === 'string') { const v = fill(n, x); out.push({ k, v: v == null || v === false ? '' : String(v) }); }
    else if (n.i) { if (read(n.i, x)) flat(n.c, x, k + '/', out); }
    else if (n.f) (read(n.f, x) || []).forEach((it, j) => flat(n.c, { ...x, [n.as]: it }, k + ':' + j + '/', out));
    else out.push({ k, n, x });
  });
  return out;
}
function draw(el, list, svg) {
  const old = el.__kids || {}, now = {}; let cur = el.firstChild;
  list.forEach((q) => {
    let d = old[q.k];
    if (!d) { if (q.n) { const ns = svg || q.n.t === 'svg'; d = ns ? document.createElementNS(SVG, q.n.t) : document.createElement(q.n.t); d.__a = {}; } else d = document.createTextNode(q.v); }
    if (q.n) dress(d, q, svg || q.n.t === 'svg'); else if (d.data !== q.v) d.data = q.v;
    now[q.k] = d; if (d === cur) cur = cur.nextSibling; else el.insertBefore(d, cur);
  });
  for (const k in old) if (!now[k]) old[k].remove();
  el.__kids = now;
}
function dress(d, q, svg) {
  const a = q.n.a; let val;
  for (const k in a) {
    const v = fill(a[k], q.x);
    if (EV[k]) { d['on' + EV[k]] = typeof v === 'function' ? v : null; continue; }
    if (k === 'value' && q.n.t === 'select') { val = v; continue; }
    const s = v == null ? '' : String(v);
    if (d.__a[k] !== s) { d.__a[k] = s; d.setAttribute(k, s); }
  }
  draw(d, flat(q.n.c, q.x, '', []), svg);
  if (val !== undefined && d.value !== String(val)) d.value = String(val);
}
class Page {
  setState(o) { Object.assign(this.state, o); this.paint(); route(this); }
  paint() { draw(document.getElementById('v3'), flat(window.V3_TPL, this.renderVals(), '', [])); }
}

class V3 extends Page {
  ce() {
    const { ceStore, ceSort, ceView } = this.state, by = [(r) => r[2], (r) => r[3][0], (r) => r[3][1], (r) => r[3][3], (r) => r[6][4]][ceSort], pick = (on, name, set) => ({ name, on, bg: on ? 'var(--navy)' : 'transparent', fg: on ? '#FFFFFF' : '#0A1033', pick: () => this.setState(set) });
    const L = REPS.filter((r) => ceStore < 0 || r[1] === ceStore), list = L.slice().sort((a, b) => by ? (by(b) || 0) - (by(a) || 0) : a[0].localeCompare(b[0])), hi = L.filter((r) => r[2] >= 0.9).length, lo = L.filter((r) => r[2] < 0.7).length, bq = (r) => r[4][0] >= 7 && r[4][1] >= 1;
    return {
      duels: LIVE ? LIVE.duels : [], liveT: DC.faceoff ? DC.faceoff.title : '', live: LIVE || { games: [], arc: [], none: false, sub: waiting(DC.faceoff ? DC.faceoff.feed : 'cinlive', 'The live scores') }, ceSub: CESUB || waiting('repview', 'CE results'), ceCards: !ceView, ceTable: !!ceView, ceCols: ['Summit', 'Voice', 'Internet', 'Upgr & data', 'Accy', 'Revenue', 'CRU/FN', 'Quality'],
      ceTiles: [['Reps', L.length, ceStore < 0 ? NUM.length + ' stores' : S[ceStore].n, 'var(--navy)', '#FFFFFF'], ['90%+ Summit', hi, 'on track for 90%+', '#DDF5EE', '#00574A'], ['70–89% Summit', L.length - hi - lo, 'above the PIP line', '#FFF0C7', '#6B4600'], ['Under 70%', lo, 'PIP risk if it holds', '#FFE1DA', '#99260A'], ['Bonus qualified', L.filter(bq).length + '/' + L.length, 'Avg quality ' + p0(L.length ? L.reduce((a, r) => a + (r[6][4] || 0), 0) / L.length : null), '#FFFFFF', '#0A1033']].map(([n, v, s, bg, fg]) => ({ n, v, s, bg, fg })),
      ceStores: [pick(ceStore < 0, 'All stores', { ceStore: -1 }), ...ORD.map((i) => pick(ceStore === i, S[i].n, { ceStore: i }))],
      ceSorts: ['Summit', 'Voice', 'Internet', 'Accessories', 'Quality', 'Name'].map((n, i) => pick(ceSort === i, n, { ceSort: i })), ceViews: ['Cards', 'Table'].map((n, i) => pick(ceView === i, n, { ceView: i })),
      reps: list.map((r) => ({ n: r[0], s: S[r[1]].n + (S[r[1]].m === r[0] ? ', SM' : ''), sum: p0(r[2]), c: grade(r[2]), w: r[2] >= 0.9 ? 'On track' : r[2] >= 0.7 ? 'Above 70%' : 'PIP risk', k: ['New voice', 'Internet', 'Upgr & data', 'Accessories', 'Revenue', 'CRU/FN'].map((n, i) => ({ n, of: (i === 3 || i === 4 ? usd : String)(r[4][i]) + ' of ' + (i === 3 || i === 4 ? usd : String)(r[5][i]), p: p0(r[3][i]), c: grade(r[3][i]), b: r[3][i] >= 0.9 ? '#00856F' : r[3][i] >= 0.7 ? '#FFB800' : '#D93A1A', w: Math.min(100, (r[3][i] || 0) * 100) + '%' })), q: ['CSAT', 'NextUp', 'Extra+', 'PA+HTP', 'Quality'].map((n, i) => ({ n, v: p0(r[6][i]), c: grade(r[6][i]) })), htp: r[7][0], pa4: r[7][1], aia: r[7][2], bonus: bq(r) ? 'Bonus qualifier ✓' : 'Not at 7 voice + 1', bc: bq(r) ? OK : BAD_, cells: [r[2], ...r[3], r[6][4]].map((x) => ({ v: p0(x), c: grade(x) })) }))
    };
  }
  state = { ccApp: 'overview', ccD: -1, ccFloor: 0, ccFD: -1, ccDays: 0, ccDayD: 0, ccOpsD: -1, ccCat: '', ccF: {}, ccAll: {}, ccBelt: '', pin: '', gmOpen: false, ccOpen: true, gmMsg: '', gmWait: {}, gmShake: false, opsCat: '', opsAt: -1, mo: -1, ccMo: -1, colors: false, tab: 'today', store: -1, dir: 'fwd', belt: -1, tier: 1, range: 7, needV: 0, aiaR: 1, rankV: 0, revM: 0, revK: 0, ceStore: -1, ceSort: 0, ceView: 0 };
  top() { window.scrollTo(0, 0); }
  at(x) { return TABS.findIndex((t) => t[0] === x); }
  go(id) {
    if (id === this.state.tab && this.state.store < 0 && !(id === 'ops' && this.state.opsAt >= 0)) return;
    this.setState({ tab: id, store: -1, opsAt: -1, mo: -1, ccMo: -1, colors: false, pin: '', gmShake: false, dir: this.state.store < 0 && this.at(id) >= this.at(this.state.tab) ? 'fwd' : 'back' }); this.top();
  }
  // Month cards on Today: turn the card edge-on, swap its face and size, then turn it the rest of the way while it grows.
  async flip(k, at = 'mo') {
    const to = this.state[at] === k ? -1 : k, grid = document.getElementById('months'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.turning || !grid) return; if (still || !grid.animate) { this.setState({ [at]: to }); return; }
    this.turning = true;
    try {
      const cards = [...grid.children], el = cards[k], was = cards.map((c) => c.getBoundingClientRect()); el.style.zIndex = 2;
      const a = el.animate([{ transform: 'perspective(1100px) rotateY(0deg)' }, { transform: 'perspective(1100px) rotateY(90deg)' }], { duration: 200, easing: 'cubic-bezier(.45,0,.9,.55)', fill: 'forwards' });
      await a.finished; this.setState({ [at]: to }); a.cancel();
      const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
      cards.forEach((c, i) => { const n = c.getBoundingClientRect(), [x0, y0] = mid(was[i]), [x1, y1] = mid(n), dx = x0 - x1, dy = y0 - y1;
        if (c === el) c.animate([{ transform: `perspective(1600px) translate(${dx}px, ${dy}px) scale(${was[i].width / n.width}, ${was[i].height / n.height}) rotateY(-90deg)` }, { transform: 'perspective(1600px) translate(0, 0) scale(1, 1) rotateY(0deg)' }], { duration: 460, easing: 'cubic-bezier(.15,.75,.25,1)' });
        else if (dx || dy) c.animate([{ transform: `translate(${was[i].left - n.left}px, ${was[i].top - n.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
      const b = el.querySelector('button'); if (b) b.focus({ preventScroll: true });
      setTimeout(() => { el.style.zIndex = ''; const r = el.getBoundingClientRect(), room = innerHeight - 110; if (to >= 0 && (r.bottom > room || r.top < 0)) window.scrollBy({ top: r.height > room ? r.top - 12 : r.top < 0 ? r.top - 12 : r.bottom - room, behavior: 'smooth' }); }, 470);
    } finally { this.turning = false; }
  }
  openOps(i) { this.setState({ tab: 'ops', store: -1, opsAt: i, opsCat: '', dir: 'fwd' }); this.top(); }
  open(i) { this.setState({ tab: 'stores', store: i, dir: 'fwd', range: 7 }); this.top(); }
  storePage(i, range) {
    const h = HIST[i].slice(-30), max = Math.max(1, ...h.map((r) => r[2])), shown = h.slice(-range).reverse(), tot = (x) => shown.reduce((a, r) => a + r[x], 0), last = h.length - 1;
    const cell = (v, ok) => ({ v, c: ok === undefined ? '#0A1033' : ok ? OK : BAD_, fw: ok === undefined ? 500 : 700 });
    const row = (r) => [cell(r[1]), cell(usd(r[2])), cell(p1(r[1] ? r[3] / r[1] : 0)), cell(r[4], r[4] > 0), cell(p1(r[1] ? r[4] / r[1] : 0), r[1] > 0 && r[4] / r[1] >= 0.04), cell(r[5]), cell(r[6], r[6] > 0), r[7] ? cell(p1(r[6] / r[7]), r[6] / r[7] >= 0.1) : cell('—'), cell(usd(r[8])), cell(r[9], r[9] > 0)];
    const run = ['New voice', 'AIA', 'Protection'].map((l, x) => { const [n, d] = STREAK[i][x]; return n ? l + ' ' + n + (n === 1 ? ' day' : ' days') + ' running (since ' + d + ')' : ''; }).filter(Boolean).join('. ');
    const look = { ...PLAIN, team: S[i].n, ...themeOf(i) }, h0 = head(i);
    for (const k of ['glad', 'ship', 'hee', 'whiskey', 'aqua', 'fort', 'tree', 'pickle']) look[k + 'Img'] = !!look[k];
    // All eight Cincinnati stores have a 3D header when the device can draw it; otherwise their picture stays. Before the month's goals are loaded the scene shows what has been sold, with no percents.
    const sc3 = look.fort ? ['fort', 'fortImg', 'Ft. Wright drawn as a 3D stone fort. Each tower\'s banner shows one number\'s percent to goal.'] : look.whiskey ? ['still', 'whiskeyImg', 'Lawrenceburg drawn as a 3D riverside still-house. Each copper still\'s gauge fills to one number\'s percent to goal.'] : look.hee ? ['hee', 'heeImg', 'Harrison drawn as a 3D moonlit village of pagodas. Each string of paper lanterns lights one lantern for every ten percent to goal.'] : look.pickle ? ['pickle', 'pickleImg', 'Piqua drawn as a 3D pickle works on the water. Each great jar\'s brine rises to one number\'s percent to goal.'] : look.ship ? ['ghost', 'shipImg', 'Hamilton drawn as a 3D black-sailed ghost ship. Each mast\'s sail is hoisted to one number\'s percent to goal.'] : look.glad ? ['glad', 'gladImg', 'Lebanon drawn as a 3D torchlit arena. Each marble column rises to one number\'s percent to goal.'] : look.tree ? ['tree', 'treeImg', 'Sycamore drawn as a 3D giant sycamore tree in fall color. Each small treehouse sits on its ladder at one number\'s percent to goal.'] : look.aqua ? ['aqua', 'aquaImg', 'Newport drawn as a 3D aquarium on the water, with a shark breaching over the roof. Each great tank\'s water rises to one number\'s percent to goal.'] : null;
    if (sc3) { const on = GL3; look[sc3[1]] = !on; look.hero3d = on;
      if (on) Object.assign(look, { heroAlt: sc3[2], heroSrc: './hero/index.html#' + sc3[0] + '_' + [1, 3, 4, 0].map((k) => Math.max(0, Math.round(monthOf(i, k) * 100) / 100) + '_' + Math.max(0, Math.round(goalOf(i, k) * 100) / 100)).join('_'), heroCss: 'min-height: clamp(540px, 64vh, 640px); display: flex; flex-direction: column; pointer-events: none; padding-right: clamp(16px, (100vw - 880px) * 999, 50%); box-sizing: border-box; width: 100%; max-width: 1192px', btnCss: 'align-self: flex-start; pointer-events: auto; background: rgba(6,11,36,.5)', h1m: 'auto 0 0' }); }
    if (look.cards) h0.gauges = h0.gauges.map((g, x) => ({ ...g, c: look.cards[x] }));
    if (look.hee) h0.month = h0.month.map((m) => ({ ...m, of: m.of + (m.pc === OK ? ' ✨ Hee‑hee!' : ', still training') }));
    if (look.whiskey) h0.month = h0.month.map((m) => ({ ...m, of: m.of + (m.pc === OK ? ' 🥃 Top shelf' : ', still aging') }));
    if (look.tree) h0.month = h0.month.map((m) => ({ ...m, of: m.of + (m.pc === OK ? ' 🌳 Rooted in' : ', still growing') }));
    if (look.fort) h0.month = h0.month.map((m) => ({ ...m, of: m.of + (m.pc === OK ? ' 🏰 Secured' : ', reinforcements needed') }));
    if (look.aqua) h0.month = h0.month.map((m) => ({ ...m, of: m.of + (m.pc === OK ? ' 🦈 Fin‑tastic' : ', swimming up') }));
    if (look.glad) h0.month = h0.month.map((m) => ({ ...m, of: (m.pc === OK ? '👍 ' : '👎 ') + m.of }));
    return { ...h0, ...look, n: S[i].n, boss: S[i].m ? S[i].m + ', store manager' : 'Store manager', streak: run || 'No streak going right now', best: [STREAK[i][3], STREAK[i][4]].filter(Boolean).join(', '), from: h.length ? md(h[0][0]) : '',
      bars: h.map((r, x) => ({ h: Math.max(2, r[2] / max * 100) + '%', c: x === last ? '#FFB800' : x > last - range ? look.bar : look.off, t: dow(r[0]) + ' ' + md(r[0]) + ': ' + usd(r[2]) })),
      rows: [...shown.map((r) => ({ day: r[0] === DAY ? 'Today' : dow(r[0]) + ' ' + md(r[0]), bg: r[0] === DAY ? '#FFF6DC' : '#FFFFFF', c: row(r) })), { day: shown.length + ' days', bg: '#E9EDF9', c: row(['', tot(1), tot(2), tot(3), tot(4), tot(5), tot(6), tot(7), tot(8), tot(9)]) }],
      openOps: () => this.openOps(i), opsLine: COPS.length ? this.opsPage(i, '').opsLine : '', close: closeOf(i), scan: scanOf(i), risk: RISK.filter((r) => r.at === i), riskText: riskLine(RISK.filter((r) => r.at === i)),
      people: cin() ? [coachCard(i), ukgCard(i)] : [] };
  }
  // The bottom bar. Inside Command Center it holds Command Center's screens only; while that's locked there is nothing to show.
  bar(tab) {
    if (tab === 'cc') {
      const on = this.state.ccOpen, nav = this.ccNav(), L = on ? CTABS : [];
      return { hasBar: on, barName: 'Command Center', tn: 6, tw: CTABS.length, tabs: L.map(([id, name, icon]) => ({ name, ws: / /.test(name) ? 'normal' : 'nowrap', icon, bg: id === this.state.ccApp ? 'var(--pri)' : 'transparent', cur: id === this.state.ccApp ? 'page' : 'false', go: id ? nav.go[id] : nav.home })) };
    }
    return { hasBar: true, barName: 'Main', tn: Math.ceil(TABS.length / 2), tw: TABS.length, tabs: TABS.map(([id, name, icon, page], i) => ({ name, ws: / /.test(name) ? 'normal' : 'nowrap', icon: id === 'stores' && !cin() ? SHOP : icon, bg: i === this.at(tab) ? 'var(--pri)' : 'transparent', cur: i === this.at(tab) ? 'page' : 'false', go: () => /^https:/.test(page) ? window.open(page, '_blank', 'noopener') : page ? (window.V3_LEAVE || ((u) => { location.href = u; }))(page) : this.go(id) })) };
  }
  seg(names, cur, k) { return names.map((name, i) => ({ name, on: i === cur, bg: i === cur ? '#FFB800' : 'transparent', fg: i === cur ? '#0A1033' : '#FFFFFF', pick: () => this.setState({ [k]: i }) })); }
  chips(names, cur, k) { return names.map((name, i) => ({ name, on: i === cur, bg: i === cur ? 'var(--navy)' : 'transparent', fg: i === cur ? '#FFFFFF' : '#0A1033', pick: () => this.setState({ [k]: i }) })); }
  // Missed AIA and weekly HTP, for a district's stores or the market's districts. An item is {n, m, q: team size, h: [[day, AIA, green, HTP]], open}.
  aiaBoard(items, day, range) {
    const mon = (d) => say(d, { month: 'short', day: 'numeric' }), span = [1, 7, 30][range], from = addDay(day, 1 - span);
    const rows = items.map((o) => { const h = o.h.filter((r) => r[0] >= from), g = h.reduce((a, r) => a + r[2], 0), s = h.reduce((a, r) => a + r[1], 0); return { o, g, s, miss: Math.max(0, g - s) }; }).sort((a, b) => b.miss - a.miss || b.g - a.g);
    const top = Math.max(1, ...rows.map((r) => r.g)), G = rows.reduce((a, r) => a + r.g, 0), T = rows.reduce((a, r) => a + r.s, 0), more = (g, s) => Math.max(0, Math.ceil(0.1 * g - 1e-9) - s), need = (g, s) => !g ? 'No green checks' : more(g, s) ? more(g, s) + ' more AIA = 10%' : 'At 10% or better';
    return [{ ranges: this.chips(['Today', 'Last 7 days', 'Last 30 days'], range, 'aiaR'), big: [{ v: cnum(Math.max(0, G - T)), l: 'missed opportunities', c: '#FFCE4A' }, { v: cnum(G), l: 'green checks', c: '#FFFFFF' }, { v: cnum(T), l: 'AIA submits', c: '#FFFFFF' }, { v: p1(T / G), l: 'AIA CR, ' + (!G ? 'no green checks yet' : need(G, T)), c: !G ? '#FFFFFF' : more(G, T) ? '#FFC0B0' : '#8FF0D2' }],
      rows: rows.map((r) => ({ n: r.o.n, m: r.o.m, miss: cnum(r.miss), of: cnum(r.g) + ' green, ' + r.s + (r.s === 1 ? ' submit' : ' submits'), cr: p1(r.s / r.g), c: !r.g ? '#48527A' : more(r.g, r.s) ? BAD_ : OK, need: need(r.g, r.s), w: r.g / top * 100 + '%', sw: (r.g ? Math.min(100, r.s / r.g * 100) : 0) + '%', bc: cin() ? '#00856F' : 'var(--pri)', open: r.o.open })) },
      "Green checks that didn't turn into an AIA, " + (span === 1 ? 'today' : mon(from) + ' to ' + mon(day)) + '.'];
  }
  htpBoard(items, day, stores) {
    const mon = (d) => say(d, { month: 'short', day: 'numeric' }), wd = utc(day).getUTCDay(), w0 = addDay(day, -wd), left = 7 - wd, sold = (o, a) => { const b = addDay(a, 6); return o.h.reduce((t, r) => r[0] >= a && r[0] <= b ? t + r[3] : t, 0); };
    const rows = items.map((o) => { const n = sold(o, w0); return { o, n, q: o.q, r: o.q ? n / o.q : -1 }; }).sort((a, b) => b.r - a.r || b.n - a.n), N = rows.reduce((a, r) => a + r.n, 0), Q = rows.reduce((a, r) => a + r.q, 0), can = stores.every((o) => o.q), met = stores.filter((o) => o.q && sold(o, w0) >= o.q).length;
    return [{ big: [{ v: String(N), l: 'HTP sold this week', c: '#FFFFFF' }, { v: can ? String(Q) : '—', l: 'weekly minimum', c: '#FFFFFF' }, { v: can ? met + ' of ' + stores.length : '—', l: 'stores at the minimum', c: can && met === stores.length ? '#8FF0D2' : '#FFCE4A' }, { v: String(left), l: left === 1 ? 'day left, counting today' : 'days left, counting today', c: '#FFFFFF' }],
      rows: rows.map((r) => { const ok = r.q && r.n >= r.q; return { n: r.o.n, m: r.o.m, v: r.q ? r.n + ' of ' + r.q : String(r.n), c: !r.q ? '#48527A' : ok ? OK : BAD_, t: !r.q ? 'Employee count not loaded' : ok ? 'Minimum met' : r.q - r.n + ' to go', w: (r.q ? Math.max(2, Math.min(100, r.n / r.q * 100)) : 0) + '%', bc: ok ? '#00856F' : r.q && r.n / r.q >= 0.5 ? '#FFB800' : '#D93A1A', open: r.o.open,
        past: [1, 2, 3].map((k) => { const a = addDay(w0, -7 * k), x = sold(r.o, a), good = r.q && x >= r.q; return { l: mon(a), v: x, bg: good ? '#DDF5EE' : '#F2F5FC', fg: good ? '#00574A' : '#0A1033' }; }) }; }) },
      mon(w0) + ' to ' + mon(addDay(w0, 6)) + '. The minimum is 1 HTP per employee each week, store manager included.'];
  }
  // The same two boards for the market: every district, or one district's stores.
  ccFloorViews() {
    const { ccApp, ccFD, aiaR } = this.state, aia = ccApp === 'aia', out = { fH: aia ? 'Missed AIA opportunities' : 'HTP this week', fAia: false, fHtp: false, fa: { rows: [], big: [], ranges: [] }, fh: { rows: [], big: [] }, fP: '', fWait: '', fPick: [] };
    if (!aia && ccApp !== 'htp') return out;
    if (!FIELD) { out.fWait = FIELDBAD ? "The district numbers can't be reached right now. This page keeps trying." : 'Loading every district'; return out; }
    const go = (i) => () => { this.setState({ ccFD: i, dir: 'fwd' }); this.top(); }, all = FIELD.s, L = ccFD < 0 ? CD.map((c, i) => { const q = all.filter((o) => o.d === i); return { n: c[0].replace('Cincinnati KPIrates', 'Cincinnati'), m: c[1] + ', ' + q.length + ' stores', q: q.every((o) => o.q) ? q.reduce((a, o) => a + o.q, 0) : 0, h: q.flatMap((o) => o.h), open: go(i) }; }) : all.filter((o) => o.d === ccFD).map((o) => ({ ...o, open: () => {} }));
    out.fPick = [[-1, 'All districts'], ...CD.map((c, i) => [i, c[0].replace('Cincinnati KPIrates', 'Cincinnati')])].map(([i, name]) => ({ name, on: i === ccFD, bg: i === ccFD ? 'var(--navy)' : 'transparent', fg: i === ccFD ? '#FFFFFF' : '#0A1033', pick: go(i) }));
    if (aia) { [out.fa, out.fP] = this.aiaBoard(L, FIELD.day, aiaR); out.fAia = true; } else { [out.fh, out.fP] = this.htpBoard(L, FIELD.day, ccFD < 0 ? all : L); out.fHtp = true; }
    if (ccFD < 0) out.fP += ' Tap a district to see its stores.';
    return out;
  }
  needViews() {
    const { needV, aiaR } = this.state;
    const out = { needSeg: this.seg(['Daily needs', 'Missed AIA', 'HTP this week'], needV, 'needV'), nvDay: !needV, nvAia: needV === 1, nvHtp: needV === 2, needH: ['Daily needs by store', 'Missed AIA opportunities', 'HTP this week'][needV], aia: { rows: [], big: [], ranges: [] }, htp: { rows: [], big: [] }, needP: needV ? '' : "Today against today's need at " + ['90%', '100%', '120%'][this.state.tier] };
    if (!DAY) return out;
    const items = ORD.map((i) => ({ n: S[i].n, m: S[i].m, q: needV === 2 ? staff(i) : 0, h: HIST[i].map((r) => [r[0], r[6], r[7], r[9] + r[11]]), open: () => this.open(i) }));
    if (needV === 1) [out.aia, out.needP] = this.aiaBoard(items, DAY, aiaR);
    if (needV === 2) [out.htp, out.needP] = this.htpBoard(items, DAY, items);
    return out;
  }
  // Finished months: totals, goals and rankings, with the move since the month before.
  review() {
    const { rankV, revM, revK } = this.state, out = { rankSeg: this.seg(['This month', 'Monthly review'], rankV, 'rankV'), rkNow: !rankV, rkPast: rankV === 1, rev: { months: [], chips: [], tiles: [], rows: [], has: false, wait: '' } };
    if (rankV !== 1) return out;
    if (!PAST || !PAST.length) { out.rev.wait = PAST ? 'The first review appears once a month has finished.' : waiting('monthly', 'Monthly reviews'); return out; }
    const at_ = Math.min(revM, PAST.length - 1), P = PAST[at_], B = PAST[at_ + 1], full = (m) => say(m + '-01', { month: 'long', year: 'numeric' }), mine = (X) => NUM.filter((n) => X.stores[n]), sumOf = (X, f) => mine(X).reduce((a, n) => a + f(X.stores[n]), 0);
    const goaled = (X) => mine(X).every((n) => X.stores[n].g), score = (s) => s.g ? s.v[1] / s.g[1] * 0.3 + s.v[3] / s.g[3] * 0.25 + s.v[0] / s.g[0] * 0.2 + s.v[2] / s.g[2] * 0.1 + (s.opps ? s.accy / s.opps / 55 : 0) * 0.15 : NaN;
    const KP = [['Overall', score, pct], ...[[0, 'Revenue', 0], [1, 'New voice', 1], [2, 'Upgrades', 2], [3, 'Internet', 3], [4, 'Accessories', 4]].map(([k, n, g]) => [n, (s) => s.g ? s.v[k] / s.g[g] : NaN, pct, k]), ['HTP', (s) => s.v[5], String], ['PPV CR', (s) => s.v[1] / s.guests, p1], ['AIA CR', (s) => s.aia / s.green, p1]];
    const [name, f, fmt, k] = KP[revK], order = (X) => mine(X).map((n) => ({ n, x: f(X.stores[n]) })).filter((r) => isFinite(r.x)).sort((a, b) => b.x - a.x), place = (L, r) => 1 + L.filter((q) => q.x > r.x + 1e-9).length, L = order(P), W = B ? order(B) : [], top = Math.max(1e-9, ...L.map((r) => r.x));
    const rows = L.map((r) => { const p = place(L, r), w = W.find((q) => q.n === r.n), mv = w ? place(W, w) - p : null, s = P.stores[r.n]; return { p, mv, n: NAMES[at(r.n)], m: called(s.sm) || S[at(r.n)].m, v: fmt(r.x), of: k === undefined ? '' : val(k, Math.round(s.v[k])) + ' of ' + val(k, Math.round(s.g[k])), w: Math.max(2, r.x / top * 100) + '%', bg: ['#FFB800', '#C9D2EA', '#F0A97E'][p - 1] || '#F2F5FC', bc: p === 1 ? '#FFB800' : cin() ? '#1F3BFF' : 'var(--pri)', mt: mv === null ? '' : mv > 0 ? 'Up ' + mv : mv < 0 ? 'Down ' + -mv : 'Same', mc: mv > 0 ? OK : mv < 0 ? BAD_ : '#48527A' }; });
    const best = mine(P).map((n) => ({ n, x: score(P.stores[n]) })).filter((r) => isFinite(r.x)).sort((a, b) => b.x - a.x)[0], climb = rows.filter((r) => r.mv > 0).sort((a, b) => b.mv - a.mv)[0], g = goaled(P);
    out.rev = { has: true, wait: '', months: this.chips(PAST.map((x) => full(x.m)), at_, 'revM'), chips: this.chips(KP.map((x) => x[0]), revK, 'revK'), title: full(P.m), sub: P.final ? 'Final numbers' : 'Numbers loaded so far. The final ones are still coming', name,
      star: best ? NAMES[at(best.n)] : '', hasStar: !!best, starM: best ? called(P.stores[best.n].sm) || S[at(best.n)].m : '', starV: best ? pct(best.x) : '', climb: climb ? climb.n + ' moved up ' + climb.mv + ' in ' + (name === 'Overall' ? 'the overall ranking' : name) + ' from ' + say(B.m + '-01', { month: 'long' }) + '.' : B ? '' : 'Moves up and down start with the next month.',
      tiles: [...NAME.map((n, j) => { const v = sumOf(P, (s) => s.v[j]), q = j < 5 && g ? sumOf(P, (s) => s.g[j]) : 0; return { n, c: COL[j], v: cval(j, v), s: q ? pct(v / q) + ' of ' + cval(j, q) : 'sold', sc: q ? v / q >= 0.9 ? OK : BAD_ : '#48527A' }; }), { n: 'PPV CR', c: COL[1], v: p1(sumOf(P, (s) => s.v[1]) / sumOf(P, (s) => s.guests)), s: cnum(sumOf(P, (s) => s.guests)) + ' guests', sc: '#48527A' }, { n: 'AIA CR', c: COL[3], v: p1(sumOf(P, (s) => s.aia) / sumOf(P, (s) => s.green)), s: cnum(sumOf(P, (s) => s.green)) + ' green checks', sc: '#48527A' }], rows, note: revK === 0 ? 'Overall uses the Top store belt weights: Voice 30%, Internet 25%, Revenue 20%, Upgrades 10%, accessories per opp 15%.' : k !== undefined ? "Ranked by % of each store's own goal." : '' };
    return out;
  }
  needCard(i) {
    const d = i < 0, t = this.state.tier, k = NAME.map((name, x) => {
      const a = dayOf(i, x), n = needOf(i, x), met = a >= n[t], p = met ? 100 : n[t] > 0 ? a / n[t] * 100 : 0;
      return { name, icon: ICON[x], ic: d ? '#FFCE4A' : COL[x], met, m90: a >= n[0], a: met ? 'Met' : val(x, a), b: met ? val(x, a) : n[t] >= 0 ? 'of ' + val(x, n[t]) : 'today, no goal yet', ac: met ? (d ? '#6FE3C1' : OK) : 'inherit', c: met ? (d ? '#6FE3C1' : '#00856F') : p >= 50 ? '#FFB800' : d ? '#FF7A5C' : '#D93A1A', w: Math.max(2, p) + '%' };
    });
    return { n: d ? 'District total' : S[i].n, m: d ? 'All ' + NUM.length + ' stores' : S[i].m, k, met: k.filter((x) => x.met).length, all: k.every((x) => x.m90), bg: d ? 'var(--navy)' : '#FFFFFF', fg: d ? '#FFFFFF' : '#0A1033', sub: d ? '#C5CEEC' : '#48527A', track: d ? TRACK : '#E3E8F5' };
  }
  which() { return this.state.tab === 'cc' ? 'cc' : 'gm'; }
  tap(n) {
    const { pin, gmWait } = this.state, w = this.which(); if (gmWait[w] || this.state[w + 'Open'] || pin.length > 3) return;
    const p = pin + n; this.setState({ pin: p, gmShake: false }); if (p.length < 4) return;
    this.unlock(w, { code: p }); }
  phone(w) {
    const { pin, gmMsg, gmWait, gmShake } = this.state, gmOpen = this.state[w + 'Open'], d = new Date(), del = () => this.setState({ pin: this.state.pin.slice(0, -1) });
    return { locked: !gmOpen, open: gmOpen, count: pin.length, sub: gmOpen ? w === 'cc' ? 'Every district on one screen' : 'Unlocked' : 'Locked. Enter your passcode to open it.', msg: gmWait[w] ? 'Try again ' + gmWait[w] : pin.length > 3 ? 'Checking' : gmMsg && !pin ? gmMsg : 'Enter Passcode', apps: w === 'gm' && gmOpen ? apps() : [], dotCls: gmShake ? 'duoshake' : '',
      date: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ ?[AP]M/, ''),
      dots: [0, 1, 2, 3].map((i) => ({ bg: i < pin.length ? '#FFFFFF' : 'transparent' })), keys: ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'].map((l, i) => ({ n: String(i + 1), l, tap: () => this.tap(String(i + 1)) })),
      zero: () => this.tap('0'), del, clear: () => this.setState({ pin: '', gmShake: false }), lock: () => this.shut(w, ''),
      note: gmOpen ? w === 'cc' ? 'Tap an app to open it. Tap Apps at the bottom to come back here.' : 'Tap an app to open it. It stays unlocked in this tab for up to 12 hours.' : 'Tap the numbers, or type them on a keyboard.' };
  }
  ccOpen1(id) { this.setState({ ccApp: id, ccD: -1, ccFD: -1, ccMo: -1, ccBelt: '', dir: 'fwd' }); this.top(); if (id === 'aia' || id === 'htp') loadField(); }
  ccTable(o, d, full) {
    const key = o.k + (full ? 'f' : ''), all = this.state.ccAll[key], cap = full ? 15 : 60, hit = (q) => d < 0 || (q[0] >> d) & 1, rows = o.r.filter(hit), K = [null, OK, AMB, BAD_];
    const row = (q) => ({ bg: 'transparent', c: q.slice(1).map((c, i) => Array.isArray(c) ? ctd(c[0], K[c[1]], 'left', c[1] ? 700 : 500) : ctd(c, null, 'left', i ? 500 : 600, c.length > 40 ? 'pre-line' : 'nowrap')) }), hd = (h) => h.map((v) => ({ v, a: 'left' })), sub = o.sub ? o.sub.r.filter(hit) : [];
    return { title: o.l, note: rows.length ? o.n : '', full, has: rows.length > 0, none: !rows.length, noneT: d < 0 ? 'Nothing to show right now.' : 'Nothing for ' + CD[d][0] + ' right now.', h: hd(o.h), r: (all ? rows : rows.slice(0, cap)).map(row), more: !all && rows.length > cap, moreT: 'Show all ' + rows.length + ' rows', all: () => this.setState({ ccAll: { ...this.state.ccAll, [key]: true } }),
      hasSub: sub.length > 0, sub: o.sub ? { h: hd(o.sub.h), r: sub.map(row) } : { h: [], r: [] }, sel: String(d), opts: [{ v: '-1', n: 'All districts' }, ...CD.map((x, i) => ({ v: String(i), n: x[0] }))], filter: (e) => this.setState({ ccF: { ...this.state.ccF, [o.k]: +e.target.value } }) };
  }
  ccNav() {
    const go = {}; CAPPS.forEach((a) => { go[a[0]] = () => this.ccOpen1(a[0]); });
    return { go, home: () => { this.setState({ ccApp: 'overview', ccD: -1, ccMo: -1, dir: 'back' }); this.top(); } };
  }
  ccViews() {
    if (!CC.s.length) { const view = { wait: true }; return { ...this.ccNav(), v: view, waitT: CCBAD ? "The market numbers can't be reached right now. This page keeps trying." : 'Loading the market numbers' }; }
    const { ccApp, ccD, ccMo, ccFloor, ccDays, ccDayD, ccOpsD, ccCat, ccF, ccBelt, tier } = this.state, d = ccD, L = cst(d), t = (i) => csum(L, (x) => x[7][i]), isD = d >= 0, set = (o) => () => this.setState(o);
    const g = t(1), ppv = t(3), aia = t(4), gr = t(5), gp = Math.max(0, Math.ceil(0.04 * g - 1e-9) - ppv), ga = Math.max(0, Math.ceil(0.1 * gr - 1e-9) - aia), c = (x) => x ? '#8FF0D2' : '#FFC0B0', ok = (x) => x ? OK : BAD_;
    const byRev = [0, 1, 2, 3, 4].sort((a, b) => CC.m[b].rev[2] - CC.m[a].rev[2]), early = !!CC.early, ranked = (early ? [] : CC.s.slice()).sort((a, b) => b[5] - a[5]);
    const br = (x, i, sub, tag) => { const id = tag + x[0]; return { n: x[0], m: sub, place: i + 1, first: tag === 'b' && i === 0, open: ccBelt === id, bg: tag === 'b' && i === 0 ? 'var(--pri)' : 'transparent', rc: tag === 'b' && i === 0 ? '#FFCE4A' : '#C5CEEC', mc: tag === 'b' && i === 0 ? '#FFFFFF' : '#C5CEEC', c: tag === 'b' && i === 0 ? '#FFB800' : x[5] >= 90 ? '#6FE3C1' : '#FF9E8A', w: Math.min(100, x[5] / 1.6) + '%', score: cpc(x[5]), toggle: set({ ccBelt: ccBelt === id ? '' : id }),
      parts: [['Voice 30%', x[3][0], 30], ['Internet/AIA 25%', x[3][2], 25], ['Revenue 20%', x[3][3], 20], ['Upgrade/Data 10%', x[3][1], 10], ['Accy/opp 15%', x[4] / 55 * 100, 15]].map(([l, p, w], j) => ({ l, v: j === 4 ? '$' + x[4].toFixed(2) : cpc(p), pts: (p * w / 100).toFixed(1), c: p >= 90 ? '#6FE3C1' : '#FF9E8A' })) }; };
    const fl = (n, q, bg) => { const u = (i) => csum(q, (x) => x[7][i]), G = u(1); return { bg, c: [ctd(n, null, 'left', 800), ctd(p1(u(2) / G)), ctd(p1(u(3) / G), ok(u(3) / G >= 0.04), 0, 700), ctd(p1(u(4) / u(5)), ok(u(4) / u(5) >= 0.1), 0, 700), ctd(p1(u(6) / G)), ctd(u(2)), ctd(cnum(G)), ctd(usd(u(0))), ctd('$' + (u(0) / G).toFixed(2)), ctd(usd(u(7))), ctd(u(8))] }; };
    const nc = (i) => { const D = i < 0, k = NAME.map((name, x) => { const { v, n } = cneed(i, CK[x]), met = v >= n[tier], p = met ? 100 : n[tier] > 0 ? v / n[tier] * 100 : 0; return { name, icon: ICON[x], ic: D ? '#FFCE4A' : COL[x], met, m90: v >= n[0], a: met ? 'Met' : cval(x, v), b: met ? cval(x, v) : n[tier] >= 0 ? 'of ' + cval(x, n[tier]) : 'today, no goal yet', ac: met ? (D ? '#6FE3C1' : OK) : 'inherit', c: met ? (D ? '#6FE3C1' : '#00856F') : p >= 50 ? '#FFB800' : D ? '#FF7A5C' : '#D93A1A', w: Math.max(2, p) + '%' }; });
      return { n: D ? 'Market total' : CD[i][0], m: D ? 'All 5 districts' : CD[i][1], k, met: k.filter((x) => x.met).length, all: k.every((x) => x.m90), bg: D ? 'var(--navy)' : '#FFFFFF', fg: D ? '#FFFFFF' : '#0A1033', sub: D ? '#C5CEEC' : '#48527A', track: D ? TRACK : '#E3E8F5' }; };
    const dd = (x, i) => x[6][i] < 0 ? 999 : x[6][i], pill = (n) => n > 900 ? ['No sale', '#FFE1DA', '#99260A'] : n === 0 ? ['Today', '#DDF5EE', '#00574A'] : [n + (n === 1 ? ' day' : ' days'), n >= 3 ? '#FFE1DA' : '#FFF0C7', n >= 3 ? '#99260A' : '#6B4700'];
    const dayL = ccDays ? cst(ccDayD) : CC.s, view = {}; CAPPS.forEach((a) => { view[a[0]] = a[0] === ccApp; }); view.soon = ccApp === 'motus' || ccApp === 'bi';
    const { go, home } = this.ccNav();
    const risk = CC.risk.map(([n, q, v, i, min, amt]) => ({ n, s: CC.s[q], v, i, min, amt })), ccMon = CC.today ? say(CC.today, { month: 'long' }) : '', full = ccCat === 'all', cat = OPS.find((o) => o.k === ccCat), cnt = (o) => o.r.filter((q) => ccOpsD < 0 || (q[0] >> ccOpsD) & 1).length;
    return { ...this.ccFloorViews(), go, v: view, soonN: (CAPPS.find((a) => a[0] === ccApp) || ['', ''])[1], home,
      isD, isM: !isD, allD: () => { this.setState({ ccD: -1, dir: 'back' }); this.top(); }, h1: isD ? CD[d][0] : "Today against the market's needs", p1: isD ? CD[d][1] + ', ' + L.length + ' stores. Today against its needs.' : 'Market Director, all 5 districts and ' + CC.s.length + ' stores. ' + leftText(CC.left, ccMon) + '.', early: CC.noGoal ? /^(overview|rank|crash|needs)$/.test(ccApp) : early && (ccApp === 'rank' || ccApp === 'crash' || (ccApp === 'overview' && isD)), earlyT: CC.noGoal ? ccMon + " goals aren't loaded yet. Needs, % to goal and rankings fill in once they are." : 'Store % to goal and rankings start once the first day of the month has posted.', nS: CC.s.length, at: CC.at ? say(CC.today, { month: 'short', day: 'numeric' }) + ', ' + clock(CC.at) : 'just now', riskP: 'Sellers below a bonus qualifier for the month.' + (CC.snap ? ' Snapshot from ' + CC.snap + '.' : ''), opsP: opsFrom(OPS), also: isD ? "The need is where the day started, before today's sales." : "The need is the whole market's goal against its sales, so a district that's ahead helps cover one that's behind.",
      top: [{ v: usd(t(0)), l: isD ? 'revenue today' : 'market revenue today' }, { v: cnum(g), l: 'guests' }, { v: p1(t(2) / g), l: 'total close rate' }, { v: t(8), l: 'HTP sold' }],
      cr: [{ v: p1(ppv / g), l: 'PPV CR (' + ppv + ' of ' + cnum(g) + ' guests)', c: c(ppv / g >= 0.04) }, { v: !g ? '—' : gp ? '+' + gp + ' PPV' : 'Hit', l: 'gap to 4% PPV CR', c: c(!gp) }, { v: p1(aia / gr), l: 'AIA CR (' + aia + ' of ' + gr + ' AIA green)', c: c(aia / gr >= 0.1) }, { v: !gr ? '—' : ga ? '+' + ga + ' AIA' : 'Hit', l: 'gap to 10% AIA CR', c: c(!ga) }],
      gauges: [0, 1, 2, 3, 4].map((k) => { const { v, n } = cneed(d, CK[k]); return dial(k, v, n, cval); }), month: NAME.map((name, x) => { const p = cpaced(d, CK[x]), a = csum(cds(d), (i) => CC.m[i][CK[x]][0]), q = csum(cds(d), (i) => CC.m[i][CK[x]][1]); return { name, c: COL[x], pct: cpc(p), pc: ccol(p), w: Math.min(100, p / 1.2) + '%', of: q > 0 ? cval(x, a) + ' of ' + cval(x, q) : cval(x, a) + ' so far', plain: isD, front: !isD && ccMo !== x, back: !isD && ccMo === x, span: !isD && ccMo === x ? '1 / -1' : 'auto', flip: () => this.flip(x, 'ccMo') }; }),
      made: CC.m.filter((x) => x.rev[2] >= 90).length, fleet: byRev.map((i) => { const p = CC.m[i].rev[2]; if (!cgo(i, 'rev')) return { n: CD[i][0], m: CD[i][1], v: '—', w: '0%', c: '#48527A', txt: usd(CC.m[i].rev[0]) + ' so far. No goal loaded yet', open: () => { this.setState({ ccD: i, ccMo: -1, dir: 'fwd' }); this.top(); } }; return { n: CD[i][0], m: CD[i][1], v: cpc(p), w: Math.min(100, p / 1.2) + '%', c: p >= 100 ? OK : p >= 90 ? AMB : BAD_, txt: [['Voice', 'voice'], ['Upg', 'ups'], ['Net', 'net'], ['Accy', 'accy'], ['HTP', 'htp']].map(([n, k]) => n + ' ' + Math.round(CC.m[i][k][2] - (CC.m[i][k][2] < 90 && CC.m[i][k][2] >= 89.5 ? 1 : 0)) + '%').join(', '), open: () => { this.setState({ ccD: i, ccMo: -1, dir: 'fwd' }); this.top(); } }; }),
      floorSeg: cseg([[0, 'Market total'], [1, 'By district']], ccFloor, (v) => this.setState({ ccFloor: v })), floorM: !ccFloor, floorD: !!ccFloor,
      floorC: [['Total CR', p1(t(2) / g), t(2) + ' of ' + cnum(g) + ' guests'], ['PPV CR', p1(ppv / g), ppv + ' of ' + cnum(g) + ' guests', ok(ppv / g >= 0.04)], ['AIA CR', p1(aia / gr), aia + ' of ' + gr + ' AIA green', ok(aia / gr >= 0.1)], ['Upgrade CR', p1(t(6) / g), t(6) + ' of ' + cnum(g) + ' guests'], ['Opportunities', t(2), 'today'], ['Guests in', cnum(g), 'today'], ['Revenue so far', usd(t(0)), 'today'], ['Revenue per guest', '$' + (t(0) / g).toFixed(2), 'today'], ['Accessory revenue', usd(t(7)), 'today'], ['HTP sales', t(8), 'today']].map(([l, v, s, k]) => ({ l, v, s, c: k || '#0A1033' })),
      floorT: { h: cth(['District', 'Total CR', 'PPV CR', 'AIA CR', 'Upgrade CR', 'Opps', 'Guests', 'Revenue', 'Rev per guest', 'Accy rev', 'HTP']), r: [0, 1, 2, 3, 4].map((i) => fl(CD[i][0], cst(i), 'transparent')).concat([fl('Market', CC.s, '#E9EDF9')]) },
      crew: { h: cth(['Store', 'Manager', 'Revenue today', 'Guests', 'Revenue', 'Voice', 'Internet', 'Upgrades', 'Score']), r: L.slice().sort((a, b) => b[3][3] - a[3][3]).map((x) => ({ bg: 'transparent', c: [ctd(x[0], null, 'left', 800), ctd(x[1], '#48527A'), ctd(usd(x[7][0])), ctd(x[7][1]), ...[3, 0, 2, 1].map((k) => early ? ctd('—', '#48527A') : ctd(cpc(x[3][k]), ccol(x[3][k]), 0, 700)), early ? ctd('—', '#48527A') : ctd(cpc(x[5]), ccol(x[5]), 0, 800)] })) },
      belt: ranked.map((x, i) => br(x, i, x[1] + ', ' + CD[x[2]][0], 'b')), low: ranked.slice(-5).reverse().map((x, i) => br(x, i, x[1] + ', ' + CD[x[2]][0], 'l')), lows: [0, 1, 2, 3, 4].map((i) => ({ n: CD[i][0], r: ranked.filter((x) => x[2] === i).slice(-3).reverse().map((x, k) => br(x, k, x[1], 'd')) })),
      top3: [['Voice', 0, 1], ['Upgrade', 1, 2], ['Internet', 2, 3], ['Revenue', 3, 0]].map(([name, k, col]) => ({ name, c: COL[col], rows: (early ? [] : CC.s.slice()).sort((a, b) => b[3][k] - a[3][k]).slice(0, 3).map((x, i) => ({ place: i + 1, n: x[0], m: CD[x[2]][0], v: cpc(x[3][k]), bg: ['#FFB800', '#C9D2EA', '#F0A97E'][i] })) })),
      needs: [-1, 0, 1, 2, 3, 4].map(nc),
      riskT: [0, 1, 2, 3, 4].map((i) => { const n = risk.filter((x) => x.s[2] === i).length; return { n: CD[i][0], v: n, bg: n ? '#FFFFFF' : '#DDF5EE', fg: n ? '#0A1033' : '#00574A', s: n ? 'of ' + CC.tot[i] + ' sellers short' : 'All ' + CC.tot[i] + ' sellers qualify' }; }),
      risk: [0, 1, 2, 3, 4].map((i) => { const q = risk.filter((x) => x.s[2] === i).sort((a, b) => (a.v + a.i) - (b.v + b.i) || a.n.localeCompare(b.n)); return { n: CD[i][0], has: q.length > 0, p: (q.length ? q.length + ' of ' + CC.tot[i] + ' sellers below a bonus qualifier' : 'All ' + CC.tot[i] + ' sellers meet both minimums') + (i === 0 && q.some((x) => x.amt) ? '. ' + usd(csum(q, (x) => x.amt || 0)) + ' in bonus at risk' : ''), h: cth(['Seller', 'Short on', 'Store', 'New voice', 'Internet', ...(i === 0 ? ['$ at risk'] : [])]), r: q.map((x) => ({ bg: 'transparent', c: [ctd(x.n, null, 'left', 800), ctd([x.v < x.min ? x.min - x.v + ' new voice' : '', x.i < 1 ? '1 internet' : ''].filter(Boolean).join(' + '), BAD_, 0, 700), ctd(x.s[0], '#48527A'), ctd(x.v + ' / ' + x.min), ctd(x.i), ...(i === 0 ? [ctd(x.amt == null ? 'Not in estimator' : usd(x.amt), x.amt ? BAD_ : '#48527A', 0, 800)] : [])] })) }; }),
      scope: ccOpsD < 0 ? 'Market-wide' : CD[ccOpsD][0], opsD: cseg([[-1, 'Market'], ...CD.map((x, i) => [i, x[0]])], ccOpsD, (v) => this.setState({ ccOpsD: v, ccF: {} })), tiles: OPS.map((o) => ({ name: o.l, n: cnt(o), on: o.k === ccCat, bg: o.k === ccCat ? '#0A1033' : '#FFFFFF', fg: o.k === ccCat ? '#FFFFFF' : '#0A1033', pick: () => { this.setState({ ccCat: o.k === ccCat ? '' : o.k }); if (o.k !== ccCat) setTimeout(() => { try { document.getElementById('ccrows').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 60); } })),
      fullGo: set({ ccCat: full ? '' : 'all', ccF: {} }), fullOn: full, fullBg: full ? 'var(--navy)' : 'transparent', fullFg: full ? '#FFFFFF' : '#0A1033', fullT: full ? 'Close full view' : 'Full view: every category', hint: !ccCat, ops: ccApp !== 'ops' ? [] : full ? OPS.map((o) => this.ccTable(o, ccF[o.k] === undefined ? ccOpsD : ccF[o.k], true)) : cat ? [this.ccTable(cat, ccOpsD, false)] : [],
      daySeg: cseg([[0, 'Market'], [1, 'By district']], ccDays, (v) => this.setState({ ccDays: v })), dayDist: !!ccDays, dayPick: cseg(CD.map((x, i) => [i, x[0]]), ccDayD, (v) => this.setState({ ccDayD: v })),
      dayT: { h: cth(['District', 'New voice', 'Longest', 'AIA', 'Longest', 'HTP', 'Longest']), r: [0, 1, 2, 3, 4].map((i) => { const q = cst(i); return { bg: i === ccDayD ? '#FFF6DC' : 'transparent', c: [ctd(CD[i][0], null, 'left', 800), ...[0, 1, 2].flatMap((k) => { const w = Math.max(...q.map((x) => dd(x, k))); return [ctd(q.filter((x) => x[6][k] === 0).length + ' of ' + q.length), ctd(pill(w)[0], pill(w)[2], 0, 700)]; })] }; }) },
      since: [['New voice (PPV)', 0, '#C2127A'], ['AIA', 1, '#00705F'], ['HTP', 2, '#0A1033']].map(([n, k, bg]) => { const q = dayL.slice().sort((a, b) => dd(b, k) - dd(a, k) || a[0].localeCompare(b[0])), sold = q.filter((x) => x[6][k] === 0).length, sh = ccDays ? q : q.filter((x) => x[6][k] !== 0).slice(0, 12), w = dd(q[0], k), rest = q.length - sh.length;
        return { n, bg, w: w > 900 ? '—' : w, ws: w ? (w === 1 ? 'day, ' : 'days, ') + q[0][0] : 'Every store sold today', sold: sold + ' of ' + q.length + ' stores sold today', rest: rest ? '+ ' + rest + ' more, including ' + sold + ' that sold today' : '', r: sh.map((x) => { const [v, b, cl] = pill(dd(x, k)); return { n: x[0], s: ccDays ? x[1] : x[1] + ', ' + CD[x[2]][0], v, b, c: cl }; }) }; }) };
  }
  async unlock(w, body) {
    const r = await post('v3auth', { door: w, ...body }), b = r.b || {};
    if (r.s === 200 && b.ok) { TOKENS.set(w, b.token); if (w === 'gm') { GMLINKS = b.links || []; try { if (b.face) sessionStorage.setItem('gm-token', b.face); } catch (e) {} } this.setState({ [w + 'Open']: true, pin: '', gmMsg: '', gmShake: false }); if (w === 'cc') loadCC(true); return; }
    if (body.token) { if (r.s === 401) TOKENS.set(w, ''); return; }
    const wait = r.s === 429 ? b.wait || 30 : 0;
    this.setState({ pin: '', gmShake: !!wait || r.s === 401, gmMsg: r.s === 401 ? 'Wrong passcode, try again' : wait ? '' : "Couldn't check that. Try again" });
    if (wait) { const until = Date.now() + wait * 1000, tick = () => { const s = Math.ceil((until - Date.now()) / 1000), g = { ...this.state.gmWait }; if (s <= 0) delete g[w]; else g[w] = s > 90 ? 'in ' + Math.ceil(s / 60) + ' minutes' : 'in ' + s + (s === 1 ? ' second' : ' seconds'); this.setState({ gmWait: g, gmShake: false }); if (s > 0) setTimeout(tick, s > 90 ? 15000 : 1000); }; tick(); }
  }
  // Locking also throws away everything that door had loaded.
  shut(w, msg) { TOKENS.set(w, ''); if (w === 'gm') { GMLINKS = []; try { sessionStorage.removeItem('gm-token'); } catch (e) {} } else { CC = NOCC; OPS = []; OPSWAIT = true; FIELD = null; } this.setState({ [w + 'Open']: false, pin: '', gmMsg: msg, ...(w === 'cc' ? { ccApp: 'overview', ccD: -1, ccCat: '', ccBelt: '' } : {}) }); }
  // at = one store's place in the district, or -1 for every store
  opsPage(at = this.state.opsAt, opsCat = this.state.opsCat) {
    const one1 = at >= 0, LIST = one1 ? COPS.map((o) => onlyStore(o, NUM[at])) : COPS, CLS = one1 ? [CLOSE[at]] : CLOSE, SCN = one1 ? [SCAN[at]] : SCAN, MER = one1 ? MERCH.filter((m) => m.n === S[at].n) : MERCH, TIC = one1 ? TICKETS.filter((t) => t.n === NAMES[at]) : TICKETS, ROWS = one1 ? [at] : ORD;
    const n = (L, c) => [...L.join('')].filter((x) => x === c).length, miss = n(CLS, 'x'), scan = n(SCN, 'x'), low = MER.filter((m) => m.bad).length;
    const one = { close: [miss, 'missed'], scan: [scan, 'problems'], merch: [low, 'under 90%'], alive: [0, 'stores'], fac: [0, 'open'], shrink: [0, 'open'], nons: [0, ''], hyla: [0, ''], rest: [0, ''], comp: [0, ''], obs: [0, 'pieces'], eol: [0, 'to send'], count: [0, 'stores'], draw: [0, 'open'], s2s: [0, 'open'], note: [0, 'to send'] };
    const T = LIST.filter((o) => one[o.k] && !(o.gone && !o.r.length)).map((o) => { const p = one[o.k], v = /^(close|scan|merch)$/.test(o.k) ? p[0] : o.k === 'obs' ? opsPieces(o) : o.k === 'comp' && o.sub ? o.sub.r.length : o.r.length, soft = o.k === 'obs' || o.k === 'comp', on = opsCat === o.k; return { k: o.k, n: o.l, v: v || 'Clear', s: v ? p[1] || usd(opsAmount(o)) : '', on, bg: !v ? '#DDF5EE' : soft ? '#FFF0C7' : '#FFE1DA', fg: !v ? '#00574A' : soft ? '#6B4600' : '#99260A', ol: on ? '3px solid #1F3BFF' : 'none', hot: !!v, pick: () => this.setState({ opsCat: on ? '' : o.k }) }; });
    const cat = LIST.find((o) => o.k === opsCat), home = { n: 'All reports', v: T.filter((t) => t.hot).length, s: 'need attention', on: !cat, bg: 'var(--navy)', fg: '#FFFFFF', ol: !cat ? '3px solid #FFB800' : 'none', pick: () => this.setState({ opsCat: '' }) };
    const t = cat ? this.ccTable(cat, -1, false) : null; if (t && !t.has) t.noneT = one1 ? 'Nothing for ' + S[at].n + ' right now.' : 'Nothing open right now.';
    const hot = T.filter((t) => t.hot).length;
    return { opsLine: hot ? hot + (hot === 1 ? ' report needs' : ' reports need') + ' attention' : 'Every report is clear', opsOne: one1, opsSel: String(at), opsBack: one1 ? () => this.open(at) : () => {}, opsBackT: one1 ? S[at].n + ' store page' : '', opsPickAt: (e) => this.setState({ opsAt: +e.target.value }), opsOpts: [{ v: '-1', n: 'All ' + NUM.length + ' stores' }, ...ABC.map((i) => ({ v: String(i), n: S[i].n }))],
      opsTiles: COPS.length ? [home, ...T] : [], opsPick: !!t, opsHome: !t, opsBoards: t ? [t] : [], opsDays: DAYS, closeG: DAYS.length ? ROWS.map((i) => ({ n: S[i].n, d: closeOf(i) })) : [], scanG: DAYS.length ? ROWS.map((i) => ({ n: S[i].n, d: scanOf(i) })) : [], merch: MER, tickets: TIC,
      opsReport: OPSLAST ? say(addDay(OPSLAST, 1), { month: 'short', day: 'numeric' }) + ' report, results through ' + nice(OPSLAST) : COPS.length ? '' : waiting('v3ops', 'Ops reports'), closeN: !DAYS.length ? 'Not loaded yet' : miss ? miss + ' missed' : 'Every checklist done', scanN: !DAYS.length ? 'Not loaded yet.' : scan + (scan === 1 ? ' problem.' : ' problems.'), merchN: !MERCH.length ? 'Not loaded yet' : low ? low + ' under 90%' : 'Clear', tickN: !COPS.length ? 'Not loaded yet' : TIC.length ? TIC.length + ' open' : 'None open' };
  }
  renderVals() {
    const { tab, store, dir, belt, tier, range } = this.state, inStore = store >= 0 && READY, is = (x) => tab === x && !inStore && (READY || x === 'gm' || x === 'cc');
    return {
      pageBg: inStore && themeOf(store) ? themeOf(store).page : PAGE, cls: dir, isToday: is('today'), isStores: is('stores'), isStore: inStore, isRank: is('rank'), isNeeds: is('needs'), isStreaks: is('streaks'), isRisk: is('risk'), isOps: is('ops'), isCoach: is('coach'), isUkg: is('ukg'), isLive: is('live'), isCe: is('ce'), isGm: is('gm'), gm: this.phone('gm'), isCc: is('cc') && !(this.state.ccOpen && this.state.ccApp), isCcApp: is('cc') && this.state.ccOpen && !!this.state.ccApp, cv: is('cc') && this.state.ccOpen ? this.ccViews() : { go: {}, v: {} }, cc: this.phone('cc'), ccGo: () => { if (is('cc')) this.setState({ ccApp: '', ccD: -1, ccMo: -1, dir: 'back' }); else this.go('cc'); this.top(); }, ccBg: is('cc') ? 'var(--pri)' : 'transparent', ...this.ce(),
      mcols: (tab === 'cc' ? this.state.ccMo : this.state.mo) >= 0 ? 5 : 6,
      dist: { ...head(-1), month: month(-1).map((m, k) => { const open = this.state.mo === k; return { ...m, front: !open, back: open, span: open ? '1 / -1' : 'auto', flip: () => this.flip(k) }; }) }, made: S.filter((s, i) => s.d[0] >= needOf(i, 0)[0]).length,
      fleet: ORD.slice().sort((a, b) => S[b].d[0] - S[a].d[0]).map((i) => { const v = S[i].d[0], n = needOf(i, 0), hit = v >= n[1]; return { n: S[i].n, m: S[i].m, v: usd(v), w: (n[2] >= 0 ? n[2] ? Math.min(100, v / n[2] * 100) : 100 : 0) + '%', c: !(n[1] >= 0) ? '#48527A' : hit ? OK : v >= n[0] ? '#8A5A00' : BAD_, txt: !(n[1] >= 0) ? 'No goal loaded yet' : n[1] === 0 ? 'Need already met' : p1(v / n[1]) + (v < n[0] ? ', ' + usd(n[0] - v) + ' short of 90%' : v < n[1] ? ', ' + usd(n[1] - v) + ' to 100%' : ''), open: () => this.open(i) }; }),
      cards: ORD.map((i) => { const s = S[i], r = s.g[0] > 0 ? s.t[0] / s.g[0] : NaN; return { n: s.n, m: s.m, v: usd(s.d[0]), month: isFinite(r) ? Math.round(r < 0.9 && r >= 0.895 ? 89 : r * 100) + '%' : '—', mc: !isFinite(r) ? '#48527A' : r >= 0.9 ? OK : BAD_, chips: [['Voice', 1], [cin() ? 'AIA' : 'Internet', 3], ['HTP', 5]].map(([l, k]) => ({ t: l + ' ' + s.d[k], bg: s.d[k] ? '#DDF5EE' : '#FFE1DA', fg: s.d[k] ? '#00574A' : '#99260A' })), open: () => this.open(i) }; }),
      st: this.storePage(inStore ? store : 0, range), ranges: [[7, 'Last 7 days'], [14, 'Last 2 weeks'], [30, 'Last 30 days']].map(([n, name]) => ({ name, on: n === range, bg: n === range ? 'var(--navy)' : 'transparent', fg: n === range ? '#FFFFFF' : '#0A1033', pick: () => this.setState({ range: n }) })),
      goBack: () => { this.setState({ store: -1, tab: 'stores', dir: 'back' }); this.top(); },
      belt: BELT.map((b, i) => ({ n: b.n, m: b.m, parts: b.parts, place: i + 1, first: i === 0, open: belt === i, bg: i === 0 ? 'var(--pri)' : 'transparent', rc: i === 0 ? '#FFCE4A' : '#C5CEEC', mc: i === 0 ? '#FFFFFF' : '#C5CEEC', c: i === 0 ? '#FFB800' : b.score >= 0.9 ? '#6FE3C1' : '#FF9E8A', w: Math.min(100, b.score / 1.6 * 100) + '%', score: pct(b.score), toggle: () => this.setState({ belt: belt === i ? -1 : i }) })), top3: TOP3,
      tierName: ['90%', '100%', '120%'][tier], tiers: ['90%', '100%', '120%'].map((name, i) => ({ name, on: i === tier, bg: i === tier ? '#FFB800' : 'transparent', fg: i === tier ? '#0A1033' : '#FFFFFF', pick: () => this.setState({ tier: i }) })), needs: [-1, ...ORD].map((i) => this.needCard(i)),
      ...this.needViews(), ...this.review(),
      since: SINCE, streakRows: STREAKROWS, ...riskPage(), ...coachPage(), ...ukgPage(), ...this.opsPage(),
      mo: tab === 'cc' ? marketSides(this.state.ccOpen && this.state.ccApp === 'overview' && this.state.ccD < 0 && CC.m.length ? this.state.ccMo : -1, (i) => { this.setState({ ccD: i, ccMo: -1, dir: 'fwd' }); this.top(); }) : monthSides(tab === 'today' ? this.state.mo : -1, (i) => this.open(i)), hasColors: !cin(), colorsOn: !cin() && this.state.colors, colorsGo: () => { this.setState({ colors: !this.state.colors }); this.top(); }, colorsOff: () => this.setState({ colors: false }), colorNow: cin() ? '#1F3BFF' : MYCOLOR.get(KEY) || DC.own, colorAny: (e) => recolor(e.target.value),
      swatches: cin() ? [] : [[DC.name + "'s own color", ''], ...COLORS.filter((c) => c[1] !== DC.own)].map(([n, c]) => { const on = (MYCOLOR.get(KEY) || '') === c; return { n, c: c || DC.own, on, tick: on ? 1 : 0, ring: on ? 'var(--navy)' : 'transparent', pick: () => recolor(c) }; }),
      when: WHEN, nS: NUM.length, brandA: DC.brand[0], brandB: DC.brand[1], pics: !!DC.pics, fleetT: cin() ? 'The fleet' : 'The stores', topGap: DC.pics ? '-30px' : '16px', pic1: pic(0), pic2: pic(1), cupT: DC.faceoff ? DC.faceoff.cup : '', mon: DAY ? say(DAY, { month: 'long' }) : '', leftText: leftText(DLEFT, DAY ? say(DAY, { month: 'long' }) : ''), leftN: DLEFT + (DLEFT === 1 ? ' day left' : ' days left'), opsThru: OPSLAST ? nice(OPSLAST) : 'the last report',
      notice: tab === 'cc' ? '' : READY && NOGOAL ? say(DAY, { month: 'long' }) + " goals aren't loaded yet. Needs and % to goal fill in once they are." : READY && BAD ? "Can't reach the live numbers right now. Showing the last ones loaded (" + WHEN + ').' : '',
      loading: !READY && !/^(gm|cc)$/.test(tab), loadT: BAD ? "The live numbers didn't load." : 'Loading live numbers', loadBad: BAD, retry: () => { BAD = false; this.setState({}); refresh(true); },
      ...this.bar(tab),
    };
  }
}

/* ==================== start ==================== */
setDistrict(new URLSearchParams(location.search).get('d') || '');
const app = new V3();
// The address keeps the page you're on (#needs, #store-501), so Back works and a page can be bookmarked.
const hashOf = (s) => s.store >= 0 ? '#store-' + NUM[s.store] : '#' + s.tab + (s.tab === 'ops' && s.opsAt >= 0 ? '-' + NUM[s.opsAt] : '');
let moving = false;
function route(p) { if (moving) return; const h = hashOf(p.state); if (location.hash !== h) { if (location.hash || h !== '#today') history.pushState(null, '', h); } }
function follow() {
  const h = location.hash.slice(1), m = /^store-(\d+)$/.exec(h), i = m ? at(m[1]) : -1, q = /^ops-(\d+)$/.exec(h), tab = i >= 0 ? 'stores' : q ? 'ops' : TABS.some((t) => t[0] === h && !t[3]) || h === 'cc' ? h : 'today';
  moving = true; app.setState({ tab, store: i, opsAt: q ? at(q[1]) : -1, pin: '', gmShake: false, dir: 'back' }); moving = false;
}
window.addEventListener('popstate', () => { follow(); window.scrollTo(0, 0); });
document.addEventListener('keydown', (e) => {
  const w = app.state.tab; if ((w !== 'gm' && w !== 'cc') || app.state[w + 'Open'] || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); app.tap(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); app.setState({ pin: app.state.pin.slice(0, -1) }); }
});

const last = { main: 0, slow: 0, cc: 0, ops: 0 }; let busy = false;
async function refresh(now) {
  if (busy && !now) return; busy = true; const mine = KEY;
  try {
    const t = Date.now(), jobs = [], job = (u, f) => jobs.push(get(u).then((v) => { if (KEY !== mine) return; const k = u.split('?')[0]; FAIL[k] = !v; if (!v) last[/^v[23]data$|live$/.test(k) ? 'main' : 'slow'] -= /^v[23]data$|live$/.test(k) ? 80000 : 230000; try { f(v); settle(); } catch (e) { console.error(u, e); } app.paint(); }));
    if (now || t - last.main > 110000) { last.main = t; job(cin() ? 'v2data' : 'v3data?d=' + KEY, (v) => { if (takeMain(v)) { READY = true; BAD = false; } else BAD = true; }); if (DC.faceoff) job(DC.faceoff.feed, takeLive); }
    if (now || t - last.slow > 290000) { last.slow = t; job('repview?d=' + KEY, takeReps); job('atrisk', takeRisk); job('v3ops?d=' + KEY, takeOps); job('monthly?d=' + KEY, takePast); }
    await Promise.all(jobs);
  } finally { busy = false; }
}
async function loadCC(now) {
  // Command Center is open to everyone: no passcode, nothing to unlock.
  if (!app.state.ccOpen) return;
  const t = Date.now(), ask = async (part, f) => { const r = await post('v3cc', { part }); f(r.s === 200 ? r.b : null); app.paint(); }, jobs = [];
  if (now || t - last.cc > 110000) { last.cc = t; jobs.push(ask('main', (b) => { if (b && b.s && b.s.length) { CC = b; CCBAD = false; } else { CCBAD = true; last.cc = t - 80000; } })); }
  if (now || t - last.ops > 290000) { last.ops = t; jobs.push(ask('ops', (b) => { OPSWAIT = false; if (b && b.ops) OPS = b.ops; else last.ops = t - 260000; })); }
  await Promise.all(jobs);
}
let fieldAt = 0;
async function loadField() {
  if (!app.state.ccOpen || !/^(aia|htp)$/.test(app.state.ccApp) || Date.now() - fieldAt < 110000) return; fieldAt = Date.now();
  const k = ['kpod-goats', 'michiana', 'sw-michigan', 'toledo'], [main, reps, ops] = await Promise.all([Promise.all([get('v2data'), ...k.map((d) => get('v3data?d=' + d))]), Promise.all(['cincinnati', ...k].map((d) => get('repview?d=' + d))), get('v3ops?d=cincinnati')]);
  if (!app.state.ccOpen) return;
  if (main.every((v) => v && v.rows) && CC.s.length) { takeField(main, reps, ops); FIELDBAD = false; } else { FIELDBAD = true; fieldAt -= 80000; }
  app.paint();
}
const tick = () => { if (document.hidden) return; refresh(); loadCC(); loadField(); if (/^(gm|cc)$/.test(app.state.tab)) app.paint(); };
setInterval(tick, 20000);
// Left open for hours: pick up the latest version on return.
let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); return; } if (hid && navigator.onLine !== false && Date.now() - hid > 4 * 36e5) return location.reload(); tick(); });
follow();
refresh(true);
// Used by the design preview to move between districts without leaving the page.
window.V3_GO = (k) => { setDistrict(k); app.state.opsCat = ''; app.state.opsAt = -1; app.state.mo = -1; app.state.ccMo = -1; app.state.colors = false; app.state.belt = -1; app.state.ceStore = -1; app.setState({ tab: 'today', store: -1, dir: 'back' }); refresh(true); window.scrollTo(0, 0); };
['gm'].forEach((w) => { const t = TOKENS.get(w); if (t) app.unlock(w, { token: t }); });
loadCC(true);
})();
