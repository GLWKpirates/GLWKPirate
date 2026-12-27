// Cincinnati Face-Off, participant scoreboard (/cin-live/). Public and READ-ONLY:
// GET only, no writes, no SQL from the browser. Returns just what the scoreboard shows:
// today's duel, the current 1-Shot, Armada Cup and Battleship Week (their saved setups from cin_faceoff_docs, the app's Face-Off page),
// plus store-level real-time numbers and goals for those days, for the 8 Cincinnati stores.
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var STORES = ['401', '502', '501', '317', '327', '1163', '325', '319'];
var COLS = 'business_date,store_num,manager_name,guests,ppv,ups,data,aia_submits,total_close_rate,ppv_cr,up_cr,aia_close_rate,rev_per_guest,acc_sale_price,htp,total_rev,pulled_at';
var cache = null;

exports.handler = async function (event) {
  if (event.httpMethod !== 'GET') return json(405, { error: 'GET only' });
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  var q = event.queryStringParameters || {};
  if (q.bs) {
    // One archived Battleship Week, by id (read-only, same view as the live board).
    if (!/^[A-Za-z0-9-]{1,40}$/.test(q.bs)) return json(400, { error: 'bad id' });
    try {
      var hd = await sb(key, '/rest/v1/cin_faceoff_docs?select=data&path=eq.' + encodeURIComponent('battleship_hist/' + q.bs));
      var g = hd && hd[0] && hd[0].data;
      if (!g) return json(404, { error: 'not found' });
      var td = etDate(0);
      return json(200, { today: td, archive: true, battle: await battleView(key, g, td, true), at: new Date().toISOString() });
    } catch (e) { return json(502, { error: 'unavailable' }); }
  }
  if (cache && Date.now() - cache.at < 60 * 1000) return json(200, cache.body);
  try {
    var today = etDate(0), yday = etDate(1);
    var docs = await sb(key, '/rest/v1/cin_faceoff_docs?select=path,data&coll=in.(duels,brackets,oneshots,settings,battleship,battleship_hist)');
    var byColl = { duels: {}, brackets: [], oneshots: [], settings: {}, battleship: {}, battleship_hist: [] };
    (docs || []).forEach(function (d) {
      var c = d.path.split('/')[0], id = d.path.slice(c.length + 1);
      if (c === 'duels') byColl.duels[id] = d.data;
      else if (c === 'settings') byColl.settings[id] = d.data;
      else if (c === 'battleship') byColl.battleship[id] = d.data;
      else if (byColl[c]) byColl[c].push(d.data);
    });
    var latest = function (arr) { return arr.filter(function (x) { return x && x.id; }).sort(function (a, b) { return (a.created || 0) - (b.created || 0); }).pop() || null; };
    // Today's duel, or yesterday's final result if there's none today.
    var duel = byColl.duels[today] ? Object.assign({ date: today }, byColl.duels[today]) : (byColl.duels[yday] ? Object.assign({ date: yday }, byColl.duels[yday]) : null);
    var cup = latest(byColl.brackets); if (cup && !(cup.dates && cup.dates[2] >= yday)) cup = null;
    var one = latest(byColl.oneshots); if (one && !(one.date >= yday)) one = null;
    var mode = (byColl.settings.prefs && byColl.settings.prefs.mode) || 'pace';
    // Every saved game (for the stores' W-L records) and every day any of them was played.
    var hist = {
      duels: Object.keys(byColl.duels).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today; }).map(function (d) { var x = byColl.duels[d]; return { date: d, a: x.a, b: x.b, final: !!x.final, winner: x.winner || '' }; }),
      cups: byColl.brackets.filter(function (x) { return x && x.id && x.dates && x.slots; }).map(function (x) { return { id: x.id, dates: x.dates, slots: x.slots, mode: x.mode, done: x.done || [], force: x.force || null }; }),
      oneshots: byColl.oneshots.filter(function (x) { return x && x.id && x.slots; }).map(function (x) { return { id: x.id, date: x.date, slots: x.slots, mode: x.mode, done: !!x.done }; })
    };
    var dates = {};
    hist.duels.forEach(function (x) { dates[x.date] = 1; });
    hist.cups.forEach(function (x) { x.dates.forEach(function (d) { if (d <= today) dates[d] = 1; }); });
    hist.oneshots.forEach(function (x) { if (x.date <= today) dates[x.date] = 1; });
    var dl = Object.keys(dates), rows = [], goals = [];
    if (dl.length) {
      var sl = '(' + STORES.join(',') + ')';
      rows = await sb(key, '/rest/v1/rt_daily?select=' + COLS + '&business_date=in.(' + dl.join(',') + ')&store_num=in.' + sl);
      var months = {}; dl.forEach(function (d) { months[d.slice(0, 8) + '01'] = 1; });
      goals = await sb(key, '/rest/v1/store_goals?select=goal_month,store_num,voice_goal,internet_goal,ups_data_goal,accy_goal,revenue_goal&goal_month=in.(' + Object.keys(months).join(',') + ')&store_num=in.' + sl);
    }
    var pick = function (x) { return x ? JSON.parse(JSON.stringify(x)) : null; };
    var battle = null;
    try { battle = await battleView(key, byColl.battleship.current, today); } catch (e) { battle = null; }
    // A battle that's over (fleet sunk or finalized) moves to the archive list as a link.
    if (battle && (battle.final || battle.ships.every(function (x) { return x.sunk; }))) battle = null;
    // Archive list for Live Scores: every saved Battleship Week (dates and result only).
    var bsArchive = byColl.battleship_hist.filter(function (x) { return x && x.id && x.start && x.ships && (x.shots || []).length; }).map(function (x) {
      var hit = {}; (x.shots || []).forEach(function (s) { hit[s.c] = 1; });
      var sunk = x.ships.filter(function (sh) { return sh.cells.every(function (c) { return hit[c]; }); }).length;
      return { id: x.id, start: x.start, end: bsEnd(x), sunk: sunk, ships: x.ships.length, shots: (x.shots || []).length, final: !!x.final };
    }).sort(function (a, b) { return a.start < b.start ? 1 : -1; });
    var body = { today: today, mode: mode, battle: battle, bsArchive: bsArchive, duel: pick(duel), cup: pick(cup), oneshot: pick(one), hist: hist, rows: rows || [], goals: goals || [], at: new Date().toISOString() };
    cache = { at: Date.now(), body: body };
    return json(200, body);
  } catch (e) { return json(502, { error: 'unavailable' }); }
};

