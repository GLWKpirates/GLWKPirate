// Command Center unlock: checks the Market Director password on the server, so it never appears in
// this public repo or in the page. The password lives in Supabase (table app_secrets, row
// cc_password); change it there and every browser uses the new one within 5 minutes.
// Uses the same SUPABASE_SECRET_KEY Netlify environment variable as the other functions.

var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var cache = { at: 0, value: null };

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  var pw = '';
  try { pw = String(JSON.parse(event.body || '{}').pw || ''); } catch (e) { return json(400, { error: 'bad request' }); }
  try {
    if (!cache.value || Date.now() - cache.at > 5 * 60 * 1000) {
      var headers = { apikey: key, Accept: 'application/json' };
      if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key;
      var res = await fetch(SB_URL + '/rest/v1/app_secrets?select=value&name=eq.cc_password', { headers: headers, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error('supabase ' + res.status);
      var rows = await res.json();
      cache = { at: Date.now(), value: (rows && rows[0] && rows[0].value) || null };
    }
  } catch (e) { return json(502, { error: 'unavailable' }); }
  if (!cache.value || pw !== cache.value) return json(401, { ok: false });
  // Short-lived token so the page can load Command Center-only data (atrisk.js) without keeping the password.
  var d = new Date().toISOString().slice(0, 10);
  var token = require('crypto').createHmac('sha256', cache.value).update('kp-cc|' + d).digest('hex');
  return json(200, { ok: true, token: token });
};

function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}
