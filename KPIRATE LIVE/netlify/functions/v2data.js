// KPIRATE V2: every live number for the Cincinnati district in one call, read from Supabase.
// Tables: rt_daily (one row per store per business day), store_actuals (month to date through
// as_of_date), store_goals (one row per store per month). Read only; nothing here writes.
// The secret key lives only in Netlify's environment (SUPABASE_SECRET_KEY), same as history.js.
// Cached in memory for CACHE_MS so a busy morning call turns into a handful of Supabase requests.
// If anything fails, the app keeps the numbers it shipped with.

var M = require('../lib/month.js');
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var CACHE_MS = 90 * 1000;
var STORES = ['501', '502', '319', '317', '1163', '327', '401', '325'];
var HIST_DAYS = 75; // enough to find the last PPV / AIA / HTP sale for the Streaks page
var cache = null;

exports.handler = async function () {
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  if (cache && Date.now() - cache.at < CACHE_MS) return json(200, cache.body, 60);
  try {
    var since = new Date(Date.now() - HIST_DAYS * 864e5).toISOString().slice(0, 10);
    var inS = 'in.(' + STORES.join(',') + ')';
    var hdr = { apikey: key, Accept: 'application/json' };
    if (/^eyJ/.test(key)) hdr.Authorization = 'Bearer ' + key; // legacy JWT keys only, as in streaks.js
    var get = function (path) {
      return fetch(SB_URL + '/rest/v1/' + path, { headers: hdr, signal: AbortSignal.timeout(8000) })
        .then(function (r) { if (!r.ok) throw new Error('supabase ' + r.status); return r.json(); });
    };
    var res = await Promise.all([
      get('rt_daily?select=business_date,store_num,guests,total_rev,total_close_rate,total_opps,ppv,ppv_cr,ups,data,aia_submits,aia_green,aia_close_rate,acc_sale_price,htp,pulled_at&store_num=' + inS + '&business_date=gte.' + since + '&order=business_date.asc&limit=2000'),
      get('store_actuals?select=store_num,as_of_date,new_voice,data_upgrades,internet_tv,acc_sale_price,total_revenue,htp,pulled_at&store_num=' + inS + '&order=pulled_at.desc'),
      get('store_goals?select=store_num,goal_month,voice_goal,internet_goal,ups_data_goal,accy_goal,revenue_goal&store_num=' + inS)
    ]);
    // Last-sold dates: the workbook's Days_Since_Sold tab also counts sales the real-time pull misses
    // (Lawrenceburg's HTP, for one), so take whichever date is later.
    var sold = await daysSinceSold().catch(function () { return {}; });
    // HTP goals aren't in store_goals; each store's tab in the workbook has its own (cell C8).
    var htpGoals = await htpTargets().catch(function () { return {}; });
    res[2] = await M.goalsFor(res[2], monthNow(res[0], res[1]), STORES);
    var body = build(res[0], res[1], res[2], sold, htpGoals);
    if (!body) throw new Error('no rows');
    cache = { at: Date.now(), body: body };
    return json(200, body, 60);
  } catch (e) {
    if (cache) return json(200, cache.body, 10);
    return json(502, { error: String((e && e.message) || e) });
  }
};

