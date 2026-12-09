// Day-by-day history for one store, read from Supabase (table rt_daily: one row per store per
// business day, filled by the KPIrates workbook's Apps Script).
//
// The Supabase secret key lives ONLY in Netlify's environment variables (SUPABASE_SECRET_KEY) -
// never in this repo (it's public) and never in the browser. The browser calls this function with a
// store number; this function asks Supabase for that store's last ~30 days and hands back the rows.
// It can only READ rt_daily - nothing here writes anything.
//
// Results are cached in memory for CACHE_MS (same idea as sheet.js), so a busy morning call where
// everyone opens store pages turns into a handful of Supabase requests, not hundreds.
//
// If the key isn't set or Supabase is unreachable, this returns an error and the app simply hides
// the "Last 30 days" section - every other part of the app keeps working exactly as before.

var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var CACHE_MS = 5 * 60 * 1000;
var DAYS = 30;
var COLS = [
  'business_date', 'guests', 'total_rev', 'total_close_rate', 'total_opps', 'ppv', 'ppv_cr',
  'ups', 'up_cr', 'data', 'aia_submits', 'aia_green', 'aia_close_rate', 'fiber_submits', 'acc_rev', 'acc_sale_price', 'htp'
].join(',');
var cache = {};

exports.handler = async function (event) {
  var store = String((event.queryStringParameters || {}).store || '');
  if (!/^\d{1,6}$/.test(store)) return json(400, { error: 'missing or invalid store number' });

  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'history not configured' });

  var now = Date.now();
  var hit = cache[store];
  if (hit && (now - hit.at) < CACHE_MS) return json(200, hit.body, 60);

  try {
    var since = new Date(now - (DAYS + 2) * 86400000).toISOString().slice(0, 10);
    var url = SB_URL + '/rest/v1/rt_daily?select=' + COLS +
      '&store_num=eq.' + store + '&business_date=gte.' + since +
      '&order=business_date.desc&limit=' + (DAYS + 2);
    var headers = { apikey: key, Accept: 'application/json' };
    if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key; // legacy JWT-style keys
    // Monthly goals for the months this window touches (store_goals, copied from Targets_Data).
    var gUrl = SB_URL + '/rest/v1/store_goals?select=goal_month,voice_goal,internet_goal,ups_data_goal,accy_goal,revenue_goal' +
      '&store_num=eq.' + store + '&goal_month=gte.' + since.slice(0, 7) + '-01&order=goal_month.desc&limit=3';
    var both = await Promise.all([
      fetch(url, { headers: headers, signal: AbortSignal.timeout(8000) }),
      fetch(gUrl, { headers: headers, signal: AbortSignal.timeout(8000) }).catch(function () { return null; })
    ]);
    var res = both[0];
    if (!res.ok) throw new Error('supabase ' + res.status);
    var rows = (await res.json()).slice(0, DAYS);
    var goals = [];
    try { if (both[1] && both[1].ok) goals = await both[1].json(); } catch (e) { goals = []; } // goals are optional
    var body = { rows: rows, goals: goals, today: businessDate(now) };
    cache[store] = { at: now, body: body };
    return json(200, body, 60);
  } catch (e) {
    if (hit) return json(200, hit.body, 30); // a few-minutes-old copy beats an error
    return json(502, { error: 'history unavailable' });
  }
};

// Same rule the Apps Script uses: before 9 AM Eastern still counts as the previous business day.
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
