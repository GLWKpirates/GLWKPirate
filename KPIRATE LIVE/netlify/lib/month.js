// Month rollover rules, shared by every feed.
// The workbook only ever adds: until someone zeroes it, a new month's sales stack on top of the old month's, and the
// nightly copy of the goals carries last month's numbers under the new month's name. Both are caught here.
var V = require('./v3.js');
function n(v) { var x = parseFloat(v); return isFinite(x) ? x : 0; }
// The day a set of actuals covers: the day before it was pulled (the rollup runs after midnight Eastern).
function through(a) {
  if (!a.pulled_at) return String(a.as_of_date).slice(0, 10);
  var et = new Date(new Date(a.pulled_at).toLocaleString('en-US', { timeZone: 'America/New_York' })); et.setDate(et.getDate() - 1);
  return et.getFullYear() + '-' + String(et.getMonth() + 1).padStart(2, '0') + '-' + String(et.getDate()).padStart(2, '0');
}
// Drops actuals that still have last month inside them: they run ahead of the month's own daily sales by more than half
// of last month. What's left out is replaced by the daily numbers wherever actuals are missing.
function fresh(actuals, rt, prevRev) {
  var by = {}, rtBy = {}, bad = {}, last = prevRev ? { m: '', rev: prevRev } : null, prev = null;
  actuals.forEach(function (a) { var t = through(a), d = by[t] = by[t] || {}, s = String(a.store_num); if (!d[s] || String(a.pulled_at) > String(d[s].pulled_at)) d[s] = a; });
  rt.forEach(function (r) { rtBy[r.business_date] = (rtBy[r.business_date] || 0) + n(r.total_rev); });
  Object.keys(by).sort().forEach(function (t) {
    var m = t.slice(0, 7), rev = Object.keys(by[t]).reduce(function (x, s) { return x + n(by[t][s].total_revenue); }, 0);
    if (last && last.m !== m) prev = last;
    var own = Object.keys(rtBy).reduce(function (x, d) { return d.slice(0, 7) === m && d <= t ? x + rtBy[d] : x; }, 0);
    if (prev && prev.m < m && prev.rev > 0 && rev - own > prev.rev / 2) { bad[t] = 1; return; }
    last = { m: m, rev: rev };
  });
  return actuals.filter(function (a) { return !bad[through(a)]; });
}
var GK = ['voice_goal', 'internet_goal', 'ups_data_goal', 'accy_goal', 'revenue_goal'];
function prevMonth(m) { var p = m.split('-'), y = +p[0], k = +p[1] - 1; if (!k) { k = 12; y--; } return y + '-' + String(k).padStart(2, '0'); }
function of(goals, m) { var o = {}; goals.forEach(function (g) { if (String(g.goal_month).slice(0, 7) === m) o[String(g.store_num)] = g; }); return o; }
function same(a, b) { var k = Object.keys(a).filter(function (s) { return b[s]; }); return k.length > 0 && k.every(function (s) { return GK.every(function (f) { return Math.abs(n(a[s][f]) - n(b[s][f])) < 0.01; }); }); }
// This month's goals. A copy of last month's under a new name doesn't count. If the real ones were just loaded into the
// workbook they're used right away instead of after the overnight copy.
async function goalsFor(goals, month, STORES) {
  var now = of(goals, month), was = of(goals, prevMonth(month));
  if (Object.keys(now).length && !same(now, was)) return goals;
  var rest = goals.filter(function (g) { return String(g.goal_month).slice(0, 7) !== month; }), t = {};
  try { (await V.gviz('Targets_Data')).forEach(function (r) { var q = /#(\d+)/.exec(r[0] || ''); if (q && STORES.indexOf(q[1]) >= 0) { var v = r.slice(1, 6).map(function (x) { return n(String(x == null ? '' : x).replace(/[$,]/g, '')); }); t[q[1]] = { store_num: q[1], goal_month: month + '-01', voice_goal: v[0], internet_goal: v[1], ups_data_goal: v[2], accy_goal: v[3], revenue_goal: v[4] }; } }); } catch (e) { return rest; }
  if (!Object.keys(t).length || !Object.keys(was).length || same(t, was)) return rest;
  return rest.concat(Object.keys(t).map(function (s) { return t[s]; }));
}
module.exports = { through: through, fresh: fresh, goalsFor: goalsFor, prevMonth: prevMonth, n: n };
