// KPIrates V3 passcode check for G-Mobile ('gm') and Command Center ('cc').
//   POST {door, code}  -> 200 {ok, token, links?} | 401 {ok:false} | 429 {ok:false, wait: seconds}
//   POST {door, token} -> the same for a browser that is already unlocked (tokens last 12 hours)
// The codes live in Supabase (app_secrets rows v3_gm_code and v3_cc_code) and are compared inside the database by
// v3_try(), which also counts wrong tries, so the limit holds no matter how many copies of this function are running.
var V = require('../lib/v3.js');
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return V.json(405, { error: 'POST only' });
  var key = process.env.SUPABASE_SECRET_KEY, b;
  if (!key) return V.json(503, { error: 'not configured' });
  try { b = JSON.parse(event.body || '{}'); } catch (e) { return V.json(400, { error: 'bad request' }); }
  var door = b.door === 'gm' || b.door === 'cc' ? b.door : '';
  if (!door) return V.json(400, { error: 'bad request' });
  try {
    if (b.code == null) {
      var s0 = await V.getSecrets(key);
      return V.goodToken(s0, door, b.token) ? V.json(200, done(s0, door, String(b.token))) : V.json(401, { ok: false });
    }
    if (!/^\d{4}$/.test(String(b.code))) return V.json(400, { error: 'bad request' });
    var ip = (event.headers || {})['x-nf-client-connection-ip'] || 'unknown';
    var r = await V.rpc(key, 'v3_try', { p_door: door, p_ip: ip, p_code: String(b.code) });
    if (r && r.ok === true) { var s = await V.getSecrets(key); return V.json(200, done(s, door, V.makeToken(s, door))); }
    return r && r.wait > 0 ? V.json(429, { ok: false, wait: r.wait }) : V.json(401, { ok: false });
  } catch (e) { return V.json(502, { error: 'unavailable' }); }
};
function done(s, door, token) {
  var out = { ok: true, token: token };
  if (door === 'gm') { try { out.links = JSON.parse(s.gmobile_links || '[]').filter(function (l) { return /^(https:\/\/|\/(?!\/))/.test(l[1]); }); } catch (e) { out.links = []; } out.face = V.faceToken(s); }
  return out;
}
