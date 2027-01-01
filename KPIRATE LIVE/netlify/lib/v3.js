// KPIrates V3, shared server code: workbook reads, the daily ops tables, and the Command Center numbers.
// Not a function itself (it sits outside netlify/functions). Nothing here holds a passcode, a link or a name.
var crypto = require('crypto');
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var MAIN = '1THqEyy3eZpjd4Lhy7G5nioQw1v7B699uXd8fofVy1Pk';
var DOR = '1-AApV1SHjNRpNA61Qvet3mcpJVyubTd9EqB1glRmhPM';
var DK = ['cincinnati', 'kpod-goats', 'michiana', 'sw-michigan', 'toledo'];
var DN = ['cincinnati', 'kentucky pod', 'michiana', 'southwest michigan', 'toledo'];
var PRE = ['', 'KPOD GOATS ', 'MICHIANA ', 'SOUTHWEST MICHIGAN ', 'TOLEDO '];

// [store number, its tab in the workbook, district]
var STORES = [['1401', 'IN CORYDON #1401', 1], ['1404', 'IN JEFFERSONVILLE #1404', 1], ['1406', 'IN NEW ALBANY #1406', 1], ['1407', 'IN VETERANS PKWY #1407', 1], ['1501', 'KY DIXIE HIGHWAY #1501', 1], ['1502', 'KY FACTORY LANE #1502', 1], ['1504', 'KY HOLIDAY MANOR #1504', 1],
  ['1505', 'KY LA GRANGE #1505', 1], ['1506', 'KY LOUISVILLE #1506', 1], ['1507', 'KY MT WASHINGTON #1507', 1], ['1509', 'KY RADCLIFF #1509', 1], ['1510', 'KY S HURSTBOURNE PKWY #1510', 1], ['1511', 'KY SHELBYVILLE RD #1511', 1], ['1512', 'KY TYLER CENTER #1512', 1],
  ['101', 'MI ADRIAN #101', 2], ['137', 'MI COLDWATER #137', 2], ['303', 'OH DEFIANCE #303', 2], ['1402', 'IN FRANKFORT PLAZA #1402', 2], ['1403', 'IN GLENBROOK SQ MALL #1403', 2], ['106', 'MI HILLSDALE #106', 2],
  ['1041', 'MI GRAND HAVEN #1041', 3], ['1069', 'MI HASTINGS #1069', 3], ['1051', 'MI KALAMAZOO #1051', 3], ['1057', 'MI PAW PAW #1057', 3], ['1058', 'MI PLAINWELL #1058', 3], ['1059', 'MI SOUTH HAVEN #1059', 3], ['1060', 'MI STURGIS #1060', 3], ['1061', 'MI THREE RIVERS #1061', 3],
  ['1121', 'OH FINDLAY - TIFF AVE #1121', 4], ['311', 'OH TOLEDO FRANKLIN PARK MALL #311', 4], ['1123', 'OH FREMONT #1123', 4], ['314', 'OH HOLLAND #314', 4], ['329', 'OH MAUMEE #329', 4], ['108', 'MI MONROE #108', 4], ['305', 'OH OREGON #305', 4], ['1153', 'OH TIFFIN #1153', 4], ['306', 'OH TOLEDO #306', 4]];
// Stores taken out of the app. The reports still list them, so their rows, staff and share of the district totals are dropped here.
var GONE = [['1047', 'MI BENTON HARBOR #1047', 3]], GONE_RE = /#1047\b|\bBENTON HARBOR\b/i;
function gone(x) { return GONE_RE.test(String(x || '')); }
// A transfer between a removed store and one still here stays: the other store needs to see it.
function dropGone(t, rows) { return rows.filter(function (r) { return !r.some(gone) || (t === 'S2S Transfer' && !(gone(r[3]) && gone(r[5])) && !(gone(r[3]) ? !r[5] : !r[3])); }); }
var DISTRICTS = {}; STORES.forEach(function (x) { var k = DK[x[2]]; (DISTRICTS[k] = DISTRICTS[k] || []).push(x[0]); });

