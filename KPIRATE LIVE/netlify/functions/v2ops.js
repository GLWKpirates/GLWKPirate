// KPIRATE V2: Daily ops, Coachings and Bounty Hunter for the Cincinnati district, in one call.
// Reads the Daily Ops Review workbook and the KPIrates workbook's Coaching_Status and Bounty_Hunter
// tabs through the same public read sheet.js uses, and returns them in the shapes the app draws.
// Cached for CACHE_MS. If a tab fails, that part comes back empty and the app keeps what it shipped with.

var DOR = '1-AApV1SHjNRpNA61Qvet3mcpJVyubTd9EqB1glRmhPM';
var MAIN = '1THqEyy3eZpjd4Lhy7G5nioQw1v7B699uXd8fofVy1Pk';
var CACHE_MS = 5 * 60 * 1000;
var cache = null;
// Store number from any way the reports name a store: "IN LAWRENCEBURG #401",
// "ALLIANCE MOBILE - OH HARRISON", an Opus ID, or the short name.
var TOWNS = [['LAWRENCEBURG', '401'], ['FORT WRIGHT', '502'], ['FT WRIGHT', '502'], ['FT. WRIGHT', '502'], ['NEWPORT', '501'], ['SYCAMORE', '319'], ['CINCINNATI 2', '319'],
  ['KY WRIGHT', '502'], ['PIQUA', '317'], ['HAMILTON', '1163'], ['LEBANON', '327'], ['HARRISON', '325']];
var OPUS = { TL95: '401', U3WT: '502', OVU6: '325', TYU5: '327' };
function storeOf() {
  for (var i = 0; i < arguments.length; i++) {
    var v = String(arguments[i] || '').toUpperCase().trim();
    if (!v) continue;
    if (OPUS[v]) return OPUS[v];
    var n = /#(\d+)/.exec(v); if (n && ['401', '502', '501', '319', '317', '1163', '327', '325'].indexOf(n[1]) >= 0) return n[1];
    if (n) continue;
    for (var j = 0; j < TOWNS.length; j++) if (v.indexOf(TOWNS[j][0]) >= 0) return TOWNS[j][1];
  }
  return '';
}

exports.handler = async function () {
  if (cache && Date.now() - cache.at < CACHE_MS) return json(200, cache.body, 120);
  var tabs = [[DOR, 'Daily Device Scans'], [DOR, 'Closing Checklist'], [DOR, 'Merch Audit Update'], [DOR, 'Device Alive Compliance'], [DOR, 'Count Completion'],
    [DOR, 'Open Facilities Tickets'], [DOR, 'Outstanding Shrink Research'], [DOR, 'NonSellable'], [DOR, 'Pending Hyla'], [DOR, 'EOL Device'],
    [DOR, 'Restocking Fees'], [DOR, 'Comp Offsets'], [DOR, 'Obsolete Accessories'], [MAIN, 'Coaching_Status'], [MAIN, 'Bounty_Hunter']];
  var got = await Promise.all(tabs.map(function (t) { return gviz(t[0], t[1]).catch(function () { return null; }); }));
  var T = {}; tabs.forEach(function (t, i) { T[t[1]] = got[i]; });
  var body = build(T);
  if (!body) return cache ? json(200, cache.body, 30) : json(502, { error: 'unavailable' });
  cache = { at: Date.now(), body: body };
  return json(200, body, 120);
};

