// $ At Risk data for the KPIrates app. Lives in Supabase (table atr_snapshot, row 'current'),
// never in this public repo or page source.
//   GET  -> names, stores, new voice / internet counts and each seller's voice minimum (no dollars)
//   POST {token} -> the same plus Cincinnati bonus-estimator dollars, only with a valid Command
//                   Center token from ccauth.js (derived from the CC password, good for today and yesterday)
var crypto = require('crypto'), gone = require('../lib/v3.js').gone;
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var EXCLUDE = /eugene\s+seitz/i;

exports.handler = async function (event) {
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  var token = '';
  if (event.httpMethod === 'POST') { try { token = String(JSON.parse(event.body || '{}').token || ''); } catch (e) { return json(400, { error: 'bad request' }); } }
  else if (event.httpMethod !== 'GET') return json(405, { error: 'GET or POST' });
  try {
    var rows = await sb(key, '/rest/v1/atr_snapshot?select=snap,act,est,updated_at&id=eq.current');
    var r = rows && rows[0];
    if (!r) return json(404, { error: 'no snapshot' });
    var act = (r.act || []).filter(function (x) { return x && !EXCLUDE.test(x[0]) && !gone(x[1]); });
    var est = r.est || {}, vmin = {};
    Object.keys(est).forEach(function (n) { if (!EXCLUDE.test(n)) vmin[n] = est[n][0]; });
    var out = { snap: r.snap, act: act, vmin: vmin, dollars: false };
    if (token) {
      var pw = await sb(key, '/rest/v1/app_secrets?select=value&name=eq.cc_password');
      pw = pw && pw[0] && pw[0].value;
      if (pw && validToken(token, pw)) {
        var e2 = {}; Object.keys(est).forEach(function (n) { if (!EXCLUDE.test(n)) e2[n] = est[n]; });
        out.est = e2; out.dollars = true;
      } else out.tokenRejected = true;
    }
    return json(200, out);
  } catch (e) { return json(502, { error: 'unavailable' }); }
};

function day(offset) { var d = new Date(Date.now() - offset * 86400000); return d.toISOString().slice(0, 10); }
function makeToken(pw, d) { return crypto.createHmac('sha256', pw).update('kp-cc|' + d).digest('hex'); }
function validToken(t, pw) { return [0, 1].some(function (o) { var m = makeToken(pw, day(o)); return m.length === t.length && crypto.timingSafeEqual(Buffer.from(m), Buffer.from(t)); }); }
exports.makeToken = makeToken; exports.day = day;

async function sb(key, path) {
  var headers = { apikey: key, Accept: 'application/json' };
  if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key;
  var res = await fetch(SB_URL + path, { headers: headers, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('supabase ' + res.status);
  return res.json();
}
function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}