// Battleship Week, view only. The hidden fleet never leaves the server: the scoreboard gets the shots fired
// (hit or miss, and whether the hit ship has sunk), each ship's name, size and sunk status, and each store's shots earned.
var BS_CLOSED = ['2026-12-25', '2027-12-25'];
function addDays(ds, n) { var p = ds.split('-').map(Number), t = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return t.toISOString().slice(0, 10); }
function bsEnd(g) { var e = addDays(g.start, 6); for (var d = g.start; d <= e; d = addDays(d, 1)) if (BS_CLOSED.indexOf(d) >= 0) e = addDays(e, 1); return e; }
async function battleView(key, g, today, archived) {
  if (!g || !g.id || !g.start || !g.ships || !g.size) return null;
  var endDay = bsEnd(g);
  if (!archived && endDay < addDays(today, -3)) return null; // a finished battle stays up for three days
  var shots = g.shots || [];
  var shotAt = {}; shots.forEach(function (s) { shotAt[s.c] = s; });
  var sunk = g.ships.map(function (sh) { return sh.cells.every(function (c) { return shotAt[c]; }); });
  var shipOf = function (c) { for (var i = 0; i < g.ships.length; i++) if (g.ships[i].cells.indexOf(c) >= 0) return i; return -1; };
  var ships = g.ships.map(function (sh, i) {
    var by = '';
    if (sunk[i]) { var last = shots.filter(function (x) { return sh.cells.indexOf(x.c) >= 0; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; })[0]; by = last ? last.st : ''; }
    return { name: sh.name, len: sh.len, hits: sh.cells.filter(function (c) { return shotAt[c]; }).length, sunk: sunk[i], by: by };
  });
  var pubShots = shots.map(function (s) { var si = s.h ? shipOf(s.c) : -1; return { c: s.c, st: s.st, h: !!s.h, sk: !!s.sk, ss: si >= 0 && sunk[si], ship: si >= 0 && s.sk ? g.ships[si].name : '', at: s.at }; });
  // Shots earned: same rules as the Face-Off page (every New Voice, AIA and HTP, plus a bonus shot each day a store meets its Daily Needs for New Voice or AIA).
  var earn = {}; STORES.forEach(function (n) { earn[n] = { p: 0, a: 0, h: 0, b: 0, t: 0 }; });
  var end = endDay < today ? endDay : today;
  if (g.final && g.final.earn) {
    end = g.final.through || end;
    STORES.forEach(function (n) { var f = g.final.earn[n] || {}; earn[n] = { p: f.p || 0, a: f.a || 0, h: f.h || 0, b: f.b || 0, t: 0 }; });
  } else if (g.start <= today) {
    var tier = g.tier || 0.9, m0 = g.start.slice(0, 8) + '01', sl = '(' + STORES.join(',') + ')';
    var rws = await sb(key, '/rest/v1/rt_daily?select=store_num,business_date,ppv,aia_submits,htp&business_date=gte.' + m0 + '&business_date=lte.' + end + '&store_num=in.' + sl);
    var act = await sb(key, '/rest/v1/store_actuals?select=store_num,as_of_date,new_voice,internet_tv&as_of_date=gte.' + m0 + '&as_of_date=lte.' + end + '&store_num=in.' + sl);
    var months = {}; months[g.start.slice(0, 7) + '-01'] = 1; months[end.slice(0, 7) + '-01'] = 1;
    var goals = await sb(key, '/rest/v1/store_goals?select=store_num,goal_month,voice_goal,internet_goal&goal_month=in.(' + Object.keys(months).join(',') + ')&store_num=in.' + sl);
    var gl = {}; (goals || []).forEach(function (x) { gl[x.store_num + '|' + String(x.goal_month).slice(0, 7)] = { v: Number(x.voice_goal || 0), i: Number(x.internet_goal || 0) }; });
    var RT = {}, AC = {};
    (rws || []).forEach(function (r) { (RT[r.store_num] = RT[r.store_num] || {})[String(r.business_date).slice(0, 10)] = r; });
    (act || []).forEach(function (r) { (AC[r.store_num] = AC[r.store_num] || []).push({ d: String(r.as_of_date).slice(0, 10), v: Number(r.new_voice || 0), i: Number(r.internet_tv || 0) }); });
    var mtd = function (n, d, k) {
      var ms = d.slice(0, 7) + '-01', A = (AC[n] || []).filter(function (x) { return x.d < d && x.d >= ms; }).sort(function (x, y) { return x.d < y.d ? 1 : -1; })[0];
      var t = A ? (k === 'v' ? A.v : A.i) : 0, from = A ? A.d : '';
      Object.keys(RT[n] || {}).forEach(function (dd) { if (dd >= ms && dd < d && dd > from) t += Number(k === 'v' ? RT[n][dd].ppv : RT[n][dd].aia_submits) || 0; });
      return t;
    };
    var need = function (n, d, k) {
      var G = gl[n + '|' + d.slice(0, 7)]; if (!G || !G[k]) return null;
      var p = d.split('-').map(Number), left = new Date(p[0], p[1], 0).getDate() - p[2] + 1;
      return Math.ceil(Math.max(0, G[k] * tier - mtd(n, d, k)) / left - 1e-9);
    };
    for (var d = g.start; d <= end; d = addDays(d, 1)) STORES.forEach(function (n) {
      var r = (RT[n] || {})[d]; if (!r) return;
      var e = earn[n], p = Number(r.ppv || 0), a = Number(r.aia_submits || 0);
      e.p += p; e.a += a; e.h += Number(r.htp || 0);
      var nv = need(n, d, 'v'), ni = need(n, d, 'i');
      if (nv != null && (nv > 0 ? p >= nv : p >= 1)) e.b++;
      if (ni != null && (ni > 0 ? a >= ni : a >= 1)) e.b++;
    });
  }
  STORES.forEach(function (n) { var e = earn[n]; e.t = e.p + e.a + e.h + e.b; e.used = shots.filter(function (s) { return s.st === n; }).length; e.left = Math.max(0, e.t - e.used); e.ahead = Math.max(0, e.used - e.t); });
  return { id: g.id, start: g.start, end: endDay, through: end, size: g.size, tier: g.tier || 0.9, ships: ships, shots: pubShots, earn: earn, final: g.final ? g.final.date : null };
}

function etDate(daysAgo) {
  var d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
  d.setDate(d.getDate() - daysAgo);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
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
