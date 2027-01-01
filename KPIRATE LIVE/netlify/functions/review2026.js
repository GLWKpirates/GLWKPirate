// 2026 review (Cincinnati, behind the G-Mobile passcode): POST {token} -> 200 {ok, stores} | 401 {ok:false}
// The numbers live in Supabase (app_secrets row review_2026), never in this public repo or the page.
var V = require('../lib/v3.js');
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return V.json(405, { error: 'POST only' });
  var key = process.env.SUPABASE_SECRET_KEY, b;
  if (!key) return V.json(503, { error: 'not configured' });
  try { b = JSON.parse(event.body || '{}') || {}; } catch (e) { return V.json(400, { error: 'bad request' }); }
  try {
    if (!V.goodToken(await V.getSecrets(key), 'gm', b.token)) return V.json(401, { ok: false });
    var rows = await V.sb(key, 'app_secrets?select=value&name=eq.review_2026');
    if (!rows.length) return V.json(404, { error: 'not found' });
    return V.json(200, { ok: true, stores: JSON.parse(rows[0].value) });
  } catch (e) { return V.json(502, { error: 'unavailable' }); }
};
