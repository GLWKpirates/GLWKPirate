// Finished months for one district: GET ?d=<district>. Store totals, goals and traffic for each month since December 2026,
// worked out from saved daily and month-to-date numbers, so a new month appears by itself once it ends. Read only.
var V = require('../lib/v3.js'), M = require('../lib/month.js'), n = M.n;
var FIRST = '2026-12', KEEP = 12, cache = {};
exports.handler = async function (event) {
  var d = String((event.queryStringParameters || {}).d || 'cincinnati'), key = process.env.SUPABASE_SECRET_KEY;
  if (!Object.prototype.hasOwnProperty.call(V.DISTRICTS, d) && d !== 'cincinnati') return V.json(400, { error: 'unknown district' });
  if (!key) return V.json(503, { error: 'not configured' });
  if (cache[d] && Date.now() - cache[d].at < 6e5) return V.json(200, cache[d].body);
  try { var body = { months: await build(key, d === 'cincinnati' ? CIN : V.DISTRICTS[d]) }; cache[d] = { at: Date.now(), body: body }; return V.json(200, body); }
  catch (e) { return cache[d] ? V.json(200, cache[d].body) : V.json(502, { error: 'unavailable' }); }
};
var CIN = ['501', '502', '319', '317', '1163', '327', '401', '325'];
function nextMonth(m) { var p = m.split('-'), y = +p[0], k = +p[1] + 1; if (k > 12) { k = 1; y++; } return y + '-' + String(k).padStart(2, '0'); }
async function build(key, STORES) {
  var inS = 'store_num=in.(' + STORES.join(',') + ')', newest = await V.sb(key, 'rt_daily?select=business_date&order=business_date.desc&limit=1');
  var now = newest[0] ? String(newest[0].business_date).slice(0, 7) : '', list = [], m = FIRST;
  while (m < now) { list.push(m); m = nextMonth(m); }
  list = list.slice(-KEEP);
  var goals = await V.sb(key, 'store_goals?select=store_num,goal_month,voice_goal,internet_goal,ups_data_goal,accy_goal,revenue_goal&' + inS);
  var raw = await Promise.all(list.map(function (m) { var nx = nextMonth(m); return Promise.all([
    V.sb(key, 'rt_daily?select=business_date,store_num,manager_name,guests,total_rev,total_opps,ppv,ups,data,aia_submits,fiber_submits,video,aia_green,acc_sale_price,htp&' + inS + '&business_date=gte.' + m + '-01&business_date=lt.' + nx + '-01&order=business_date.asc&limit=1000'),
    V.sb(key, 'store_actuals?select=store_num,as_of_date,new_voice,data_upgrades,internet_tv,acc_sale_price,total_revenue,htp,pulled_at&' + inS + '&pulled_at=gte.' + m + '-20&pulled_at=lt.' + nx + '-03&order=pulled_at.desc&limit=1000')]); }));
  var prevRev = 0;
  return list.map(function (m, i) {
    var rt = raw[i][0], act = raw[i][1].filter(function (a) { return M.through(a).slice(0, 7) === m; }), p = m.split('-'), end = m + '-' + new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate();
    act = M.fresh(act, rt, prevRev);
    var g = {}; goals.forEach(function (x) { if (String(x.goal_month).slice(0, 7) === m) g[String(x.store_num)] = x; });
    var thru = act.reduce(function (t, a) { var x = M.through(a); return x > t ? x : t; }, ''), stores = {}, rev = 0;
    STORES.forEach(function (s) {
      var mine = rt.filter(function (r) { return String(r.store_num) === s; }), sum = function (f) { return mine.reduce(function (t, r) { return t + f(r); }, 0); }, a = act.filter(function (x) { return String(x.store_num) === s; })[0], G = g[s], w = mine.filter(function (r) { return r.manager_name; }).pop();
      // Official totals, plus any days after them; daily numbers alone if there are no official ones.
      var after = a ? M.through(a) : '', add = function (f) { return mine.reduce(function (t, r) { return r.business_date > after ? t + f(r) : t; }, 0); };
      var v = [n(a && a.total_revenue) + add(function (r) { return n(r.total_rev); }), n(a && a.new_voice) + add(function (r) { return n(r.ppv); }), n(a && a.data_upgrades) + add(function (r) { return n(r.ups) + n(r.data); }), n(a && a.internet_tv) + add(function (r) { return n(r.aia_submits) + (STORES === CIN ? 0 : n(r.fiber_submits) + n(r.video)); }), n(a && a.acc_sale_price) + add(function (r) { return n(r.acc_sale_price); }), n(a && a.htp) + add(function (r) { return n(r.htp); })];
      rev += v[0]; if (!mine.length && !a) return;
      stores[s] = { v: v.map(function (x) { return Math.round(x * 100) / 100; }), g: G ? [n(G.revenue_goal), n(G.voice_goal), n(G.ups_data_goal), n(G.internet_goal), n(G.accy_goal)] : null, guests: sum(function (r) { return n(r.guests); }), opps: sum(function (r) { return n(r.total_opps); }), accy: Math.round(sum(function (r) { return n(r.acc_sale_price); }) * 100) / 100, aia: sum(function (r) { return n(r.aia_submits); }), green: sum(function (r) { return n(r.aia_green); }), sm: w ? w.manager_name : '' };
    });
    prevRev = rev;
    return { m: m, final: thru === end, stores: stores };
  }).filter(function (x) { return Object.keys(x.stores).length; }).reverse();
}
exports.build = build;
