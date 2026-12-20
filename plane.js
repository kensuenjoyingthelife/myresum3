/* Paper Plane send flight + themed inquiry confirmation popup (Khent & Myka) */
(function () {
  var cssInjected = false;
  function injectCss() {
    if (cssInjected) return;
    cssInjected = true;
    var s = document.createElement('style');
    s.textContent =
      '@property --pp-ang{syntax:"<angle>";initial-value:0deg;inherits:false}' +
      '@keyframes ppSpin{to{--pp-ang:360deg}}' +
      '.pp-back{position:fixed;inset:0;z-index:2147482900;display:grid;place-items:center;padding:20px;' +
      'background:rgba(4,6,12,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);' +
      'opacity:0;transition:opacity 240ms cubic-bezier(.23,1,.32,1)}' +
      '.pp-back.show{opacity:1}' +
      '.pp-card{position:relative;width:100%;max-width:410px;padding:30px 26px 24px;border-radius:16px;' +
      'text-align:center;color:#f4f5f7;border:1.5px solid transparent;' +
      'transform:scale(.96) translateY(6px);opacity:0;' +
      'transition:transform 260ms cubic-bezier(.23,1,.32,1),opacity 240ms cubic-bezier(.23,1,.32,1);' +
      'box-shadow:0 24px 60px rgba(0,0,0,.6)}' +
      '.pp-back.show .pp-card{transform:scale(1) translateY(0);opacity:1}' +
      '.pp-card.khent{background:linear-gradient(#0e0f12,#0e0f12) padding-box,' +
      'conic-gradient(from var(--pp-ang),rgba(255,255,255,.12) 0deg,rgba(255,255,255,.12) 265deg,rgba(200,210,225,.75) 310deg,#ffffff 338deg,rgba(255,255,255,.12) 360deg) border-box;' +
      'animation:ppSpin 4s linear infinite}' +
      '.pp-card.myka{background:linear-gradient(rgba(10,14,24,.97),rgba(10,14,24,.97)) padding-box,' +
      'conic-gradient(from var(--pp-ang),rgba(197,3,55,.22) 0deg,rgba(197,3,55,.22) 265deg,#ff5a82 315deg,#ffffff 340deg,rgba(197,3,55,.22) 360deg) border-box;' +
      'animation:ppSpin 4s linear infinite}' +
      '.pp-ico{width:52px;height:52px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;' +
      'border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06)}' +
      '.pp-card.myka .pp-ico{border-color:rgba(197,3,55,.45);background:rgba(197,3,55,.14)}' +
      '.pp-ico svg{width:24px;height:24px;stroke:#ffffff;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
      '.pp-title{margin:0 0 10px;font-size:18px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#ffffff}' +
      '.pp-msg{margin:0 0 22px;font-size:14.5px;line-height:1.55;color:rgba(244,245,247,.84)}' +
      '.pp-btn{display:inline-flex;align-items:center;justify-content:center;min-width:124px;height:40px;padding:0 22px;' +
      'border-radius:999px;border:1px solid rgba(255,255,255,.24);background:#ffffff;color:#0e0f12;' +
      'font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;' +
      'transition:transform 160ms cubic-bezier(.23,1,.32,1),opacity 160ms ease}' +
      '.pp-card.myka .pp-btn{background:#c50337;border-color:rgba(255,255,255,.18);color:#ffffff}' +
      '.pp-btn:hover{opacity:.92}.pp-btn:active{transform:scale(.97)}' +
      '.pp-x{position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;border:0;' +
      'background:rgba(255,255,255,.06);color:rgba(255,255,255,.72);display:grid;place-items:center;cursor:pointer;' +
      'transition:background 160ms ease,transform 160ms cubic-bezier(.23,1,.32,1)}' +
      '.pp-x:hover{background:rgba(255,255,255,.14);color:#ffffff}.pp-x:active{transform:scale(.94)}' +
      '.pp-x svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}';
    document.head.appendChild(s);
  }

  function showPopup(theme, message) {
    injectCss();
    var old = document.getElementById('ppSentBack');
    if (old) old.remove();
    var back = document.createElement('div');
    back.id = 'ppSentBack';
    back.className = 'pp-back';
    back.innerHTML =
      '<div class="pp-card ' + (theme === 'myka' ? 'myka' : 'khent') + '" role="dialog" aria-modal="true" aria-labelledby="ppTitle">' +
        '<button type="button" class="pp-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
        '<div class="pp-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg></div>' +
        '<h3 class="pp-title" id="ppTitle">Email Sent</h3>' +
        '<p class="pp-msg"></p>' +
        '<button type="button" class="pp-btn">Done</button>' +
      '</div>';
    back.querySelector('.pp-msg').textContent = message;
    document.body.appendChild(back);
    var closeBtn = back.querySelector('.pp-btn');
    var xBtn = back.querySelector('.pp-x');
    function close() {
      back.classList.remove('show');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { back.remove(); }, 260);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    closeBtn.addEventListener('click', close);
    xBtn.addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { back.classList.add('show'); closeBtn.focus(); });
  }

  function flyPlane(originEl, theme, onDone) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !originEl) { onDone(); return; }

    var vw = window.innerWidth, vh = window.innerHeight;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var cv = document.createElement('canvas');
    cv.width = Math.round(vw * dpr);
    cv.height = Math.round(vh * dpr);
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    if (!ctx) { cv.remove(); onDone(); return; }

    var rect = originEl.getBoundingClientRect();
    var x0 = rect.left + rect.width * 0.5;
    var y0 = rect.top + rect.height * 0.55;
    var x1 = vw + 140;
    var y1 = Math.max(-120, y0 - vh * 0.62);
    var cx = x0 + (x1 - x0) * 0.36;
    var cy = y0 + 55;

    var pts = [];
    var t0 = performance.now();
    var dur = 1050;
    var opened = false;
    var trailCol = theme === 'myka' ? 'rgba(255,90,130,' : 'rgba(255,255,255,';
    var wingTop = theme === 'myka' ? '#ffffff' : '#f8fafc';
    var wingMid = theme === 'myka' ? '#ffd6e0' : '#cbd5e1';
    var wingFold = theme === 'myka' ? '#c50337' : '#64748b';

    function bez(t) {
      var u = 1 - t;
      return [
        u * u * x0 + 2 * u * t * cx + t * t * x1,
        u * u * y0 + 2 * u * t * cy + t * t * y1
      ];
    }

    function frame(now) {
      var raw = Math.min(1, (now - t0) / dur);
      var t = raw < 0.14
        ? -0.03 * Math.sin((raw / 0.14) * Math.PI)
        : Math.pow((raw - 0.14) / 0.86, 1.55);

      var p = bez(Math.max(0, t));
      var pNext = bez(Math.min(1, Math.max(0, t) + 0.02));
      var ang = Math.atan2(pNext[1] - p[1], pNext[0] - p[0]);

      if (raw > 0.12) pts.push([p[0], p[1]]);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // Dotted contrail
      if (pts.length > 1) {
        var fade = 1 - Math.max(0, (raw - 0.72) / 0.28);
        ctx.save();
        ctx.lineWidth = 2.2;
        ctx.setLineDash([3, 9]);
        ctx.lineCap = 'round';
        ctx.strokeStyle = trailCol + (0.58 * fade).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
        ctx.restore();
      }

      // Origami 3D-shaded paper plane
      var scale = 0.85 + 0.35 * Math.sin(Math.min(1, raw * 1.4) * Math.PI * 0.5);
      var alpha = 1 - Math.max(0, (raw - 0.84) / 0.16);
      ctx.save();
      ctx.translate(p[0], p[1]);
      ctx.rotate(ang);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 10;

      // Upper wing
      ctx.fillStyle = wingTop;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-12, -2);
      ctx.closePath();
      ctx.fill();

      // Lower wing
      ctx.fillStyle = wingMid;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(-12, 2);
      ctx.lineTo(-20, 15);
      ctx.closePath();
      ctx.fill();

      // Center crease / keel
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = wingFold;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(-12, -2);
      ctx.lineTo(-15, 7);
      ctx.lineTo(-12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (raw >= 0.68 && !opened) {
        opened = true;
        onDone();
      }
      if (raw < 1) requestAnimationFrame(frame);
      else cv.remove();
    }
    requestAnimationFrame(frame);
  }

  window.launchInquiryPlane = function (formEl, opts) {
    var theme = (opts && opts.theme) || 'khent';
    var msg = (opts && opts.message) ||
      'Email sent, thank you for considering me for your company, I look forward to connecting with you soon.';
    flyPlane(formEl, theme, function () { showPopup(theme, msg); });
  };
})();
