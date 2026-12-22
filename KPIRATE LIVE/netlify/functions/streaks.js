// Streaks & bests for a set of stores, read from Supabase (table rt_daily: one row per store per
// business day, filled by the KPIrates workbook's Apps Script from each RealTime pull).
//
// Same rules as history.js: the Supabase secret key lives only in Netlify's environment variables
// (SUPABASE_SECRET_KEY), this only READS rt_daily, and results are cached for CACHE_MS. If anything
// fails, the app simply leaves the Streaks & bests section out.
//
// Returns the last ~40 days of the few columns streaks need; the page does the counting.
//
// Late postings: a PPV or HTP that missed the end-of-day report only shows up in the next morning's
// actuals (table store_actuals). Left alone, that day reads as "sold nothing" and breaks a streak.
// So each day's rise in actuals is compared with what the report counted, by the same rule
// v2data.js uses for Cincinnati (latePosted): HTP is exact, PPV is a signal (the day counts as sold).
// Only the copy sent to the page is adjusted; rt_daily itself is never changed, because Face-Off
// scores finished days from it. If the actuals can't be read, the rows go out untouched.

var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var CACHE_MS = 5 * 60 * 1000;
var DAYS = 40;
var COLS = 'business_date,store_num,location,ppv,aia_submits,htp,total_rev';
var cache = {};

exports.handler = async function (event) {
  var raw = String((event.queryStringParameters || {}).stores || '');
  var stores = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (!stores.length || stores.length > 60 || !stores.every(function (s) { return /^\d{1,6}$/.test(s); })) {
    return json(400, { error: 'missing or invalid store numbers' });
  }
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'streaks not configured' });

  var ck = stores.slice().sort().join(',');
  var now = Date.now();
  var hit = cache[ck];
  if (hit && (now - hit.at) < CACHE_MS) return json(200, hit.body, 60);

  try {
    var since = new Date(now - DAYS * 86400000).toISOString().slice(0, 10);
    var url = SB_URL + '/rest/v1/rt_daily?select=' + COLS +
      '&store_num=in.(' + stores.join(',') + ')&business_date=gte.' + since +
      '&order=business_date.asc&limit=' + (stores.length * (DAYS + 2));
    var headers = { apikey: key, Accept: 'application/json' };
    if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key;
    var res = await fetch(url, { headers: headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('supabase ' + res.status);
    var rows = await res.json();
    try { rows = applyLate(rows, await actualsFor(stores, since, headers)); } catch (e) { /* keep the report's own numbers */ }
    var body = { rows: rows, today: businessDate(now) };
    cache[ck] = { at: now, body: body };
    return json(200, body, 60);
  } catch (e) {
    if (hit) return json(200, hit.body, 30);
    return json(502, { error: 'streaks unavailable' });
  }
};

// Month-to-date actuals for these stores, from two days before the window so the first day has a "day before".
// Asked for 20 stores at a time so one answer never runs past Supabase's row limit.
async function actualsFor(stores, since, headers) {
  var from = new Date(new Date(since + 'T12:00:00Z').getTime() - 2 * 86400000).toISOString().slice(0, 10);
  var out = [];
  for (var i = 0; i < stores.length; i += 20) {
    var part = stores.slice(i, i + 20);
    var res = await fetch(SB_URL + '/rest/v1/store_actuals?select=store_num,as_of_date,new_voice,htp,pulled_at' +
      '&store_num=in.(' + part.join(',') + ')&as_of_date=gte.' + from + '&limit=1000', { headers: headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('supabase ' + res.status);
    out = out.concat(await res.json());
  }
  return out;
}

// Adds late-posted sales to a copy of the rows. Same rule as latePosted() in v2data.js:
//   HTP: actuals rose by more than the report counted that day -> add the difference.
//   PPV: the report showed 0 but New Voice rose that day -> the day counts as sold (PPV shown as 1).
// A day is only judged once actuals exist for it and for the day before (or it's the 1st of the month).
function applyLate(rows, actuals) {
  var n = function (v) { var x = parseFloat(v); return isFinite(x) ? x : 0; };
  var by = {};
  (actuals || []).forEach(function (a) {
    if (!a.pulled_at) return;
    var s = String(a.store_num), t = throughDate(a);
    by[s] = by[s] || {};
    if (!by[s][t] || String(a.pulled_at) > String(by[s][t].pulled_at)) by[s][t] = a;
  });
  return rows.map(function (r) {
    var mine = by[String(r.store_num)], d = String(r.business_date).slice(0, 10);
    if (!mine || !mine[d]) return r;
    var p = d.split('-'), prev = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) - 86400000).toISOString().slice(0, 10);
    var b = prev.slice(0, 7) !== d.slice(0, 7) ? { new_voice: 0, htp: 0 } : mine[prev];
    if (!b) return r;
    var h = Math.max(0, n(mine[d].htp) - n(b.htp) - n(r.htp));
    var pp = n(r.ppv) < 1 && n(mine[d].new_voice) - n(b.new_voice) > 0;
    if (!h && !pp) return r;
    var c = {}; Object.keys(r).forEach(function (k) { c[k] = r[k]; });
    if (h) { c.htp = n(r.htp) + h; c.late_htp = h; }
    if (pp) { c.ppv = 1; c.late_ppv = 1; }
    return c;
  });
}

// The day an actuals row really covers: the day before it was pulled, Eastern time (as in v2data.js).
function throughDate(a) {
  var et = new Date(new Date(a.pulled_at).toLocaleString('en-US', { timeZone: 'America/New_York' }));
  et.setDate(et.getDate() - 1);
  return et.getFullYear() + '-' + String(et.getMonth() + 1).padStart(2, '0') + '-' + String(et.getDate()).padStart(2, '0');
}

// Same rule as the Apps Script: before 9 AM Eastern still counts as the previous business day.
function businessDate(ms) {
  var parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false
  }).formatToParts(new Date(ms));
  var p = {}; parts.forEach(function (x) { p[x.type] = x.value; });
  var d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day, 12));
  if (+p.hour % 24 < 9) d = new Date(d.getTime() - 86400000);
  return d.toISOString().slice(0, 10);
}

function json(statusCode, body, maxAge) {
  return {
    statusCode: statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': maxAge ? 'public, max-age=' + maxAge : 'no-store'
    },
    body: JSON.stringify(body)
  };
}
exports.applyLate = applyLate;