/* ---------- Supabase ---------- */
function headers(key) { var h = { apikey: key, Accept: 'application/json', 'Content-Type': 'application/json' }; if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key; return h; }
async function sb(key, path) { var r = await fetch(SB_URL + '/rest/v1/' + path, { headers: headers(key), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('supabase ' + r.status); return r.json(); }
async function rpc(key, fn, body) { var r = await fetch(SB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: headers(key), body: JSON.stringify(body), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('supabase ' + r.status); return r.json(); }

/* ---------- unlock tokens ----------
   Signed with a long random key from Supabase, never with the 4-digit code: a token signed with a 4-digit code
   could be guessed in 10,000 tries without ever touching the keypad's limit. The code is part of what gets
   signed, so changing a code ends every open session for that door. */
var HOURS = 12;
var secrets = { at: 0, v: null };
async function getSecrets(key) {
  if (secrets.v && Date.now() - secrets.at < 60000) return secrets.v;
  var rows = await sb(key, 'app_secrets?select=name,value&name=in.(v3_token_key,v3_gm_code,v3_cc_code,gmobile_links,gmobile_password)'), v = {};
  rows.forEach(function (r) { v[r.name] = r.value; });
  if (!v.v3_token_key || v.v3_token_key.length < 32) throw new Error('not configured');
  secrets = { at: Date.now(), v: v };
  return v;
}
function sign(s, door, exp) { return crypto.createHmac('sha256', s.v3_token_key).update('v3|' + door + '|' + exp + '|' + s['v3_' + door + '_code']).digest('hex'); }
// Face-Off runs on its own page with the G-Mobile day token from gmobile.js, so an unlocked G-Mobile hands it one.
function faceToken(s) { return s.gmobile_password ? crypto.createHmac('sha256', s.gmobile_password).update('kp-gm|' + new Date().toISOString().slice(0, 10)).digest('hex') : ''; }
function makeToken(s, door) { var exp = Date.now() + HOURS * 36e5; return exp + '.' + sign(s, door, exp); }
function goodToken(s, door, t) {
  var m = /^(\d{13})\.([0-9a-f]{64})$/.exec(String(t || ''));
  if (!m || !s['v3_' + door + '_code'] || +m[1] < Date.now() || +m[1] > Date.now() + HOURS * 36e5 + 6e4) return false;
  return crypto.timingSafeEqual(Buffer.from(sign(s, door, m[1])), Buffer.from(m[2]));
}

/* ---------- workbook reads ---------- */
async function text(url, ms) { var r = await fetch(url, { signal: AbortSignal.timeout(ms || 8000) }); if (!r.ok) throw new Error('sheet ' + r.status); return r.text(); }
async function gviz(tab, id) {
  var t = await text('https://docs.google.com/spreadsheets/d/' + (id || MAIN) + '/gviz/tq?tqx=out:json&headers=0&sheet=' + encodeURIComponent(tab));
  return (JSON.parse(t.match(/\{[\s\S]*\}/)[0]).table.rows || []).map(function (r) { return (r.c || []).map(function (c) { if (!c) return ''; var v = c.f != null ? c.f : c.v; return v == null ? '' : String(v); }); });
}
// The ops workbook is read as CSV by tab id. The gviz read the older pages use leaves out every row a filter is
// hiding, which is how whole districts dropped out of the checklist and device scan tabs.
var gids = { at: 0, v: null };
async function dorGids() {
  if (gids.v && Date.now() - gids.at < 36e5) return gids.v;
  var h = await text('https://docs.google.com/spreadsheets/d/' + DOR + '/htmlview'), v = {}, re = /name: "([^"]*)"[^}]*?gid: "(\d+)"/g, m;
  while ((m = re.exec(h))) v[m[1]] = m[2];
  if (!Object.keys(v).length) throw new Error('no tabs');
  gids = { at: Date.now(), v: v };
  return v;
}
function parseCsv(s) {
  var out = [], row = [], f = '', q = false;
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(f); out.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); out.push(row); }
  return out;
}
var DOR_TABS = ['Merch Audit Update', 'Outstanding Shrink Research', 'Open Facilities Tickets', 'Daily Device Scans', 'Closing Checklist', 'NonSellable', 'Pending Hyla', 'Open Drawers', 'Restocking Fees',
  'Comp Offsets', 'EOL Device', 'Count Completion', 'Obsolete Accessories', 'Obsolete Acc Summary', 'S2S Transfer', 'Product Note', 'Device Alive Compliance'];
var dor = { at: 0, v: null };
async function dorTabs() {
  if (dor.v && Date.now() - dor.at < 5 * 6e4) return dor.v;
  var g = await dorGids(), T = {}, old = dor.v || {}, ok = 0;
  await Promise.all(DOR_TABS.map(async function (t) {
    try { if (!g[t]) return; var s = await text('https://docs.google.com/spreadsheets/d/' + DOR + '/export?format=csv&gid=' + g[t]); if (/^\s*<(!doctype|html)/i.test(s)) throw 0; T[t] = dropGone(t, parseCsv(s)); ok++; }
    catch (e) { if (old[t]) T[t] = old[t]; }
  }));
  if (!ok) { if (dor.v) return dor.v; throw new Error('ops workbook unavailable'); }
  dor = { at: Date.now(), v: T };
  return T;
}

