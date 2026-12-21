// G-Mobile (Cincinnati, password protected): checks the password on the server and only then returns the
// links. Both live in Supabase (table app_secrets, rows gmobile_password and gmobile_links), never in this
// public repo or the page. Change either there; every browser picks it up within 5 minutes.
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var cache = { at: 0, pw: null, links: [] };

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  var pw = '', token = '';
  try { var b = JSON.parse(event.body || '{}'); pw = String(b.pw || ''); token = String(b.token || ''); } catch (e) { return json(400, { error: 'bad request' }); }
  try {
    if (!cache.pw || Date.now() - cache.at > 30 * 1000) {
      var h = { apikey: key, Accept: 'application/json' };
      if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key;
      var res = await fetch(SB_URL + '/rest/v1/app_secrets?select=name,value&name=in.(gmobile_password,gmobile_links)', { headers: h, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error('supabase ' + res.status);
      var rows = await res.json(), by = {};
      (rows || []).forEach(function (r) { by[r.name] = r.value; });
      var links = []; try { links = JSON.parse(by.gmobile_links || '[]'); } catch (e) {}
      cache = { at: Date.now(), pw: by.gmobile_password || null, links: links };
    }
  } catch (e) { return json(502, { error: 'unavailable' }); }
  if (!cache.pw) return json(401, { ok: false });
  // An unlocked tab keeps a short-lived token (made from the password and the date, good today and tomorrow),
  // never the links or the password, so it always gets the current links from here.
  var crypto = require('crypto');
  var mk = function (off) { var d = new Date(Date.now() - off * 86400000).toISOString().slice(0, 10); return crypto.createHmac('sha256', cache.pw).update('kp-gm|' + d).digest('hex'); };
  var ok = pw ? pw === cache.pw : (token.length === 64 && [0, 1].some(function (o) { return crypto.timingSafeEqual(Buffer.from(mk(o)), Buffer.from(token)); }));
  if (!ok) return json(401, { ok: false });
  return json(200, { ok: true, links: cache.links, token: mk(0) });
};
function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}
