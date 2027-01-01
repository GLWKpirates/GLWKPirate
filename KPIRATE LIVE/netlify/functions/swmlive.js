// Southwest Michigan Face-Off, participant scoreboard (/swm-live/). Public and READ-ONLY:
// GET only, no writes, no SQL from the browser. Returns just what the scoreboard shows:
// today's duel, the current SW Cup and 1-Shot (their saved setups from swm_faceoff_docs),
// plus store-level real-time numbers and goals for those days, for the 8 SWM Face-Off stores.
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var STORES = ['1041', '1069', '1051', '1057', '1058', '1059', '1060', '1061'];
var COLS = 'business_date,store_num,manager_name,guests,ppv,ups,data,aia_submits,fiber_submits,video,total_close_rate,ppv_cr,up_cr,aia_close_rate,rev_per_guest,acc_sale_price,htp,total_rev,pulled_at';
var cache = null;

exports.handler = async function (event) {
  if (event.httpMethod !== 'GET') return json(405, { error: 'GET only' });
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  if (cache && Date.now() - cache.at < 60 * 1000) return json(200, cache.body);
  try {
    var today = etDate(0), yday = etDate(1);
    var docs = await sb(key, '/rest/v1/swm_faceoff_docs?select=path,data&coll=in.(duels,brackets,oneshots,settings)');
    var byColl = { duels: {}, brackets: [], oneshots: [], settings: {} };
    (docs || []).forEach(function (d) {
      var c = d.path.split('/')[0], id = d.path.slice(c.length + 1);
      if (c === 'duels') byColl.duels[id] = d.data;
      else if (c === 'settings') byColl.settings[id] = d.data;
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
      cups: byColl.brackets.filter(function (x) { return x && x.id && x.dates && x.slots; }).map(function (x) { return { id: x.id, dates: x.dates, slots: x.slots, mode: x.mode, done: x.done || [] }; }),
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
      // The Internet round counts AIA, fiber and TV from Jan 1, 2027. Earlier games keep the AIA-only count they were played on.
      (rows || []).forEach(function (r) { if (r.business_date >= '2027-01-01') r.aia_submits = Number(r.aia_submits || 0) + Number(r.fiber_submits || 0) + Number(r.video || 0); delete r.fiber_submits; delete r.video; });
      var months = {}; dl.forEach(function (d) { months[d.slice(0, 8) + '01'] = 1; });
      goals = await sb(key, '/rest/v1/store_goals?select=goal_month,store_num,voice_goal,internet_goal,ups_data_goal,accy_goal,revenue_goal&goal_month=in.(' + Object.keys(months).join(',') + ')&store_num=in.' + sl);
    }
    var pick = function (x) { return x ? JSON.parse(JSON.stringify(x)) : null; };
    var body = { today: today, mode: mode, duel: pick(duel), cup: pick(cup), oneshot: pick(one), hist: hist, rows: rows || [], goals: goals || [], at: new Date().toISOString() };
    cache = { at: Date.now(), body: body };
    return json(200, body);
  } catch (e) { return json(502, { error: 'unavailable' }); }
};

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
