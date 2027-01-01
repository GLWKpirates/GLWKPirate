// KPIrates V3: daily ops for one district (?d=, Cincinnati if left out), plus Cincinnati's coachings and training. Open, like the
// v2ops.js feed it builds on, but it reads the ops workbook in full (rows hidden by a filter included). Only the asked district's
// rows go out; no customer phone numbers.
var V = require('../lib/v3.js'), v2ops = require('./v2ops.js');
var cache = {};
exports.handler = async function (event) {
  var k = String((event.queryStringParameters || {}).d || 'cincinnati'), di = V.DK.indexOf(k);
  if (di < 0) return V.json(400, { error: 'unknown district' });
  if (cache[k] && Date.now() - cache[k].at < 3e5) return V.json(200, cache[k].body);
  try {
    var q = await Promise.all([V.dorTabs(), di ? null : V.gviz('Coaching_Status').catch(no), di ? null : V.gviz('Bounty_Hunter').catch(no), V.gviz('Days_Since_Sold'), V.gviz('Manager_Overrides').catch(no), V.gviz('RealTime_Data').catch(no)]);
    var T = Object.assign({}, q[0], { Coaching_Status: q[1], Bounty_Hunter: q[2] }), b = di ? {} : v2ops.build(T) || {}, st = V.storeList(q[3]);
    if (!st.length) throw new Error('stores');
    var ops = V.buildOps(Object.assign({}, q[0], { Manager_Overrides: q[4] }), st);
    ops.forEach(function (o) { mine(o, di); if (o.sub) mine(o.sub, di); });
    // Store managers from the real-time report, shown the way the Manager_Overrides tab says to.
    var name = V.namer(q[4]), sm = {}, show = {};
    (q[5] || []).slice(1).forEach(function (r) { var s = st.filter(function (x) { return x.loc === String(r[0]).trim() && x.d === di; })[0]; if (s && r[1]) sm[s.n] = name(r[1], s.n); });
    (q[4] || []).slice(1).forEach(function (r) { if (r[0] && r[1] && !/^\d+$/.test(r[0])) show[String(r[0]).toLowerCase().replace(/\s+/g, ' ').trim()] = String(r[1]).trim(); });
    V.tagStores(ops, st.filter(function (x) { return x.d === di; }));
    var g = V.buildDays(q[0], st.filter(function (x) { return x.d === di; }));
    var body = { sm: sm, show: show, ops: ops, dates: g.dates, scans: g.scans, close: g.close, merch: g.merch, facilities: g.facilities, coach: b.coach, coachUpdated: b.coachUpdated, bounty: b.bounty, bountyExported: b.bountyExported };
    cache[k] = { at: Date.now(), body: body };
    return V.json(200, body);
  } catch (e) { return cache[k] ? V.json(200, cache[k].body) : V.json(502, { error: 'unavailable' }); }
};
function no() { return null; }
// Keep one district's rows, and drop the District column since it would only repeat itself.
function mine(t, di) {
  var x = t.h.indexOf('District');
  t.r = t.r.filter(function (r) { return (r[0] >> di) & 1; }).map(function (r) { return r.filter(function (_, i) { return x < 0 || i !== x + 1; }); });
  t.h = t.h.filter(function (_, i) { return i !== x; });
}