/* ---------- small helpers ---------- */
function num(x) { var v = parseFloat(String(x == null ? '' : x).replace(/[^0-9.\-]/g, '')); return isFinite(v) ? v : 0; }
function short(l) {
  var t = String(l).replace(/#\s*\d+/, '').trim().replace(/^(IN|KY|OH|MI) /, '').replace(/^CINCINNATI 2 /, '').replace(/ MAIN$/, '').toLowerCase().replace(/(^|[^a-z])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); });
  return [['Fort Wright', 'Ft. Wright'], ['Mt ', 'Mt. '], ['S Hurst', 'S. Hurst'], ['Sq ', 'Sq. '], ['Toledo Franklin Park Mall', 'Franklin Park Mall'], ['Findlay - Tiff Ave', 'Findlay']].reduce(function (s, p) { return s.replace(p[0], p[1]); }, t);
}
function etDay(iso) { return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); }
function daysBetween(a, b) { var f = function (d) { var p = String(d).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }, x = Math.round((f(b) - f(a)) / 864e5); return /^\d{4}-\d\d-\d\d$/.test(a) && isFinite(x) ? Math.max(0, x) : -1; }
// "Show as" names kept in the workbook's Manager_Overrides tab: by store number or by the name in the report.
function namer(rows) {
  var by = {}; (rows || []).slice(1).forEach(function (r) { if (r[0] && r[1]) by[String(r[0]).trim().toLowerCase()] = String(r[1]).trim(); });
  return function (name, store) { name = String(name || '').trim(); return (store && by[String(store)]) || by[name.toLowerCase()] || name; };
}

/* ---------- daily ops tables ----------
   Each table: {k, l: title, h: headers, r: rows, n: note, sub?}. A row is [district bitmask, ...cells]; a cell is text, or
   [text, tone] with tone 1 good, 2 watch, 3 bad. Customer phone numbers (the CTN column) are never included. */
