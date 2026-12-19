// Month-to-date accessory sale price per opp for every store, from Supabase rt_daily
// (one row per store per business day). Store-level numbers only; used by the Top Store Belt.
var SB_URL = 'https://gpejqdfogcwbbztrmonk.supabase.co';
var CACHE_MS = 5 * 60 * 1000;
var cache = null;

exports.handler = async function () {
  var key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return json(503, { error: 'not configured' });
  if (cache && Date.now() - cache.at < CACHE_MS) return json(200, cache.body);
  try {
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    var month = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    var hdr = { apikey: key, Accept: 'application/json' };
    if (/^eyJ/.test(key)) hdr.Authorization = 'Bearer ' + key;
    var res = await fetch(SB_URL + '/rest/v1/rt_daily?select=store_num,business_date,total_opps,acc_sale_price&business_date=gte.' + month + '-01&limit=5000', { headers: hdr, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('supabase ' + res.status);
    var rows = await res.json(), t = {}, asOf = '';
    rows.forEach(function (r) {
      var s = String(r.store_num), x = t[s] = t[s] || { opps: 0, accy: 0 };
      x.opps += Number(r.total_opps || 0); x.accy += Number(r.acc_sale_price || 0);
      if (r.business_date > asOf) asOf = r.business_date;
    });
    var stores = {};
    Object.keys(t).forEach(function (s) { stores[s] = { opps: t[s].opps, accy: Math.round(t[s].accy * 100) / 100, perOpp: t[s].opps ? Math.round(t[s].accy / t[s].opps * 100) / 100 : 0 }; });
    cache = { at: Date.now(), body: { month: month, asOf: asOf, stores: stores } };
    return json(200, cache.body);
  } catch (e) { return json(502, { error: 'unavailable' }); }
};
function json(status, body) {
  return { statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}
