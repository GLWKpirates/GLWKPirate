// Rep View (/rep-view/?d=<district>). Public and READ-ONLY: GET only, no writes, no SQL from the browser.
// The weekday 10 AM task saves the raw Alliance Results pull (CE Scorecard + Actuals/Quality CE + Goals Sellers,
// all 5 districts) into rep_view (district 'all', column raw). This parses it for one district.
// Store managers are tagged from the latest real-time rows (rt_daily.manager_name); display-name fixes
// come from app_secrets 'repview_aliases'. No names or numbers live in this file.
var gone = require('../lib/v3.js').gone;
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var DIST = { 'cincinnati': 'Cincinnati', 'kpod-goats': 'Kentucky POD', 'michiana': 'Michiana', 'sw-michigan': 'Southwest Michigan', 'toledo': 'Toledo' };
var SHORT = { 'CINCINNATI 2 SYCAMORE': 'Sycamore', 'HAMILTON MAIN': 'Hamilton', 'FORT WRIGHT': 'Ft. Wright', 'FINDLAY - TIFF AVE': 'Findlay', 'TOLEDO FRANKLIN PARK MALL': 'Franklin Park Mall' };
var cache = {};

exports.handler = async function (event) {
  if (event.httpMethod !== 'GET') return json(405, { error: 'GET only' });
  var d = ((event.queryStringParameters || {}).d || '').toLowerCase();
  if (!DIST[d]) return json(400, { error: 'unknown district' });
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  if (cache[d] && Date.now() - cache[d].at < 60 * 1000) return json(200, cache[d].body);
  try {
    var rows = await sb(key, '/rest/v1/rep_view?select=raw,pulled_at&district=eq.all');
    if (!rows || !rows[0] || !rows[0].raw) return json(404, { error: 'no data yet' });
    var parsed = parse(rows[0].raw);
    var all = parsed[DIST[d]] || [];
    var reps = all.filter(function (r) { return r.summit != null; });
    var stores = {};
    reps.slice().sort(function (a, b) { return a.storeName.localeCompare(b.storeName); }).forEach(function (r) { stores[r.store] = r.storeName; });
    // Store managers: the newest real-time row per store names its SM.
    var sms = {};
    var nums = Object.keys(stores);
    if (nums.length) {
      var last = await sb(key, '/rest/v1/rt_daily?select=business_date&order=business_date.desc&limit=1');
      if (last && last[0]) {
        var mg = await sb(key, '/rest/v1/rt_daily?select=store_num,manager_name&business_date=eq.' + last[0].business_date + '&store_num=in.(' + nums.join(',') + ')');
        (mg || []).forEach(function (m) { if (m.manager_name) sms[norm(m.manager_name)] = m.store_num; });
      }
    }
    var aliases = {};
    try { var al = await sb(key, '/rest/v1/app_secrets?select=value&name=eq.repview_aliases'); if (al && al[0]) aliases = typeof al[0].value === 'string' ? JSON.parse(al[0].value) : al[0].value; } catch (e) {}
    reps.forEach(function (r) {
      if (sms[norm(r.name)]) r.role = 'SM';
      if (aliases[r.name]) r.name = aliases[r.name];
    });
    var trend = trendOf(all);
    var dim = daysIn(rows[0].pulled_at);
    var body = { district: d, name: DIST[d], trend: trend, daysInMonth: dim, dataThrough: Math.max(1, Math.min(dim, Math.round(dim / trend))),
      month: monthOf(rows[0].pulled_at), stores: stores, hidden: all.length - reps.length, reps: reps, pulledAt: rows[0].pulled_at };
    cache[d] = { at: Date.now(), body: body };
    return json(200, body);
  } catch (e) { return json(502, { error: 'unavailable' }); }
};

function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); }
function num(x) { if (x === '' || x == null) return null; var v = parseFloat(x); return isNaN(v) || v < 0 ? null : v; }
function storeName(loc) {
  var s = String(loc).replace(/\s*#\d+.*$/, '').trim().replace(/^(MI|OH|IN|KY)\s+/, '');
  return SHORT[s] || s.split(/\s+/).map(function (w) { return w === '-' ? w : w.charAt(0) + w.slice(1).toLowerCase(); }).join(' ');
}
function parse(raw) {
  var out = {}, cur = null;
  String(raw).split(/\r?\n/).forEach(function (line) {
    line = line.trim(); if (!line) return;
    if (line.charAt(0) === '#') { cur = line.slice(1).trim(); out[cur] = out[cur] || []; return; }
    var p = line.split('|'), i = p.indexOf('S');
    if (!cur || i < 0 || p.length < i + 33 || gone(p[1])) return;
    var s = p.slice(i + 1, i + 9).map(num), a = p.slice(i + 10, i + 20).map(num), q = p.slice(i + 21, i + 26).map(num), g = p.slice(i + 27, i + 33).map(num);
    var m = /#(\d+)/.exec(p[1] || '');
    out[cur].push({ name: p[0].trim(), role: '', store: m ? m[1] : '', storeName: storeName(p[1] || ''),
      summit: s[0], pct: { nv: s[1], ups: s[2], acc: s[3], int: s[4], intSub: s[5], cru: s[6] }, qual: s[7],
      act: { nv: a[0], ups: a[1], int: a[2], acc: a[3], aia: a[4], htp: a[5], pa4: a[6], rev: a[7], cru: a[8], fn: a[9] },
      q: { csat: q[0], nextup: q[1], extra: q[2], pahtp: q[3], score: q[4] },
      goal: { nv: g[0], int: g[1], ups: g[2], acc: g[3], cru: g[4], rev: g[5] } });
  });
  return out;
}
// Alliance trends % to goal by calendar day (MTD / goal x days in month / days elapsed); recover that factor.
function trendOf(reps) {
  var r = [];
  reps.forEach(function (x) { ['nv', 'ups', 'acc'].forEach(function (k) { var a = x.act[k], g = x.goal[k], p = x.pct[k]; if (a && g && p) r.push(p / (a / g)); }); });
  if (!r.length) return 1;
  r.sort(function (a, b) { return a - b; });
  return Math.round(r[Math.floor(r.length / 2)] * 10000) / 10000;
}
function etParts(iso) { var d = new Date(new Date(iso).toLocaleString('en-US', { timeZone: 'America/New_York' })); if (d.getDate() === 1 && d.getHours() < 12) d.setDate(0); return d; }
function daysIn(iso) { var d = etParts(iso); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }
function monthOf(iso) { var d = etParts(iso); return d.toLocaleString('en-US', { month: 'long' }); }
async function sb(key, path) {
  var h = { apikey: key, Accept: 'application/json' };
  if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key;
  var res = await fetch(SB_URL + path, { headers: h, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('supabase ' + res.status);
  return res.json();
}
function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}
