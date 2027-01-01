// KPIrates V3: daily ops, coachings and training for the 8 Cincinnati stores. Open, like the v2ops.js feed it builds on,
// but it reads the ops workbook in full (rows hidden by a filter included). Cincinnati rows only; no customer phone numbers.
var V = require('../lib/v3.js'), v2ops = require('./v2ops.js');
var cache = null;
exports.handler = async function () {
  if (cache && Date.now() - cache.at < 3e5) return V.json(200, cache.body);
  try {
    var q = await Promise.all([V.dorTabs(), V.gviz('Coaching_Status').catch(no), V.gviz('Bounty_Hunter').catch(no), V.gviz('Days_Since_Sold'), V.gviz('Manager_Overrides').catch(no), V.gviz('RealTime_Data').catch(no)]);
    var T = Object.assign({}, q[0], { Coaching_Status: q[1], Bounty_Hunter: q[2] }), b = v2ops.build(T) || {}, st = V.storeList(q[3]);
    if (!st.length) throw new Error('stores');
    var ops = V.buildOps(Object.assign({}, q[0], { Manager_Overrides: q[4] }), st);
    ops.forEach(function (o) { cin(o); if (o.sub) cin(o.sub); });
    // Store managers from the real-time report, shown the way the Manager_Overrides tab says to.
    var name = V.namer(q[4]), sm = {}, show = {};
    (q[5] || []).slice(1).forEach(function (r) { var s = st.filter(function (x) { return x.loc === String(r[0]).trim() && x.d === 0; })[0]; if (s && r[1]) sm[s.n] = name(r[1], s.n); });
    (q[4] || []).slice(1).forEach(function (r) { if (r[0] && r[1] && !/^\d+$/.test(r[0])) show[String(r[0]).toLowerCase().replace(/\s+/g, ' ').trim()] = String(r[1]).trim(); });
    var body = { sm: sm, show: show, ops: ops, dates: b.dates, scans: b.scans, close: b.close, merch: b.merch, facilities: (b.items || {}).facilities, coach: b.coach, coachUpdated: b.coachUpdated, bounty: b.bounty, bountyExported: b.bountyExported };
    cache = { at: Date.now(), body: body };
    return V.json(200, body);
  } catch (e) { return cache ? V.json(200, cache.body) : V.json(502, { error: 'unavailable' }); }
};
function no() { return null; }
// Keep Cincinnati's rows, and drop the District column since it would only repeat itself.
function cin(t) {
  var x = t.h.indexOf('District');
  t.r = t.r.filter(function (r) { return r[0] & 1; }).map(function (r) { return r.filter(function (_, i) { return x < 0 || i !== x + 1; }); });
  t.h = t.h.filter(function (_, i) { return i !== x; });
}
