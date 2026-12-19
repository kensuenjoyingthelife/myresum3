/* Cursor & touch-following Live Orb */
(function () {
  var orbs = document.querySelectorAll('[data-orb]');
  if (!orbs.length) return;
  function update(x, y) {
    orbs.forEach(function (orb) {
      var r = orb.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var dx = Math.max(-1, Math.min(1, (x - cx) / 260));
      var dy = Math.max(-1, Math.min(1, (y - cy) / 260));
      var ox = (50 + dx * 32).toFixed(1) + '%';
      var oy = (50 + dy * 32).toFixed(1) + '%';
      orb.style.setProperty('--ox', ox);
      orb.style.setProperty('--oy', oy);
      orb.style.setProperty('--oxp', (0.5 + dx * 0.5).toFixed(3));
      orb.style.setProperty('--oyp', (0.5 + dy * 0.5).toFixed(3));
    });
  }
  addEventListener('pointermove', function (e) { update(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerdown', function (e) { update(e.clientX, e.clientY); }, { passive: true });
})();