// The month the page is on, by the same rule build() uses for its day.
function monthNow(rt, actuals) {
  var t = rt.reduce(function (m, r) { return r.business_date > m ? r.business_date : m; }, ''), a = actuals.reduce(function (m, x) { return String(x.pulled_at) > String(m.pulled_at || '') ? x : m; }, {}), th = a.pulled_at ? throughDate(a) : '';
  return (th >= t && th ? nextDay(th) : t).slice(0, 7);
}
function build(rt, actuals, goals, sold, htpGoals) {
  sold = sold || {}; htpGoals = htpGoals || {};
  var n = function (v) { var x = parseFloat(v); return isFinite(x) ? x : 0; };
  if (!rt.length) return null;
  var today = rt.reduce(function (m, r) { return r.business_date > m ? r.business_date : m; }, '');
  var pulled = rt.filter(function (r) { return r.business_date === today; }).reduce(function (m, r) { return r.pulled_at > m ? r.pulled_at : m; }, '');
  // Nightly rollup: once the newest actuals already cover the latest real-time day, that day is done.
  // Roll the app forward to the next day, starting at zero, with month to date from the actuals.
  var newest = actuals.reduce(function (m, a) { return String(a.pulled_at) > String(m.pulled_at || '') ? a : m; }, {});
  if (newest.pulled_at) {
    var th = throughDate(newest);
    if (th >= today) { today = nextDay(th); pulled = newest.pulled_at; }
  }
  actuals = M.fresh(actuals, rt); // leave out any that still carry last month
  var month = today.slice(0, 7);
  var p = today.split('-'), last = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate();
  var start = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) - 30 * 864e5).toISOString().slice(0, 10);
  var rows = rt.filter(function (r) { return r.business_date >= start; }).map(function (r) {
    // [date, store, guests, revenue, totalCR, opps, ppv, ppvCR, ups, aiaSubmits, aiaGreen, aiaCR, accySale, htp]
    // ups = real-time Ups + Data: the Ups column holds upgrades and prepaid, Data holds watches and tablets, and all
    // three count toward the one Upgrade goal (the same total Actuals_Data's Data/Upgrades column reports).
    return [r.business_date, String(r.store_num), n(r.guests), n(r.total_rev), n(r.total_close_rate), n(r.total_opps), n(r.ppv), n(r.ppv_cr),
      n(r.ups) + n(r.data), n(r.aia_submits), n(r.aia_green), n(r.aia_close_rate), n(r.acc_sale_price), n(r.htp)];
  });
  var lateBy = {};
  var stores = {};
  STORES.forEach(function (s) {
    var mine = rt.filter(function (r) { return String(r.store_num) === s; });
    var g = goals.filter(function (x) { return String(x.store_num) === s && String(x.goal_month).slice(0, 7) === month; })[0];
    // store_actuals keeps one row per rollup; use the newest. Its as_of_date label runs a day early, so the
    // date it really covers is the day before it was pulled (the rollup runs after midnight Eastern).
    var a = actuals.filter(function (x) { return String(x.store_num) === s; }).sort(function (x, y) { return String(y.pulled_at).localeCompare(String(x.pulled_at)); })[0];
    var through = a ? throughDate(a) : null;
    // Month to date before today: the store's official actuals, plus any real-time days after them.
    var base = a && through && through.slice(0, 7) === month ? a : null;
    var mtd = base ? [n(base.new_voice), n(base.data_upgrades), n(base.internet_tv), n(base.acc_sale_price), n(base.total_revenue), n(base.htp)] : [0, 0, 0, 0, 0, 0];
    var after = base ? through : month + '-00';
    mine.forEach(function (r) {
      if (r.business_date.slice(0, 7) === month && r.business_date > after && r.business_date < today) {
        mtd[0] += n(r.ppv); mtd[1] += n(r.ups) + n(r.data); mtd[2] += n(r.aia_submits); mtd[3] += n(r.acc_sale_price); mtd[4] += n(r.total_rev); mtd[5] += n(r.htp);
      }
    });
    // Late postings: a PPV or HTP that missed the end-of-day report shows up in the next morning's actuals.
    // Compare each day's rise in actuals with what the real-time report counted that day.
    var late = latePosted(s, mine, actuals); lateBy[s] = late;
    var lastSale = function (f, k) { var d = ''; mine.forEach(function (r) { if ((n(r[f]) > 0 || (k && late[r.business_date] && late[r.business_date][k])) && r.business_date > d) d = r.business_date; }); return d || since(); };
    stores[s] = {
      goals: g ? [n(g.voice_goal), n(g.internet_goal), n(g.ups_data_goal), n(g.accy_goal), n(g.revenue_goal), htpGoals[s] != null ? htpGoals[s] : null] : null,
      mtd: mtd.map(function (v) { return Math.round(v * 100) / 100; }),
      thru: through,
      last: [lastSale('ppv', 'p'), lastSale('aia_submits'), lastSale('htp', 'h')].map(function (d, i) { var x = (sold[s] || [])[i]; return x && x > d ? x : d; })
    };
  });
  // Each row gets two more fields: late-posted PPV (1 = at least one) and late-posted HTP (count).
  rows.forEach(function (r) { var l = (lateBy[r[1]] || {})[r[0]] || {}; r.push(l.p || 0, l.h || 0); });
  return { today: today, daysLeft: last - +p[2] + 1, pulledAt: pulled, rows: rows, stores: stores };
  function since() { return rt[0].business_date; }
}

