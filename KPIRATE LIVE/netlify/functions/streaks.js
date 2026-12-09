// Streaks & bests for a set of stores, read from Supabase (table rt_daily: one row per store per
// business day, filled by the KPIrates workbook's Apps Script from each RealTime pull).
//
// Same rules as history.js: the Supabase secret key lives only in Netlify's environment variables
// (SUPABASE_SECRET_KEY), this only READS rt_daily, and results are cached for CACHE_MS. If anything
// fails, the app simply leaves the Streaks & bests section out.
//
// Returns the last ~40 days of the few columns streaks need; the page does the counting.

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
    var body = { rows: await res.json(), today: businessDate(now) };
    cache[ck] = { at: now, body: body };
    return json(200, body, 60);
  } catch (e) {
    if (hit) return json(200, hit.body, 30);
    return json(502, { error: 'streaks unavailable' });
  }
};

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