function build(T) {
  var out = {}, any = false;
  var money = function (v) { var x = parseFloat(String(v || '').replace(/[^0-9.\-]/g, '')); return isFinite(x) ? x : 0; };
  var md = function (v) { var m = /(\d{1,2})\/(\d{1,2})/.exec(String(v || '')); return m ? +m[1] + '/' + +m[2] : ''; };
  var title = function (s) { return String(s || '').toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); };
  var safe = function (fn) { try { fn(); any = true; } catch (e) { /* that section stays as shipped */ } };

  // Daily device scans and closing checklist: one column per day, header on row 2.
  safe(function () {
    var r = T['Daily Device Scans']; if (!r) throw 0;
    var hdr = r[1], cin = r.slice(2).filter(function (x) { return storeOf(x[2]); });
    var cols = [];
    // Day headers come as "11/24/2026" or, for newer columns, "1-Dec" with no year.
    var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    var isoOf = {}, yr = new Date().getFullYear(), lastM = 0;
    for (var c = 3; c < hdr.length; c++) {
      var h = String(hdr[c] || ''), m, y, mo, d;
      if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(h))) { mo = +m[1]; d = +m[2]; y = +m[3]; }
      else if ((m = /^(\d{1,2})-([A-Za-z]{3})/.exec(h)) && MON[m[2].toLowerCase()]) { mo = MON[m[2].toLowerCase()]; d = +m[1]; y = yr; if (lastM && mo < lastM) y++; }
      else if ((m = /^Date\((\d{4}),(\d{1,2}),(\d{1,2})/.exec(h))) { y = +m[1]; mo = +m[2] + 1; d = +m[3]; }
      else continue;
      yr = y; lastM = mo;
      isoOf[c] = y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
      if (cin.some(function (x) { return x[c]; })) cols.push(c);
    }
    cols.sort(function (a, b) { return isoOf[a] < isoOf[b] ? -1 : 1; }); cols = cols.slice(-7);
    out.dates = cols.map(function (c) { return isoOf[c]; });
    out.scans = {}; cin.forEach(function (x) { out.scans[storeOf(x[2])] = cols.map(function (c) { return x[c] || ''; }); });
    var cl = T['Closing Checklist'];
    if (cl) {
      var ch = cl[1], map = {}; for (var k = 3; k < ch.length; k++) map[ch[k]] = k;
      // The report only lists stores that have a day marked NO; a store that isn't listed did every checklist.
      out.close = {}; Object.keys(out.scans).forEach(function (s) { out.close[s] = cols.map(function () { return true; }); });
      cl.slice(2).forEach(function (x) { var s = storeOf(x[2]); if (!s) return; out.close[s] = cols.map(function (c) { var j = map[hdr[c]]; var v = j == null ? '' : String(x[j] || '').trim(); return !/^no$/i.test(v); }); });
    }
    var last = out.dates[out.dates.length - 1].split('-');
    out.updated = new Date(Date.UTC(+last[0], +last[1] - 1, +last[2], 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  });
  safe(function () {
    var r = T['Merch Audit Update']; if (!r) throw 0; out.merch = {};
    r.slice(1).forEach(function (x) { var s = storeOf(x[1]); if (!s) return; var p = parseFloat(String(x[4]).replace('%', '')); out.merch[s] = [isFinite(p) ? p : x[4], md(x[6])]; });
  });
  safe(function () {
    var r = T['Device Alive Compliance']; if (!r) throw 0; out.da = {};
    // "1. MotoEdge26 (IMEI 353793480910275) 2 miles away offline" -> "MotoEdge26, IMEI 353793480910275"
    var list = function (v) { return String(v || '').split(/\n|(?=\d+\.\s)/).map(function (l) {
      l = l.replace(/^\s*\d+\.\s*/, '').trim(); if (!l) return '';
      var m = /^(.*?)\s*\(IMEI:?\s*([^)]*)\)/i.exec(l);
      return m ? m[1].trim() + ', IMEI ' + (/unknown/i.test(m[2]) ? 'unknown' : m[2].trim()) : l.replace(/\s+\d+ miles.*$/i, '').replace(/\s+offline$/i, '');
    }).filter(Boolean); };
    r.slice(1).forEach(function (x) { var s = storeOf(x[3]); if (!s) return; out.da[s] = [parseFloat(x[1]) || 0, list(x[4]), list(x[5])]; });
  });
  safe(function () {
    var r = T['Count Completion']; if (!r) throw 0; out.count = {};
    r.slice(1).forEach(function (x) { var s = storeOf(x[1], x[2]); if (!s) return; var bad = [['Serialized', x[3]], ['Non-serialized', x[4]], ['SIMs', x[5]]].filter(function (p) { return /^no/i.test(p[1]); });
      if (bad.length) out.count[s] = bad.map(function (p) { return p[0] + ' count: ' + String(p[1]).replace(/^no\s*-\s*/i, '').toLowerCase(); }).join('; '); });
  });
  out.items = {};
  safe(function () { var r = T['Open Facilities Tickets']; if (!r) throw 0; out.items.facilities = r.slice(1).filter(function (x) { return storeOf(x[1]); }).map(function (x) { return [storeOf(x[1]), String(x[4] || '').toLowerCase().replace(/^\w/, function (c) { return c.toUpperCase(); }), (x[3] || 'Open') + ', assigned to ' + (x[5] || 'nobody yet'), 'Requested ' + md(x[6])]; }); });
  safe(function () { var r = T['Outstanding Shrink Research']; if (!r) throw 0; out.items.shrink = r.filter(function (x) { return x[0] !== 'OPUS ID' && storeOf(x[0], x[1]); }).map(function (x) {
    return [storeOf(x[0], x[1]), x[6], ({ PHY: 'Physical' }[x[3]] || x[3]) + ' ' + String(x[4] || '').toLowerCase().replace('_', ' ') + ', ' + ({ SELLABLE: 'sellable', NONSELL: 'non-sellable', NONSELLABLE: 'non-sellable' }[String(x[7] || '').toUpperCase().replace(/[^A-Z]/g, '')] || String(x[7] || '').toLowerCase()), md(x[2]), String(x[8] || '')]; }); });
  safe(function () { var r = T['NonSellable']; if (!r) throw 0; out.items.nonsell = r.slice(1).filter(function (x) { return storeOf(x[1], x[2]); }).map(function (x) { return [storeOf(x[1], x[2]), x[4], /^y/i.test(x[8]) ? 'Next return' : 'No return due', parseInt(x[7], 10) || 0, money(x[9]), String(x[5] || '')]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : b[3] - a[3]; }); });
  safe(function () { var r = T['Pending Hyla']; if (!r) throw 0; out.items.hyla = r.slice(1).filter(function (x) { return storeOf(x[1]); }).map(function (x) { return [storeOf(x[1]), x[6], title(x[8]), md(x[9]), money(x[7]), String(x[4] || '')]; }); });
  safe(function () { var r = T['EOL Device']; if (!r) throw 0; out.items.eol = r.slice(1).filter(function (x) { return storeOf(x[1], x[2]); }).map(function (x) { return [storeOf(x[1], x[2]), x[4], String(x[5] || '')]; }); });
  safe(function () { var r = T['Restocking Fees']; if (!r) throw 0; out.items.restock = r.slice(1).filter(function (x) { return storeOf(x[0]); }).map(function (x) { return [storeOf(x[0]), money(x[4])]; }); });
  safe(function () {
    var r = T['Comp Offsets']; if (!r) throw 0;
    var dist = r.filter(function (x) { return /^\s*cincinnati\s*$/i.test(x[0]); })[0];
    var period = (r[0] || []).filter(function (v) { return /\d+\/\d+\s*-\s*\d+\/\d+/.test(v); })[0] || '';
    var hi = r.findIndex(function (x) { return String(x[0]).trim() === 'Employee'; });
    var people = r.slice(hi + 1).filter(function (x) { return x[0] && storeOf(x[1]); }).map(function (x) { return [String(x[0]).trim().replace(/^Michael Sander$/, 'Mike Sander'), storeOf(x[1]), money(x[7])]; });
    var pm = /(\d+)\/(\d+)\s*-\s*(\d+)\/(\d+)/.exec(period), mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    out.comp = { total: dist ? money(dist[6]) : people.reduce(function (t, p) { return t + p[2]; }, 0), period: pm ? mon[pm[1] - 1] + ' ' + pm[2] + ' to ' + mon[pm[3] - 1] + ' ' + pm[4] : '', people: people };
  });
  safe(function () {
    var r = T['Obsolete Accessories']; if (!r) throw 0; out.obsItems = {}; out.obsolete = { '401': 0, '502': 0, '501': 0, '319': 0, '317': 0, '1163': 0, '327': 0, '325': 0 };
    r.slice(1).forEach(function (x) { var s = storeOf(x[1], x[2]); if (!s || !x[4]) return; var q = parseInt(x[6], 10) || 0; (out.obsItems[s] = out.obsItems[s] || []).push([x[4], x[5], q]); out.obsolete[s] += q; });
  });
  safe(function () {
    var r = T['Coaching_Status']; if (!r) throw 0; out.coach = {};
    var names = function (v) { return String(v || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean); };
    r.slice(1).forEach(function (x) { var s = storeOf(x[0]); if (!s) return; out.coach[s] = [+x[2] || 0, +x[3] || 0, names(x[4]), +x[5] || 0, +x[6] || 0, names(x[7])]; });
    var u = /(\d{4})-(\d{2})-(\d{2})\s+(.*?)\s*ET/.exec((r[1] || [])[9] || '');
    if (u) out.coachUpdated = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+u[2] - 1] + ' ' + +u[3] + ', ' + u[4];
  });
  safe(function () {
    var r = T['Bounty_Hunter']; if (!r) throw 0;
    // [name, course, pct, enrolledISO, completedET 'm/d']; the app matches names to its own roster.
    out.bounty = r.slice(1).filter(function (x) { return x[0]; }).map(function (x) {
      var done = x[6] ? new Date(String(x[6]).replace(' UTC', 'Z').replace(' ', 'T')) : null;
      return [(x[0] + ' ' + x[1]).trim(), x[3], parseFloat(x[4]) || 0, String(x[5] || '').slice(0, 10),
        done && !isNaN(done) ? done.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/New_York' }) : ''];
    });
    var ex = /([A-Z][a-z]{2}) (\d{2}), \d{4}/.exec((r[1] || [])[7] || ''); if (ex) out.bountyExported = ex[1] + ' ' + +ex[2];
  });
  return any ? out : null;
}

async function gviz(id, sheet) {
  var url = 'https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:json&sheet=' + encodeURIComponent(sheet) + '&headers=0';
  var res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('upstream ' + res.status);
  var m = (await res.text()).match(/\{[\s\S]*\}/);
  var t = JSON.parse(m[0]).table;
  return (t.rows || []).map(function (r) { return (r.c || []).map(function (c) { if (!c) return ''; var v = c.f != null ? c.f : c.v; return v == null ? '' : String(v); }); });
}
function json(status, body, maxAge) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + (maxAge || 0) }, body: JSON.stringify(body) };
}
exports.build = build; exports.storeOf = storeOf;