var WORKBOOK = '1THqEyy3eZpjd4Lhy7G5nioQw1v7B699uXd8fofVy1Pk';
var STORE_TABS = { '401': 'LAWRENCEBURG', '502': 'FT WRIGHT', '501': 'NEWPORT', '319': 'SYCAMORE', '1163': 'HAMILTON', '325': 'HARRISON', '327': 'LEBANON', '317': 'PIQUA' };
async function cellValue(tab, cell) {
  var url = 'https://docs.google.com/spreadsheets/d/' + WORKBOOK + '/gviz/tq?tqx=out:json&headers=0&range=' + cell + '&sheet=' + encodeURIComponent(tab + '\uD83C\uDFF4\u200D\u2620\uFE0F');
  var res = await fetch(url, { signal: AbortSignal.timeout(6000) }); if (!res.ok) return null;
  var m = (await res.text()).match(/\{[\s\S]*\}/); if (!m) return null;
  var rows = JSON.parse(m[0]).table.rows || [], c = rows[0] && rows[0].c && rows[0].c[0];
  var v = c ? parseFloat(c.v) : NaN; return isFinite(v) ? v : null;
}
async function htpTargets() {
  var out = {};
  await Promise.all(Object.keys(STORE_TABS).map(async function (s) {
    var url = 'https://docs.google.com/spreadsheets/d/' + WORKBOOK + '/gviz/tq?tqx=out:json&headers=0&range=C8&sheet=' + encodeURIComponent(STORE_TABS[s] + '\uD83C\uDFF4\u200D\u2620\uFE0F');
    var res = await fetch(url, { signal: AbortSignal.timeout(6000) }); if (!res.ok) return;
    var m = (await res.text()).match(/\{[\s\S]*\}/); if (!m) return;
    var rows = JSON.parse(m[0]).table.rows || [], c = rows[0] && rows[0].c && rows[0].c[0];
    var v = c ? parseFloat(c.v) : NaN; if (isFinite(v)) out[s] = v;
  }));
  return out;
}
async function daysSinceSold() {
  // Same public read the app's sheet.js uses. Returns { storeNum: [ppvDate, aiaDate, htpDate] }.
  var url = 'https://docs.google.com/spreadsheets/d/' + WORKBOOK + '/gviz/tq?tqx=out:json&sheet=Days_Since_Sold&headers=0';
  var res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error('sheet ' + res.status);
  var m = (await res.text()).match(/\{[\s\S]*\}/);
  var rows = (JSON.parse(m[0]).table.rows || []), out = {};
  var cell = function (c) { if (!c) return ''; var v = c.f != null ? c.f : c.v; return v == null ? '' : String(v); };
  var iso = function (v) {
    var d = /^Date\((\d+),(\d+),(\d+)/.exec(v); if (d) return d[1] + '-' + String(+d[2] + 1).padStart(2, '0') + '-' + String(+d[3]).padStart(2, '0');
    var a = /^(\d{4})-(\d{2})-(\d{2})/.exec(v); if (a) return a[0];
    var u = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v); if (u) return u[3] + '-' + u[1].padStart(2, '0') + '-' + u[2].padStart(2, '0');
    return '';
  };
  rows.forEach(function (r) {
    var c = r.c || [], loc = cell(c[0]), n = /#(\d+)/.exec(loc);
    if (n && STORES.indexOf(n[1]) >= 0) out[n[1]] = [1, 2, 3].map(function (i) { return iso(c[i] && c[i].v != null && /^Date\(/.test(String(c[i].v)) ? String(c[i].v) : cell(c[i])); });
  });
  return out;
}

// { 'YYYY-MM-DD': { p: 1, h: count } } for days whose PPV or HTP posted after the end-of-day report.
// HTP is exact: actuals rose by more than the report counted. PPV is a signal: actuals track New Voice,
// which isn't the same count, so a rise in New Voice on a day the report showed 0 PPV marks it as sold.
function latePosted(s, mine, actuals) {
  var n = function (v) { var x = parseFloat(v); return isFinite(x) ? x : 0; };
  var by = {};
  actuals.forEach(function (a) {
    if (String(a.store_num) !== s || !a.pulled_at) return;
    var t = throughDate(a);
    if (!by[t] || String(a.pulled_at) > String(by[t].pulled_at)) by[t] = a;
  });
  var rt = {}; mine.forEach(function (r) { rt[r.business_date] = r; });
  var out = {};
  Object.keys(by).forEach(function (d) {
    var p = d.split('-'), prev = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) - 864e5).toISOString().slice(0, 10);
    var b = prev.slice(0, 7) !== d.slice(0, 7) ? { new_voice: 0, htp: 0 } : by[prev];
    if (!b) return;
    var r = rt[d] || {}, dh = n(by[d].htp) - n(b.htp), dv = n(by[d].new_voice) - n(b.new_voice);
    var h = Math.max(0, dh - n(r.htp)), pp = n(r.ppv) < 1 && dv > 0 ? 1 : 0;
    if (h || pp) out[d] = { p: pp, h: h };
  });
  return out;
}

function nextDay(d) {
  var p = d.split('-'), x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1));
  return x.toISOString().slice(0, 10);
}

function throughDate(a) {
  if (!a.pulled_at) return String(a.as_of_date).slice(0, 10);
  var et = new Date(new Date(a.pulled_at).toLocaleString('en-US', { timeZone: 'America/New_York' }));
  et.setDate(et.getDate() - 1);
  return et.getFullYear() + '-' + String(et.getMonth() + 1).padStart(2, '0') + '-' + String(et.getDate()).padStart(2, '0');
}

function json(status, body, maxAge) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + (maxAge || 0) }, body: JSON.stringify(body) };
}
exports.build = build;