function buildOps(T, stores) {
  var O = [], D = 'District', name = namer(T.Manager_Overrides);
  var byName = function (v) { var i = DN.indexOf(String(v || '').trim().toLowerCase()); return i < 0 ? 0 : 1 << i; };
  var dist = {}; stores.forEach(function (s) { dist[s.loc] = 1 << s.d; dist[s.loc.replace(/#\d+/, '').trim()] = 1 << s.d; });
  var clean = function (x) { return String(x || '').replace(/^(ALLIANCE MOBILE|MMS AQUISITION CORP|MMS) - /, '').replace(/ - DD$/, '').replace('MI IN LAWRENCEBURG', 'IN LAWRENCEBURG'); };
  var ALIAS = { 'KY WRIGHT': 'KY FORT WRIGHT' };
  var byLoc = function () { var m = 0; [].slice.call(arguments).forEach(function (x) { var c = clean(x).trim(); c = ALIAS[c] || c; m |= dist[c] || dist[c.replace(/#\d+/, '').trim()] || 0; }); return m; };
  var g = function (r, n) { var o = []; for (var i = 0; i < n; i++) o.push(String(r[i] == null ? '' : r[i]).trim()); return o; };
  var rows = function (t) { return (T[t] || []).slice(1); };
  var add = function (k, l, t, h, fn) { var o = { k: k, l: l, h: h, r: [], n: '' }; try { if (!T[t]) o.gone = true; else fn(o); } catch (e) { o.r = []; o.gone = true; } o.r = o.r.filter(function (q) { return q[0] || q.slice(1).some(function (c) { return Array.isArray(c) ? c[0] : c; }); }); O.push(o); };

  add('merch', 'Merch Audit', 'Merch Audit Update', [D, 'Location', 'Dealer code', 'Audits', 'Result', 'Reaudit required', 'Audit date', 'Reaudit due'], function (o) {
    o.n = '💰 100%   ✓ 90% or more   ✗ under 90%';
    o.r = rows('Merch Audit Update').filter(function (r) { return r[1]; }).map(function (r) { r = g(r, 8); var m = /^([\d.]+)%$/.exec(r[4]), p = m && +m[1]; if (m) r[4] = [(p >= 100 ? '💰 ' : p >= 90 ? '✓ ' : '✗ ') + r[4], p >= 90 ? 1 : 3]; return [byName(r[0]) || byLoc(r[1])].concat(r); });
  });
  add('shrink', 'Outstanding Shrink Research', 'Outstanding Shrink Research', ['OPUS ID', 'Location', 'Inventory date', 'Reason', 'Type', 'SKU', 'Item', 'Inventory', 'Serial number', 'Qty'], function (o) {
    o.r = rows('Outstanding Shrink Research').filter(function (r) { return r[1]; }).map(function (r) { r = g(r, 10); var b = byLoc(r[1]); r[1] = clean(r[1]); return [b].concat(r); });
  });
  add('fac', 'Open Facilities Tickets', 'Open Facilities Tickets', ['Ticket', 'Location', D, 'Status', 'Category', 'Assigned to', 'Requested', 'Updated', 'Merch reaudit?'], function (o) {
    o.r = rows('Open Facilities Tickets').filter(function (r) { return r[1]; }).map(function (r) { r = g(r, 9); return [byName(r[2]) || byLoc(r[1]), r[0], r[1], r[2], [r[3], r[3] === 'New' ? 3 : /^(Open|Pending)$/.test(r[3]) ? 2 : 0], r[4], r[5] || 'Nobody yet', r[6], r[7], r[8]]; });
  });
  var grid = function (o, t, f) {
    var v = T[t], h = v[1], body = v.slice(2).filter(function (r) { return r[1] && r[2]; }), last = -1;
    h.forEach(function (x, i) { if (i > 2 && String(x).trim()) last = i; });
    var c = [4, 3, 2, 1, 0].map(function (i) { return last - i; }).filter(function (i) { return i > 2; });
    o.h = ['OPUS ID', D, 'Store'].concat(c.map(function (i) { return h[i]; }));
    o.r = body.map(function (r) { return [byName(r[1])].concat(g(r, 3), c.map(function (i) { return f(String(r[i] || '').trim()); })); });
    o.last = h[last];
  };
  add('scan', 'Daily Device Scans', 'Daily Device Scans', [], function (o) { o.n = '✓ counted   ✗ no count   ⚠ cancelled. Anything else shows as the report worded it.';
    grid(o, 'Daily Device Scans', function (x) { var u = x.toUpperCase(); return u === 'COUNTED' ? ['✓', 1] : u === 'NO COUNT' ? ['✗', 3] : /^CANCELL?ED$/.test(u) ? ['⚠ Cancelled', 2] : !x ? ['—', 0] : u === '#REF!' ? ['Not reported', 2] : [x, /ERROR|NO COUNT/.test(u) ? 3 : 2]; }); });
  add('close', 'Closing Checklist', 'Closing Checklist', [], function (o) { o.n = '✓ done   ✗ not done'; grid(o, 'Closing Checklist', function (x) { return x.toUpperCase() === 'NO' ? ['✗ NO', 3] : ['✓', 1]; }); });
  add('nons', 'NonSellable', 'NonSellable', [D, 'OPUS ID', 'Location', 'SKU', 'Item', 'Serial number', 'Last transaction', 'Days old', 'Next return', 'Price'], function (o) { o.r = rows('NonSellable').filter(function (r) { return r[2]; }).map(function (r) { return [byName(r[0]) || byLoc(r[2])].concat(g(r, 10)); }); });
  add('hyla', 'Pending Hyla', 'Pending Hyla', [D, 'Store', 'Item', 'Invoice', 'IMEI', 'Model', 'Value', 'Employee', 'Date'], function (o) {
    o.n = 'Customer phone numbers are in the report but left out here.';
    o.r = rows('Pending Hyla').filter(function (r) { return r[1]; }).map(function (r) { r = g(r, 10); return [byName(r[0]) || byLoc(r[1]), r[0], clean(r[1]), r[2], r[3], r[4], r[6], r[7], r[8], r[9]]; });
  });
  add('draw', 'Open Drawers', 'Open Drawers', ['Store', 'Last end of day'], function (o) { o.r = rows('Open Drawers').filter(function (r) { return String(r[0] || '').trim(); }).map(function (r) { return [byLoc(r[0])].concat(g(r, 2)); }); });
  add('rest', 'Restocking Fees', 'Restocking Fees', ['Location', D, 'Market', 'OPUS ID', 'Dollars lost'], function (o) { o.r = rows('Restocking Fees').filter(function (r) { return byName(r[1]); }).map(function (r) { return [byName(r[1])].concat(g(r, 5)); }); });
  add('comp', 'Comp Offsets', 'Comp Offsets', [D], function (o) {
    var C = T['Comp Offsets'], hi = C.findIndex(function (r) { return String(r[0]).trim() === 'Employee'; }), z = function (r) { return r.map(function (x) { return x || '—'; }); };
    var ch = ['Intangible', 'J-Line', 'Manual discount', 'Prepaid fee discount', 'Wireless credits, invalid', 'Total'], per = (C[0] || []).filter(function (x) { return /\d+\/\d+\s*-\s*\d+\/\d+/.test(x); })[0];
    o.h = [D].concat(ch); o.r = C.slice(1, hi).filter(function (r) { return String(r[0]).trim(); }).map(function (r) { return [byName(r[0])].concat(z(g(r, 7))); });
    if (per) o.n = 'Report covers ' + per.replace(/\s*-\s*/, ' to ') + '.';
    o.sub = { h: ['Employee', 'Home store'].concat(ch), r: C.slice(hi + 1).filter(function (r) { return String(r[0]).trim(); }).map(function (r) { r = g(r, 8); r[0] = name(r[0]); return [byLoc(r[1])].concat(z(r)); }) };
  });
  add('eol', 'EOL Device', 'EOL Device', [D, 'Location', 'OPUS ID', 'SKU', 'Item', 'IMEI'], function (o) { o.r = rows('EOL Device').filter(function (r) { return String(r[0] || '').trim(); }).map(function (r) { return [byName(r[0]) || byLoc(r[1])].concat(g(r, 6)); }); });
  add('count', 'Count Completion', 'Count Completion', [D, 'Store', 'Serialized', 'Non-serialized', 'SIMs'], function (o) {
    o.r = rows('Count Completion').filter(function (r) { return byLoc(r[1], r[2]) || byName(r[0]); }).map(function (r) { r = g(r, 6); return [byLoc(r[1], r[2]) || byName(r[0]), r[0], clean(r[2] || r[1])].concat(r.slice(3, 6).map(function (x) { return [x || '—', /^no/i.test(x) ? 3 : /^yes/i.test(x) ? 1 : 0]; })); });
  });
  add('obs', 'Obsolete Accessories', 'Obsolete Accessories', [D, 'OPUS ID', 'Location', 'SKU', 'Item', 'On hand'], function (o) { o.r = rows('Obsolete Accessories').filter(function (r) { return r[2]; }).map(function (r) { return [byName(r[0]) || byLoc(r[2])].concat(g(r, 6)); }); });
  add('obsum', 'Obsolete Summary', 'Obsolete Acc Summary', ['Store', 'Pieces on hand'], function (o) { o.r = rows('Obsolete Acc Summary').filter(function (r) { return byLoc(r[0]); }).map(function (r) { return [byLoc(r[0])].concat(g(r, 2)); }); });
  add('s2s', 'S2S Transfer', 'S2S Transfer', ['Transfer', 'Created', 'Days old', 'From', 'From OPUS', 'To', 'To OPUS', 'Type', 'Category', 'Item'], function (o) { o.r = rows('S2S Transfer').filter(function (r) { return r[0]; }).map(function (r) { return [byLoc(r[3], r[5])].concat(g(r, 10)); }); });
  add('note', 'Product Note', 'Product Note', [D, 'Store ID', 'Location', 'SKU', 'Item', 'Qty to transfer'], function (o) { o.r = rows('Product Note').filter(function (r) { return r[2]; }).map(function (r) { return [byName(r[0]) || byLoc(r[2])].concat(g(r, 6)); }); });
  add('alive', 'Device Alive Compliance', 'Device Alive Compliance', [D, 'Store', 'Loaded', 'Not running Device Alive', 'Loaded but offline'], function (o) {
    var up = [].concat.apply([], T['Device Alive Compliance']).filter(function (x) { return /^updated /i.test(x); })[0]; if (up) o.n = 'Report ' + up + '.';
    o.r = rows('Device Alive Compliance').filter(function (r) { return byName(r[2]); }).map(function (r) { r = g(r, 6); return [byName(r[2]), r[2], clean(r[3]), r[1], r[4] || '—', r[5] || '—']; });
  });
  return O;
}

// Which store(s) each row belongs to, so the app can show one store's reports. Reports spell locations several ways
// ("OH OREGON #305", "OH OREGON", "OH HAMILTON CWA94"). Adds o.s beside o.r: one list of store numbers per row.
function tagStores(ops, stores) {
  var flat = function (v) { return String(Array.isArray(v) ? v[0] : v || '').toUpperCase().trim(); }, full = {}, code = {};
  stores.forEach(function (s) { full[s.loc.toUpperCase()] = s.n; full[s.loc.toUpperCase().replace(/#\d+/, '').trim()] = s.n; });
  var find = function (v) {
    v = flat(v); if (!v) return '';
    var m = /#(\d+)/.exec(v); if (m && stores.some(function (s) { return s.n === m[1]; })) return m[1];
    if (full[v]) return full[v];
    var w = v.replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(function (x) { return x && !/\d/.test(x) && !/^(OH|KY|IN|MI)$/.test(x); }).map(function (x) { return { PLZ: 'PLAZA', PK: 'PARK' }[x] || x; }); if (!w.length) return '';
    var hit = stores.filter(function (s) { var L = s.loc.toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/); return w.every(function (x) { return L.indexOf(x) >= 0; }); });
    if (!hit.length) hit = stores.filter(function (s) { return s.loc.toUpperCase().split(/\s+/)[1] === w[0]; }); // "OH FINDLAY - TIFFIN AVE": the town alone
    return hit.length === 1 ? hit[0].n : '';
  };
  var cols = function (h, re) { return h.map(function (x, i) { return re.test(x) ? i + 1 : 0; }).filter(Boolean); };
  var LOC = /^(Location|Store|Home store|From|To)$/, OPUS = /OPUS/;
  ops.forEach(function (o) { if (o.k !== 'close' && o.k !== 'scan') return; var a = cols(o.h, LOC)[0], b = cols(o.h, OPUS)[0]; o.r.forEach(function (r) { var n = find(r[a]); if (n && b) code[flat(r[b])] = n; }); });
  ops.forEach(function (o) { [o, o.sub].forEach(function (t) { if (!t) return; var a = cols(t.h, LOC), b = cols(t.h, OPUS);
    t.s = t.r.map(function (r) { var n = a.map(function (i) { return find(r[i]); }).concat(b.map(function (i) { return code[flat(r[i])] || ''; })).filter(Boolean); return n.filter(function (x, i) { return n.indexOf(x) === i; }); }); }); });
  return ops;
}

/* ---------- the last 7 days of checklists and scans, merch results and open tickets, by store number ---------- */
function buildDays(T, stores) {
  var out = { scans: {}, close: {}, merch: {}, facilities: [] }, byLoc = {}, MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  stores.forEach(function (s) { byLoc[s.loc] = s.n; });
  var num_ = function (v) { return byLoc[String(v || '').trim()] || ''; }, md = function (v) { var m = /(\d{1,2})\/(\d{1,2})/.exec(String(v || '')); return m ? +m[1] + '/' + +m[2] : ''; };
  var days = function (h) { // header text -> ISO day; newer columns read "1-Dec" with no year
    var o = {}, yr = new Date().getFullYear(), lastM = 0;
    h.forEach(function (x, c) { if (c < 3) return; x = String(x || ''); var m, y, mo, d;
      if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(x))) { mo = +m[1]; d = +m[2]; y = +m[3]; }
      else if ((m = /^(\d{1,2})-([A-Za-z]{3})/.exec(x)) && MON[m[2].toLowerCase()]) { mo = MON[m[2].toLowerCase()]; d = +m[1]; y = lastM ? yr + (mo < lastM ? 1 : 0) : yr; }
      else return;
      yr = y; lastM = mo; o[c] = y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2); });
    return o; };
  var sc = T['Daily Device Scans'];
  if (sc && sc[1]) {
    var iso = days(sc[1]), cols = Object.keys(iso).filter(function (c) { return sc.slice(2).some(function (r) { return r[c]; }); }).sort(function (a, b) { return iso[a] < iso[b] ? -1 : 1; }).slice(-7);
    out.dates = cols.map(function (c) { return iso[c]; });
    sc.slice(2).forEach(function (r) { var n = num_(r[2]); if (n) out.scans[n] = cols.map(function (c) { return String(r[c] || '').trim(); }); });
    var cl = T['Closing Checklist'];
    if (cl && cl[1]) { var ci = days(cl[1]), at = {}; Object.keys(ci).forEach(function (c) { at[ci[c]] = c; });
      cl.slice(2).forEach(function (r) { var n = num_(r[2]); if (n) out.close[n] = out.dates.map(function (d) { return at[d] == null ? null : !/^no$/i.test(String(r[at[d]] || '').trim()); }); }); }
  }
  (T['Merch Audit Update'] || []).slice(1).forEach(function (r) { var n = num_(r[1]); if (!n) return; var p = parseFloat(String(r[4]).replace('%', '')); out.merch[n] = [isFinite(p) ? p : r[4], md(r[6])]; });
  (T['Open Facilities Tickets'] || []).slice(1).forEach(function (r) { var n = num_(r[1]), t = String(r[4] || '').trim(); if (n) out.facilities.push([n, t.charAt(0) + t.slice(1).toLowerCase(), (r[3] || 'Open') + ', assigned to ' + (r[5] || 'nobody yet'), 'Requested ' + md(r[6])]); });
  return out;
}

/* ---------- stores ---------- */
function storeList(dss) { return (dss || []).slice(1).map(function (r) { var n = /#(\d+)/.exec(r[0] || ''), d = DK.indexOf(String(r[5] || '').trim()); return n && d >= 0 && !gone(r[0]) ? { n: n[1], loc: r[0].trim(), d: d, last: [r[1], r[2], r[3]] } : null; }).filter(Boolean); }

/* ---------- Command Center numbers ---------- */
var KP = [['rev', 'total revenue'], ['voice', 'new voice'], ['ups', 'prepaid'], ['net', 'internet'], ['accy', 'accessory'], ['htp', 'htp']];
// mo (from v3cc.js): each district's sales this month by day, last month's revenue and last month's goals, to tell when the
// workbook hasn't turned the month yet.
function buildCC(F, accy, atr, mo) {
  var stores = storeList(F.Days_Since_Sold), stamp = (F.Days_Since_Sold[0] || []).filter(function (x) { return /^\d{4}-\d\d-\d\dT/.test(x); })[0], today = stamp ? etDay(stamp) : etDay(Date.now());
  var name = namer(F.Manager_Overrides), rt = {}, belt = {};
  (F.RealTime_Data || []).slice(1).forEach(function (r) { rt[String(r[0]).trim()] = r; });
  PRE.forEach(function (p) { (F[p + 'TOP STORE BELT'] || []).slice(1).forEach(function (r) { var n = /#(\d+)/.exec(r[0] || ''); if (n) belt[n[1]] = r.slice(1, 5).map(num); }); });
  var S = stores.map(function (s) {
    var x = rt[s.loc] || [], b = belt[s.n] || [0, 0, 0, 0], a = accy[s.n] || 0;
    return [short(s.loc), name(x[1], s.n) || 'Open', s.d, b, a, Math.round((b[0] * 30 + b[2] * 25 + b[3] * 20 + b[1] * 10 + a / 55 * 1500) / 10) / 10, s.last.map(function (d) { return daysBetween(d, today); }),
      [5, 4, 3, 9, 12, 13, 10, 20, 22].map(function (i) { return num(x[i]); })];
  });
  var M = [], N = [], left = 0, cents = function (v) { return Math.round(v * 100) / 100; };
  // What a removed store adds to its district's totals, from its own tab. Only while the daily tab still counts it, so
  // taking it out of the workbook later doesn't take it off twice.
  var less = function (i) {
    return GONE.filter(function (g) { return g[2] === i; }).map(function (g) {
      var t = F[g[1]] || [], d = F[i ? PRE[i] + 'KPIRATE DAILY' : 'KPIRATE Daily'] || [], c = (d[0] || []).map(function (x) { return String(x || '').trim(); }).indexOf(g[1]), o = { m: {}, c: c };
      if (c < 0 || String((t[0] || [])[0] || '').trim() !== g[1]) return null;
      for (var j = 1; j < t.length; j++) { var a = String(t[j][0] || '').toLowerCase().trim(); if (a === 'kpi') break; KP.forEach(function (k) { if (a.indexOf(k[1]) >= 0 && !o.m[k[0]]) o.m[k[0]] = [num(t[j][5]), num(t[j][2])]; }); }
      return o;
    }).filter(Boolean);
  };
  PRE.forEach(function (p, i) {
    var out = {}, v = F[i ? p + 'DISTRICT' : 'DISTRICT🏴‍☠️'] || [];
    for (var j = 0; j < v.length; j++) {
      var a = String(v[j][0] || '').toLowerCase().trim();
      if (a === 'kpi') break;
      if (/days remaining/.test(a)) left = left || num(v[j][2]);
      KP.forEach(function (k) { if (a.indexOf(k[1]) >= 0 && !out[k[0]]) out[k[0]] = [num(v[j][5]), num(v[j][2]), num(v[j][7])]; });
    }
    KP.forEach(function (k) { out[k[0]] = out[k[0]] || [0, 0, 0]; });
    less(i).forEach(function (o) { KP.forEach(function (k) { var g = out[k[0]], x = o.m[k[0]]; if (x) out[k[0]] = [cents(g[0] - x[0]), cents(g[1] - x[1]), 0]; }); }); // 0: the % is worked out again below
    M.push(out);
  });
  // Days left go by the day the numbers are for: after midnight the sheet counts the new month while sales are still last night's.
  var q = today.split('-'); dim = new Date(Date.UTC(+q[0], +q[1], 0)).getUTCDate(); left = dim - +q[2] + 1;
  var daily = PRE.map(function (p, i) { var o = {}; (F[i ? p + 'KPIRATE DAILY' : 'KPIRATE Daily'] || []).slice(1, 7).forEach(function (r) { KP.forEach(function (k) { if (String(r[0] || '').toLowerCase().indexOf(k[1]) >= 0) o[k[0]] = cents(less(i).reduce(function (v, x) { return v - num(String(r[x.c]).split(' / ')[0]); }, num(String(r[1]).split(' / ')[0]))); }); }); return o; });
  var noGoal = false;
  if (mo) {
    var month = today.slice(0, 7), before = mo.days.map(function (L) { return L.reduce(function (o, x) { if (x.d.slice(0, 7) === month && x.d < today) KP.forEach(function (k) { o[k[0]] = (o[k[0]] || 0) + x[k[0]]; }); return o; }, {}); });
    var ahead = M.reduce(function (t, m, i) { return t + m.rev[0] - (daily[i].rev || 0) - (before[i].rev || 0); }, 0);
    // Still holding last month: count this month from its own days instead.
    if (mo.prevRev > 0 && ahead > mo.prevRev / 2) { M.forEach(function (m, i) { KP.forEach(function (k) { m[k[0]] = [cents((before[i][k[0]] || 0) + (daily[i][k[0]] || 0)), m[k[0]][1], 0]; }); }); S.forEach(function (s) { s[3] = [0, 0, 0, 0]; s[5] = 0; }); }
    // Goals that are still last month's aren't this month's goals.
    M.forEach(function (m, i) { var g = mo.goals[i]; if (g && g.rev > 0 && Math.abs(g.rev - m.rev[1]) < 1 && Math.abs(g.voice - m.voice[1]) < 0.5) { noGoal = true; KP.forEach(function (k) { if (k[0] !== 'htp') m[k[0]] = [m[k[0]][0], 0, 0]; }); } });
    if (noGoal) S.forEach(function (s) { s[3] = [0, 0, 0, 0]; s[5] = 0; });
  }
  // What each district needed when the day began: goal x tier, less the month before today's sales, over the days left.
  M.forEach(function (m, i) {
    var day = {}, out = {}; KP.forEach(function (k) { day[k[0]] = 0; });
    S.forEach(function (s) { if (s[2] !== i) return; var t = s[7]; day.rev += t[0]; day.voice += t[3]; day.ups += t[6]; day.net += t[4]; day.accy += t[7]; day.htp += t[8]; });
    // Counts come from the daily tab, as the sheet's own needs do: its upgrades include watches and tablets, and its accessories are sale price.
    (F[i ? PRE[i] + 'KPIRATE DAILY' : 'KPIRATE Daily'] || []).slice(1, 7).forEach(function (r) { KP.forEach(function (k) { if (String(r[0] || '').toLowerCase().indexOf(k[1]) >= 0) day[k[0]] = cents(less(i).reduce(function (v, o) { return v - num(String(r[o.c]).split(' / ')[0]); }, num(String(r[1]).split(' / ')[0]))); }); });
    KP.forEach(function (k) { var g = m[k[0]]; out[k[0]] = [day[k[0]]].concat([0.9, 1, 1.2].map(function (t) { var x = (g[1] * t - (g[0] - day[k[0]])) / left; return k[0] === 'rev' || k[0] === 'accy' ? Math.round(x * 100) / 100 : Math.ceil(x - 1e-9); })); });
    // The sheet leaves % to goal blank on the 1st of a month. Work it out the way the sheet does: finished days only, paced to month end.
    KP.forEach(function (k) { var g = m[k[0]]; if (g[2] > 0 || !(g[1] > 0)) return; var dn = +q[2] - 1; g[2] = Math.round((dn > 0 ? (g[0] - day[k[0]]) / dn : g[0]) * dim / g[1] * 1000) / 10; });
    N.push(out);
  });
  var at = {}; stores.forEach(function (s, i) { at[s.n] = i; });
  var tot = [0, 0, 0, 0, 0], risk = [];
  ((atr && atr.act) || []).forEach(function (r) { var n = /#(\d+)/.exec(r[1] || ''), i = n ? at[n[1]] : undefined; if (i === undefined) return; tot[S[i][2]]++; var d = S[i][2], e = d === 0 && atr.est ? atr.est[r[0]] : null, min = e ? Number(e[0]) || 7 : 7, nv = Number(r[2]) || 0, net = Number(r[3]) || 0, amt = null;
    if (nv >= min && net >= 1) return;
    // What they stand to lose: their trending bonus if they have one, else what unlocks once they qualify (same rule as the current Command Center).
    if (e && e.length > 4) amt = e[1] > 0 ? e[1] : nv >= min && e[2] > 0 ? e[2] : e[4];
    risk.push([name(r[0]), i, nv, net, min, amt]); });
  // early: no store has a % to goal yet, so there is nothing to rank
  return { noGoal: noGoal, early: !S.some(function (s) { return s[3].some(function (x) { return x > 0; }); }), s: S, m: M, n: N, risk: risk, tot: tot, snap: atr ? atr.snap : '', today: today, left: left, at: stamp || null };
}
function json(status, body) { return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) }; }
module.exports = { GONE: GONE, gone: gone, STORES: STORES, DISTRICTS: DISTRICTS, DK: DK, buildDays: buildDays, tagStores: tagStores, MAIN: MAIN, PRE: PRE, sb: sb, rpc: rpc, getSecrets: getSecrets, makeToken: makeToken, faceToken: faceToken, goodToken: goodToken, gviz: gviz, dorTabs: dorTabs, parseCsv: parseCsv, storeList: storeList, buildOps: buildOps, buildCC: buildCC, namer: namer, json: json };
