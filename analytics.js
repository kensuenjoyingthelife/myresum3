/* Live Supabase Visitor Analytics (device, referrer, farthest section, link clicks) */
(function () {
  if (/^(localhost|127\.0\.0\.1)$/i.test(location.hostname) || location.protocol === 'file:') return;
  try {
    if (/[?&]me=1\b/.test(location.search)) localStorage.setItem('ojt_ignore_me', '1');
    if (localStorage.getItem('ojt_ignore_me') === '1') return;
  } catch (e) {}
  var SB_URL = 'https://wszebusbgqmowertoxbv.supabase.co/rest/v1/ojt_visitors';
  var SB_KEY = 'sb_publishable_Nm19C97K3dlalDZZwSePQQ_O5hpMvN1';
  var site = location.pathname.indexOf('/myka') !== -1 ? 'myka' : 'khent';
  var ua = navigator.userAgent || '';
  var isMob = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  var os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'Mac' : /Linux/i.test(ua) ? 'Linux' : 'Other';
  var br = /FBAN|FBAV/i.test(ua) ? 'Facebook app' : /Edg/i.test(ua) ? 'Edge' : /Chrome/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : /Firefox/i.test(ua) ? 'Firefox' : 'Browser';
  var device = (isMob ? 'Phone' : 'Computer') + ' · ' + os + ' · ' + br;
  var ref = document.referrer ? (function () { try { return new URL(document.referrer).hostname; } catch (e) { return 'Direct'; } })() : 'Direct';
  var started = Date.now();
  var sid = site + '-' + started + '-' + Math.random().toString(36).slice(2, 6);
  var vid = 'Visitor ' + Math.random().toString(16).slice(2, 6).toUpperCase();
  var entry = { id: sid, vid: vid, site: site, device: device, referrer: ref, farthest: 'Top', depth: 1, clicks: [], dur: 0 };

  function sync() {
    entry.dur = Math.round((Date.now() - started) / 1000);
    fetch(SB_URL + '?on_conflict=id', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(entry)
    }).catch(function () {});
  }

  var secs = Array.from(document.querySelectorAll('main[id], section[id], footer[id]'));
  if ('IntersectionObserver' in window && secs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = secs.indexOf(e.target) + 1;
        if (i >= entry.depth) {
          entry.depth = i;
          entry.farthest = e.target.getAttribute('aria-label') || e.target.id;
          sync();
        }
      });
    }, { threshold: 0.25 });
    secs.forEach(function (s) { io.observe(s); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var label = (a.getAttribute('aria-label') || a.textContent || a.href).trim().slice(0, 40);
    if (entry.clicks.indexOf(label) === -1) { entry.clicks.push(label); sync(); }
  }, true);

  sync();
  setInterval(sync, 12000);
  addEventListener('pagehide', sync);
})();
