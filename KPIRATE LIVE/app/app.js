// App shell, loaded by every page: registers the service worker, offers "Install" on the district
// picker, says so when there's no connection, and keeps an app that's left open for days up to date.
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});

  var home = location.pathname === '/' || location.pathname === '/index.html';
  var installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var DISMISS = 'kp-install-dismissed';
  var prompt = null, card = null, bar = null;

  var css = document.createElement('style');
  css.textContent =
    '#kp-offline,#kp-install{font:600 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box}' +
    '#kp-offline{position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 24px);padding:8px 16px;border-radius:12px;background:#8F2018;color:#fff;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.35)}' +
    '#kp-install{display:none;align-items:center;gap:12px;max-width:560px;margin:20px auto 0;padding:12px 14px;border-radius:14px;background:#12222A;color:#F3E8CB;border:1px solid #E3B450}' +
    'body.launch-bg #kp-install{display:flex}' +
    '#kp-install img{width:44px;height:44px;border-radius:10px;flex:none}#kp-install div{flex:1;min-width:0}#kp-install small{display:block;font-weight:400;font-size:13px}' +
    '#kp-install button{font:inherit;min-height:44px;border:0;border-radius:10px;cursor:pointer}' +
    '#kp-install .go{background:#E3B450;color:#1B1410;padding:0 16px}#kp-install .x{background:none;color:inherit;min-width:44px;font-size:20px}';
  document.head.appendChild(css);

  /* ---------- no connection ---------- */
  function net() {
    if (navigator.onLine === false && !bar) {
      bar = document.createElement('div');
      bar.id = 'kp-offline'; bar.setAttribute('role', 'status');
      bar.textContent = 'You’re offline. Numbers won’t update until you reconnect.';
      document.body.appendChild(bar);
    } else if (navigator.onLine !== false && bar) { bar.remove(); bar = null; }
  }
  addEventListener('online', net); addEventListener('offline', net); net();

  /* ---------- left open for hours: pick up the latest version on return (home page only) ---------- */
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (home && hiddenAt && navigator.onLine !== false && Date.now() - hiddenAt > 4 * 3600e3) location.reload();
  });

  /* ---------- install card, on the district picker only ---------- */
  function dismissed() { try { return !!localStorage.getItem(DISMISS); } catch (e) { return false; } }
  function hide() { if (card) { card.remove(); card = null; } }
  function show(how) {
    if (card || installed || !home || dismissed()) return;
    card = document.createElement('section');
    card.id = 'kp-install'; card.setAttribute('aria-label', 'Install KPIrates');
    card.innerHTML = '<img src="/app/icon-192.png" alt=""><div>Get the KPIrates app<small>' + how + '</small></div>' +
      (prompt ? '<button type="button" class="go">Install</button>' : '') +
      '<button type="button" class="x" aria-label="Dismiss">×</button>';
    card.querySelector('.x').onclick = function () { try { localStorage.setItem(DISMISS, '1'); } catch (e) {} hide(); };
    var go = card.querySelector('.go');
    if (go) go.onclick = function () { var p = prompt; prompt = null; hide(); if (p) p.prompt(); };
    document.body.appendChild(card);
  }
  addEventListener('beforeinstallprompt', function (e) { if (!home || dismissed()) return; e.preventDefault(); prompt = e; show('Opens full screen from your home screen.'); });
  addEventListener('appinstalled', hide);
  if (ios) show('Tap Share, then “Add to Home Screen.”');
})();
