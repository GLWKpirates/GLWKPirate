// KPIrates V3 Command Center data. POST {token, part: 'main' | 'ops'}; nothing comes back without a valid unlock from v3auth.js.
var V = require('../lib/v3.js'), M = require('../lib/month.js'), accyopp = require('./accyopp.js'), atrisk = require('./atrisk.js');
var TABS = ['RealTime_Data', 'Days_Since_Sold', 'Manager_Overrides', 'DISTRICT🏴‍☠️', 'KPIRATE Daily', 'TOP STORE BELT'];
V.PRE.slice(1).forEach(function (p) { TABS.push(p + 'DISTRICT', p + 'KPIRATE DAILY', p + 'TOP STORE BELT'); });
var NEED = TABS.filter(function (t) { return t !== 'Manager_Overrides'; });
V.GONE.forEach(function (g) { TABS.push(g[1]); }); // their own tabs, to take them out of the district totals
var last = {}, cache = {};

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return V.json(405, { error: 'POST only' });
  var key = process.env.SUPABASE_SECRET_KEY, b;
  if (!key) return V.json(503, { error: 'not configured' });
  try { b = JSON.parse(event.body || '{}'); } catch (e) { return V.json(400, { error: 'bad request' }); }
  try { if (!V.goodToken(await V.getSecrets(key), 'cc', b.token)) return V.json(401, { ok: false }); } catch (e) { return V.json(502, { error: 'unavailable' }); }
  var part = b.part === 'ops' ? 'ops' : 'main', hit = cache[part];
  if (hit && Date.now() - hit.at < (part === 'ops' ? 3e5 : 9e4)) return V.json(200, hit.body);
  try { var body = part === 'ops' ? await ops() : await main(key); cache[part] = { at: Date.now(), body: body }; return V.json(200, body); }
  catch (e) { return hit ? V.json(200, hit.body) : V.json(502, { error: 'unavailable' }); }
};
async function tabs(list) {
  var F = {};
  await Promise.all(list.map(async function (t) { try { F[t] = last[t] = await V.gviz(t); } catch (e) { if (last[t]) F[t] = last[t]; } }));
  return F;
}
async function call(fn, q) { var r = await fn.handler(q); return r.statusCode === 200 ? JSON.parse(r.body) : null; }
// Per district: this month's sales by day, and last month's closing revenue and goals.
async function monthly(key) {
  var D = {}; V.STORES.forEach(function (s) { D[s[0]] = s[2]; }); ['501', '502', '319', '317', '1163', '327', '401', '325'].forEach(function (s) { D[s] = 0; });
  var last = await V.sb(key, 'rt_daily?select=business_date&order=business_date.desc&limit=1'), m = String(last[0].business_date).slice(0, 7), et = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }).slice(0, 7); if (et > m) m = et;
  var was = M.prevMonth(m), q = await Promise.all([1, 2].map(function (h) { return V.sb(key, 'rt_daily?select=business_date,store_num,total_rev,ppv,ups,data,aia_submits,fiber_submits,video,acc_sale_price,htp&business_date=' + (h === 1 ? 'gte.' + m + '-01&business_date=lt.' + m + '-16' : 'gte.' + m + '-16') + '&limit=1000'); }).concat([
    V.sb(key, 'store_goals?select=store_num,goal_month,voice_goal,revenue_goal&goal_month=eq.' + was + '-01'),
    V.sb(key, 'store_actuals?select=store_num,total_revenue,as_of_date,pulled_at&pulled_at=gte.' + was + '-25&pulled_at=lt.' + m + '-02&order=pulled_at.desc&limit=500')]));
  var days = [0, 1, 2, 3, 4].map(function () { return []; }), goals = days.map(function () { return { rev: 0, voice: 0 }; }), seen = {}, prevRev = 0, n = M.n;
  q[0].concat(q[1]).forEach(function (r) { var d = D[r.store_num]; if (d !== undefined) days[d].push({ d: r.business_date, rev: n(r.total_rev), voice: n(r.ppv), ups: n(r.ups) + n(r.data), net: n(r.aia_submits) + (d ? n(r.fiber_submits) + n(r.video) : 0), accy: n(r.acc_sale_price), htp: n(r.htp) }); });
  q[2].forEach(function (g) { var d = D[g.store_num]; if (d !== undefined) { goals[d].rev += n(g.revenue_goal); goals[d].voice += n(g.voice_goal); } });
  q[3].forEach(function (a) { if (D[a.store_num] === undefined || seen[a.store_num] || M.through(a).slice(0, 7) !== was) return; seen[a.store_num] = 1; prevRev += n(a.total_revenue); });
  return { days: days, goals: goals, prevRev: prevRev };
}
async function main(key) {
  var r = await Promise.all([tabs(TABS), call(accyopp, {}), call(atrisk, { httpMethod: 'GET' }), V.sb(key, 'atr_snapshot?select=est&id=eq.current').catch(function () { return []; }), monthly(key).catch(function () { return null; })]);
  // A missing tab would show as zeros, which reads as real. Better to keep the last good copy, or say it's unavailable.
  if (NEED.some(function (t) { return !r[0][t] || !r[0][t].length; })) throw new Error('workbook');
  var accy = {}; Object.keys((r[1] && r[1].stores) || {}).forEach(function (n) { accy[n] = r[1].stores[n].perOpp; });
  if (r[2] && r[3][0]) r[2].est = r[3][0].est || {};
  return V.buildCC(r[0], accy, r[2], r[4]);
}
async function ops() {
  var r = await Promise.all([V.dorTabs(), tabs(['Days_Since_Sold', 'Manager_Overrides'])]), st = V.storeList(r[1].Days_Since_Sold);
  if (!st.length) throw new Error('stores');
  return { ops: V.buildOps(Object.assign({}, r[0], r[1]), st) };
}
