// KPIrates V3 Command Center data. POST {token, part: 'main' | 'ops'}; nothing comes back without a valid unlock from v3auth.js.
var V = require('../lib/v3.js'), accyopp = require('./accyopp.js'), atrisk = require('./atrisk.js');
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
async function main(key) {
  var r = await Promise.all([tabs(TABS), call(accyopp, {}), call(atrisk, { httpMethod: 'GET' }), V.sb(key, 'atr_snapshot?select=est&id=eq.current').catch(function () { return []; })]);
  // A missing tab would show as zeros, which reads as real. Better to keep the last good copy, or say it's unavailable.
  if (NEED.some(function (t) { return !r[0][t] || !r[0][t].length; })) throw new Error('workbook');
  var accy = {}; Object.keys((r[1] && r[1].stores) || {}).forEach(function (n) { accy[n] = r[1].stores[n].perOpp; });
  if (r[2] && r[3][0]) r[2].est = r[3][0].est || {};
  return V.buildCC(r[0], accy, r[2]);
}
async function ops() {
  var r = await Promise.all([V.dorTabs(), tabs(['Days_Since_Sold', 'Manager_Overrides'])]), st = V.storeList(r[1].Days_Since_Sold);
  if (!st.length) throw new Error('stores');
  return { ops: V.buildOps(Object.assign({}, r[0], r[1]), st) };
}
