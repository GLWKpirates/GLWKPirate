// Cincinnati Face-Off (/cin-faceoff/): the server side of the Cincinnati Face-Off page, reached from G-Mobile.
// Same design as swmfaceoff.js, so nothing secret is ever in the browser or this public repo:
//   - unlocked by the G-Mobile password (Supabase app_secrets row gmobile_password) or an unlocked G-Mobile tab's token;
//   - live scores come from Supabase through the read-only function swm_faceoff_sql (SELECT only, sales tables only);
//   - the game's saved state (duels, Armada Cup brackets, Battleship, settings) lives in Supabase table
//     cin_faceoff_docs, one row per document path ("duels/2026-12-18", "brackets/2026-12-17", ...).
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var pwCache = { at: 0, value: null };

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  var body;
  try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'bad request' }); }

  var pw;
  try { pw = await password(key); } catch (e) { return json(502, { error: 'unavailable' }); }
  if (!pw || !authorized(pw, String(body.pw || ''), String(body.token || ''))) return json(401, { error: 'wrong password' });

  try {
    switch (body.op) {
      case 'auth': return json(200, { ok: true });
      case 'sql': {
        var q = String(body.q || '');
        if (q.length > 4000) return json(400, { error: 'query too long' });
        var rows = await sb(key, 'POST', '/rest/v1/rpc/swm_faceoff_sql', { q: q });
        return json(200, { rows: rows || [] });
      }
      case 'list': {
        var coll = String(body.coll || '');
        if (!/^[a-z_]{1,40}$/.test(coll)) return json(400, { error: 'bad collection' });
        var list = await sb(key, 'GET', '/rest/v1/cin_faceoff_docs?select=path,data,updated_at&coll=eq.' + coll + '&order=path');
        return json(200, { docs: list || [] });
      }
      case 'get': {
        var p = docPath(body.path); if (!p) return json(400, { error: 'bad path' });
        var got = await sb(key, 'GET', '/rest/v1/cin_faceoff_docs?select=path,data,updated_at&path=eq.' + encodeURIComponent(p));
        return json(200, { doc: (got && got[0]) || null });
      }
      case 'set': {
        var sp = docPath(body.path); if (!sp) return json(400, { error: 'bad path' });
        var data = body.data;
        if (!data || typeof data !== 'object') return json(400, { error: 'bad data' });
        if (JSON.stringify(data).length > 200000) return json(400, { error: 'too large' });
        await sb(key, 'POST', '/rest/v1/cin_faceoff_docs?on_conflict=path',
          [{ path: sp, coll: sp.split('/')[0], data: data, updated_at: new Date().toISOString() }],
          { Prefer: 'resolution=merge-duplicates,return=minimal' });
        return json(200, { ok: true });
      }
      case 'del': {
        var dp = docPath(body.path); if (!dp) return json(400, { error: 'bad path' });
        await sb(key, 'DELETE', '/rest/v1/cin_faceoff_docs?path=eq.' + encodeURIComponent(dp), null, { Prefer: 'return=minimal' });
        return json(200, { ok: true });
      }
      default: return json(400, { error: 'unknown op' });
    }
  } catch (e) {
    return json(502, { error: 'request failed' });
  }
};

function docPath(p) {
  p = String(p || '');
  return /^[a-z_]{1,40}\/[A-Za-z0-9_\-:.]{1,80}$/.test(p) ? p : '';
}

// The G-Mobile password itself, or the short-lived token an unlocked G-Mobile tab holds (see gmobile.js).
function authorized(pw, given, token) {
  if (given) return given === pw;
  if (token.length !== 64) return false;
  var crypto = require('crypto');
  return [0, 1].some(function (off) {
    var d = new Date(Date.now() - off * 86400000).toISOString().slice(0, 10);
    var t = crypto.createHmac('sha256', pw).update('kp-gm|' + d).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(t), Buffer.from(token));
  });
}

async function password(key) {
  if (pwCache.value && Date.now() - pwCache.at < 60 * 1000) return pwCache.value;
  var r = await sb(key, 'GET', '/rest/v1/app_secrets?select=value&name=eq.gmobile_password');
  pwCache = { at: Date.now(), value: (r && r[0] && r[0].value) || null };
  return pwCache.value;
}

async function sb(key, method, path, payload, extra) {
  var headers = { apikey: key, Accept: 'application/json' };
  if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key;
  if (payload != null) headers['Content-Type'] = 'application/json';
  if (extra) Object.keys(extra).forEach(function (k) { headers[k] = extra[k]; });
  var res = await fetch(SB_URL + path, {
    method: method, headers: headers, body: payload != null ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw new Error('supabase ' + res.status);
  var t = await res.text();
  return t ? JSON.parse(t) : null;
}

function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}
