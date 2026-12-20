/* Exact WebGL2 3D Paper-Plane Card Fold & Flight + Themed Sent Popup (Khent & Myka) */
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

  function showPopup(theme, message, onClose) {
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
      setTimeout(function () { back.remove(); if (onClose) onClose(); }, 260);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    closeBtn.addEventListener('click', close);
    xBtn.addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { back.classList.add('show'); closeBtn.focus(); });
  }

  /* ---- Vector & Matrix helpers (exact port of paper-plane.tsx) ---- */
  function rotAbout(p, a, u, th) {
    var vx = p[0] - a[0], vy = p[1] - a[1], vz = p[2] - a[2];
    var c = Math.cos(th), s = Math.sin(th);
    var cx = u[1] * vz - u[2] * vy, cy = u[2] * vx - u[0] * vz, cz = u[0] * vy - u[1] * vx;
    var d = (u[0] * vx + u[1] * vy + u[2] * vz) * (1 - c);
    return [a[0] + vx * c + cx * s + u[0] * d, a[1] + vy * c + cy * s + u[1] * d, a[2] + vz * c + cz * s + u[2] * d];
  }
  function m4() { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++)
      for (var r = 0; r < 4; r++) {
        var s = 0;
        for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
      }
    return o;
  }
  function tr(x, y, z) { var m = m4(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function rx(t) { var m = m4(), c = Math.cos(t), s = Math.sin(t); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
  function ry(t) { var m = m4(), c = Math.cos(t), s = Math.sin(t); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
  function rz(t) { var m = m4(), c = Math.cos(t), s = Math.sin(t); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
  function sc(k) { var m = m4(); m[0] = m[5] = m[10] = k; return m; }
  function persp(fov, asp, n, f) {
    var m = new Float32Array(16), t = 1 / Math.tan(fov / 2);
    m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = (2 * f * n) / (n - f);
    return m;
  }
  function xf(m, p) {
    var x = p[0], y = p[1], z = p[2];
    var w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
  }

  /* ---- 4-stage true 3D origami paper-plane fold mesh ---- */
  function buildPlane(W, H) {
    var hw = W / 2, hh = H / 2, verts = [], tris = [], GX = 4, GY = 5;
    for (var j = 0; j <= GY; j++)
      for (var i = 0; i <= GX; i++)
        verts.push({ u: i / GX, v: j / GY, st: [[-hw + (W * i) / GX, -hh + (H * j) / GY, 0]] });
    for (var j2 = 0; j2 < GY; j2++)
      for (var i2 = 0; i2 < GX; i2++) {
        var a = j2 * (GX + 1) + i2, b = a + 1, c = a + GX + 2, d = a + GX + 1;
        tris.push([a, b, c], [a, c, d]);
      }

    var edgeCache = {};
    function split(ls, a, d) {
      edgeCache = {};
      function sd(idx) { var p = verts[idx].st[ls]; return d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0]); }
      function mid(i, j) {
        var key = i < j ? i + '-' + j : j + '-' + i;
        if (edgeCache[key] !== undefined) return edgeCache[key];
        var si = sd(i), sj = sd(j), t = si / (si - sj), A = verts[i], B = verts[j];
        var st = A.st.map(function (p, k) {
          return [p[0] + (B.st[k][0] - p[0]) * t, p[1] + (B.st[k][1] - p[1]) * t, p[2] + (B.st[k][2] - p[2]) * t];
        });
        verts.push({ u: A.u + (B.u - A.u) * t, v: A.v + (B.v - A.v) * t, st: st });
        edgeCache[key] = verts.length - 1;
        return verts.length - 1;
      }
      var out = [], eps = 0.01;
      for (var ti = 0; ti < tris.length; ti++) {
        var trTri = tris[ti], s = trTri.map(sd);
        if (s.every(function (x) { return x >= -eps; }) || s.every(function (x) { return x <= eps; })) { out.push(trTri); continue; }
        var pos = [], neg = [];
        for (var k = 0; k < 3; k++) {
          var i = trTri[k], j = trTri[(k + 1) % 3], si = s[k], sj = s[(k + 1) % 3];
          if (si >= -eps) pos.push(i);
          if (si <= eps) neg.push(i);
          if ((si > eps && sj < -eps) || (si < -eps && sj > eps)) { var m = mid(i, j); pos.push(m); neg.push(m); }
        }
        [pos, neg].forEach(function (poly) { for (var k2 = 1; k2 < poly.length - 1; k2++) out.push([poly[0], poly[k2], poly[k2 + 1]]); });
      }
      tris = out;
    }

    function sideFn(ls, a, d, probe) {
      var sgn = Math.sign(d[0] * (probe[1] - a[1]) - d[1] * (probe[0] - a[0]));
      return {
        side: function (p) { return sgn * (d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) > 0.01; },
        dist: function (p) { return Math.abs(d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])); },
        ls: ls
      };
    }
    function norm(x, y) { var l = Math.hypot(x, y); return [x / l, y / l]; }
    function signFor(a, u, probe, wantUp) {
      var r = rotAbout(probe, a, u, Math.PI / 2);
      return (r[2] > probe[2]) === wantUp ? 1 : -1;
    }

    var stages = [], sideStage = [];
    function addStage(defs) {
      var k = stages.length;
      defs.forEach(function (df) { split(df.ls, df.a, df.d); });
      var rots = [], lsList = [];
      defs.forEach(function (df) {
        var sf = sideFn(df.ls, df.a, df.d, df.probe);
        var ax = df.axis ? df.axis(k) : { A: [df.a[0], df.a[1], 0], U: [df.d[0], df.d[1], 0] };
        var probe3 = [df.probe[0], df.probe[1], 0];
        var sgn = signFor(ax.A, ax.U, probe3, df.up);
        rots.push({ side: sf.side, dist: sf.dist, axisA: ax.A, axisU: ax.U, th: df.th * sgn, lift: df.lift });
        lsList.push(df.ls);
      });
      stages.push({ rots: rots });
      sideStage.push(lsList);
      verts.forEach(function (vt) {
        var prev = vt.st[k], next = prev;
        for (var r = 0; r < rots.length; r++) {
          var R = rots[r], sp = vt.st[lsList[r]];
          if (R.side(sp)) {
            next = rotAbout(prev, R.axisA, R.axisU, R.th);
            if (R.lift) next = [next[0], next[1], next[2] + R.lift * Math.min(1, R.dist(sp) / 18)];
            break;
          }
        }
        vt.st[k + 1] = next;
      });
    }

    // 1. Top corners to center line
    addStage([
      { ls: 0, a: [0, hh], d: norm(-hw, -hw), probe: [-hw, hh], th: Math.PI, lift: 1.4, up: true },
      { ls: 0, a: [0, hh], d: norm(hw, -hw), probe: [hw, hh], th: Math.PI, lift: 1.4, up: true }
    ]);
    // 2. New edges to center again
    var bAng = Math.tan(Math.PI / 8);
    addStage([
      { ls: 1, a: [0, hh], d: norm(-bAng, -1), probe: [-hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
      { ls: 1, a: [0, hh], d: norm(bAng, -1), probe: [hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true }
    ]);
    // 3. Fold in half around keel
    var keel = (80 * Math.PI) / 180;
    addStage([
      { ls: 2, a: [0, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, up: true },
      { ls: 2, a: [0, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, up: true }
    ]);
    // 4. Wings back out to level
    var dk = Math.max(14, W * 0.1), s3 = stages[2];
    var hingeL = rotAbout([-dk, 0, 0], s3.rots[0].axisA, s3.rots[0].axisU, s3.rots[0].th);
    var hingeR = rotAbout([dk, 0, 0], s3.rots[1].axisA, s3.rots[1].axisU, s3.rots[1].th);
    addStage([
      { ls: 2, a: [-dk, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, axis: function () { return { A: hingeL, U: [0, 1, 0] }; }, up: false },
      { ls: 2, a: [dk, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, axis: function () { return { A: hingeR, U: [0, 1, 0] }; }, up: false }
    ]);
    for (var r = 0; r < 2; r++) {
      var R = stages[3].rots[r];
      var tip = rotAbout(r === 0 ? [-hw, 0, 0] : [hw, 0, 0], s3.rots[r].axisA, s3.rots[r].axisU, s3.rots[r].th);
      var a1 = rotAbout(tip, R.axisA, R.axisU, R.th);
      var a2 = rotAbout(tip, R.axisA, R.axisU, -R.th);
      if (Math.abs(a2[2] - R.axisA[2]) < Math.abs(a1[2] - R.axisA[2])) R.th = -R.th;
    }
    verts.forEach(function (vt) {
      var prev = vt.st[3], next = prev;
      for (var r2 = 0; r2 < 2; r2++) {
        var R2 = stages[3].rots[r2];
        if (R2.side(vt.st[2])) { next = rotAbout(prev, R2.axisA, R2.axisU, R2.th); break; }
      }
      vt.st[4] = next;
    });

    var flatIdx = [];
    tris.forEach(function (t) { flatIdx.push(t[0], t[1], t[2]); });
    var idx = new Uint16Array(flatIdx);
    var uv = new Float32Array(verts.length * 2);
    verts.forEach(function (v, i) { uv[i * 2] = v.u; uv[i * 2 + 1] = v.v; });

    return {
      count: verts.length, idx: idx, uv: uv,
      pose: function (s, t, out) {
        for (var i = 0; i < verts.length; i++) {
          var vt = verts[i], p = vt.st[s];
          if (s < 4 && t > 0) {
            var st = stages[s], ls = sideStage[s];
            for (var r3 = 0; r3 < st.rots.length; r3++) {
              var R3 = st.rots[r3], sp = vt.st[ls[r3]];
              if (R3.side(sp)) {
                p = rotAbout(p, R3.axisA, R3.axisU, R3.th * t);
                if (R3.lift) p = [p[0], p[1], p[2] + R3.lift * t * Math.min(1, R3.dist(sp) / 18)];
                break;
              }
            }
          }
          out[i * 3] = p[0]; out[i * 3 + 1] = p[1]; out[i * 3 + 2] = p[2];
        }
        return out;
      }
    };
  }

  /* ---- Themed letter paper texture (exact paper-plane.tsx layout in Khent & Myka site themes) ---- */
  function drawCardTexture(cv, W, H, dpr, theme, data) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var isMyka = theme === 'myka';
    var toName = isMyka ? 'MYKA' : 'KHENT';

    c.fillStyle = isMyka ? '#240914' : '#16181f';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = isMyka ? 'rgba(255,90,130,.55)' : 'rgba(255,255,255,.32)';
    c.lineWidth = 2;
    c.strokeRect(1, 1, W - 2, H - 2);

    var pad = W * 0.09;
    c.strokeStyle = isMyka ? 'rgba(255,90,130,.22)' : 'rgba(255,255,255,.14)';
    c.lineWidth = 1;
    for (var y = H * 0.3; y < H - pad * 0.8; y += 26) {
      c.beginPath(); c.moveTo(pad, y); c.lineTo(W - pad, y); c.stroke();
    }
    // AIR MAIL stamp
    var sw = W * 0.16, sh = sw * 1.2, sx = W - pad - sw, sy = pad * 0.8;
    c.fillStyle = isMyka ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.85)';
    c.fillRect(sx - 2, sy - 2, sw + 4, sh + 4);
    c.fillStyle = isMyka ? '#c50337' : '#0e0f12';
    c.fillRect(sx, sy, sw, sh);
    c.fillStyle = '#ffffff';
    c.beginPath();
    var scx = sx + sw / 2, scy = sy + sh * 0.45, sk = sw * 0.28;
    c.moveTo(scx - sk, scy + sk * 0.2); c.lineTo(scx + sk, scy - sk * 0.6); c.lineTo(scx - sk * 0.1, scy + sk * 0.7);
    c.closePath(); c.fill();
    c.font = '600 ' + Math.max(7, sw * 0.14) + 'px system-ui, sans-serif';
    c.textAlign = 'center'; c.fillText('AIR MAIL', scx, sy + sh * 0.88);
    c.textAlign = 'left';

    c.fillStyle = isMyka ? 'rgba(255,190,208,.72)' : 'rgba(220,226,238,.68)';
    c.font = '500 ' + Math.max(9, W * 0.032) + 'px ui-monospace, monospace';
    c.fillText('TO · ' + toName, pad, pad * 1.15);
    c.fillText('INTERN OPPORTUNITY', pad, pad * 1.15 + W * 0.055);

    c.fillStyle = '#ffffff';
    c.font = '600 ' + Math.max(15, W * 0.072) + 'px "Segoe Print", cursive, sans-serif';
    c.fillText('Dear ' + (isMyka ? 'Myka' : 'Khent') + ',', pad, H * 0.3 - 6);
    c.font = '500 ' + Math.max(12, W * 0.055) + 'px "Segoe Print", cursive, sans-serif';
    c.fillStyle = 'rgba(248,250,252,.92)';
    var body = (data.message || 'Internship inquiry...').replace(/\s+/g, ' ').trim();
    c.fillText(body.slice(0, 34), pad, H * 0.3 + 20);
    if (body.length > 34) c.fillText(body.slice(34, 68), pad, H * 0.3 + 46);

    c.fillStyle = '#ffffff';
    c.font = '600 ' + Math.max(13, W * 0.062) + 'px "Segoe Print", cursive, sans-serif';
    c.textAlign = 'right';
    c.fillText('— ' + (data.company || 'Company').toUpperCase(), W - pad, H - pad * 1.25);
    c.font = '500 ' + Math.max(9, W * 0.032) + 'px ui-monospace, monospace';
    c.fillStyle = isMyka ? 'rgba(255,190,208,.78)' : 'rgba(203,213,225,.75)';
    c.fillText(data.email || '', W - pad, H - pad * 0.65);
    c.textAlign = 'left';
  }

  /* ---- Lightweight WebGL2 3D fold + flight (exact paper-plane.tsx silhouette in Khent/Myka themes) ---- */
  var VS = '#version 300 es\nin vec3 p; in vec2 uv; uniform mat4 mv; uniform mat4 pr; out vec2 vUv; out vec3 vP;\nvoid main(){ vUv = uv; vec4 w = mv * vec4(p,1.); vP = w.xyz; gl_Position = pr * w; }';
  var FS_KHENT = '#version 300 es\nprecision mediump float; in vec2 vUv; in vec3 vP; uniform sampler2D tx; uniform float fade; out vec4 o;\nvoid main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); vec3 L = normalize(vec3(-.55,.35,.76)); float d = abs(dot(n, L)); float sh = .68 + .42 * d + .08 * pow(d, 18.); vec3 c = gl_FrontFacing ? texture(tx, vUv).rgb : vec3(.78,.81,.86); o = vec4(c * sh, fade); }';
  var FS_MYKA = '#version 300 es\nprecision mediump float; in vec2 vUv; in vec3 vP; uniform sampler2D tx; uniform float fade; out vec4 o;\nvoid main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); vec3 L = normalize(vec3(-.55,.35,.76)); float d = abs(dot(n, L)); float sh = .68 + .42 * d + .08 * pow(d, 18.); vec3 c = gl_FrontFacing ? texture(tx, vUv).rgb : vec3(.88,.16,.36); o = vec4(c * sh, fade); }';

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }

  function flyWebGL(rect, tex, theme, onDone) {
    var vw = window.innerWidth, vh = window.innerHeight;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    var wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none';
    var cv = document.createElement('canvas');
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    var trail = document.createElement('canvas');
    trail.width = cv.width; trail.height = cv.height;
    trail.style.cssText = cv.style.cssText;
    wrap.appendChild(trail);
    wrap.appendChild(cv);
    document.body.appendChild(wrap);

    var gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: false, alpha: true, powerPreference: 'low-power' });
    if (!gl) { wrap.remove(); onDone(); return; }

    function mkSh(type, src) { var x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; }
    var pg = gl.createProgram();
    gl.attachShader(pg, mkSh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pg, mkSh(gl.FRAGMENT_SHADER, theme === 'myka' ? FS_MYKA : FS_KHENT));
    gl.linkProgram(pg);
    gl.useProgram(pg);

    var W = Math.min(280, Math.max(210, Math.min(vw * 0.62, 280)));
    var H = Math.round(W * (560 / 440));
    var P = buildPlane(W, H);
    var pos = new Float32Array(P.count * 3);
    var pb = gl.createBuffer(), ub = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ub);
    gl.bufferData(gl.ARRAY_BUFFER, P.uv, gl.STATIC_DRAW);
    var aUv = gl.getAttribLocation(pg, 'uv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    var aP = gl.getAttribLocation(pg, 'p');
    gl.enableVertexAttribArray(aP);
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.idx, gl.STATIC_DRAW);

    var tx = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    var fov = (30 * Math.PI) / 180;
    var D = vh / 2 / Math.tan(fov / 2);
    var pr = persp(fov, vw / vh, 20, D * 6);
    var view = tr(0, 0, -D);
    var uMv = gl.getUniformLocation(pg, 'mv');
    var uPr = gl.getUniformLocation(pg, 'pr');
    var uFade = gl.getUniformLocation(pg, 'fade');
    gl.uniformMatrix4fv(uPr, false, pr);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, cv.width, cv.height);

    var cx0 = rect.left + W / 2 - vw / 2;
    var cy0 = vh / 2 - (rect.top + H / 2);
    var tc = trail.getContext('2d');
    var pts = [];
    var trailRgb = theme === 'myka' ? '255,90,130' : '225,232,242';

    var T = { f1: [0.08, 0.55], f2: [0.58, 1.02], f3: [1.05, 1.45], f4: [1.48, 1.82], tilt: [0.95, 1.82], launch: [1.95, 3.05] };
    function span(r, s) { return clamp01((s - r[0]) / (r[1] - r[0])); }
    var t0 = performance.now(), done = false;

    function frame(now) {
      var s = (now - t0) / 1000;
      var stage = 0, prog = 0;
      if (s >= T.f4[0]) { stage = 3; prog = ease(span(T.f4, s)); }
      else if (s >= T.f3[0]) { stage = 2; prog = ease(span(T.f3, s)); }
      else if (s >= T.f2[0]) { stage = 1; prog = ease(span(T.f2, s)); }
      else { stage = 0; prog = ease(span(T.f1, s)); }
      if (prog >= 1 && stage < 3) { stage++; prog = 0; }
      if (stage === 3 && prog >= 1) { stage = 4; prog = 0; }

      P.pose(stage, prog, pos);
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);

      var tl = ease(span(T.tilt, s));
      var ln = span(T.launch, s);
      var zOut = ease(clamp01(s / 0.45));
      var pitch = (-58 * Math.PI) / 180 * tl;
      var yaw = (-38 * Math.PI) / 180 * tl;
      var roll = Math.sin(s * 7) * 0.16 * ln * (1 - ln) * 4 - (6 * Math.PI) / 180 * tl;
      var k = 1 - 0.12 * tl;
      var lift = 0;
      var dist = ln < 0.14
        ? -36 * Math.sin((ln / 0.14) * Math.PI * 0.5)
        : -36 + Math.pow((ln - 0.14) / 0.86, 2.15) * Math.max(vw, vh) * 2.4;
      var rot = mul(rz(yaw), mul(rx(pitch), ry(roll)));
      var dir = xf(rot, [0, 1, 0]);
      var targetY = -vh * 0.06;
      var bx = cx0 * (1 - zOut);
      var by = cy0 * (1 - zOut) + targetY * zOut;
      var base = tr(bx + dir[0] * dist, by + dir[1] * dist, dir[2] * dist);
      var model = mul(base, mul(rot, mul(sc(k), tr(0, lift, 0))));
      var mv = mul(view, model);
      gl.uniformMatrix4fv(uMv, false, mv);
      gl.uniform1f(uFade, 1 - clamp01((ln - 0.85) / 0.15));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, P.idx.length, gl.UNSIGNED_SHORT, 0);

      if (ln > 0.12) {
        var tail = xf(mul(pr, mv), [0, -H * 0.35, 0]);
        pts.push([(tail[0] * 0.5 + 0.5) * trail.width, (0.5 - tail[1] * 0.5) * trail.height]);
      }
      tc.clearRect(0, 0, trail.width, trail.height);
      // Soft shadow drifting away
      var cPt = xf(mul(pr, mv), [0, H * 0.05, 0]);
      var px = (cPt[0] * 0.5 + 0.5) * trail.width, py = (0.5 - cPt[1] * 0.5) * trail.height;
      var up = tl * 0.6 + ln * 2;
      var rad = (W * 0.32 * (1 - 0.35 * tl) + up * 40) * dpr;
      var alpha = 0.28 * (1 - clamp01(ln * 1.6)) * clamp01(s / 0.25);
      if (alpha > 0.003) {
        var ox = (18 + up * 60) * dpr, oy = (26 + up * 80) * dpr;
        var g = tc.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rad);
        g.addColorStop(0, 'rgba(0,0,0,' + alpha.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        tc.fillStyle = g;
        tc.beginPath();
        tc.ellipse(px + ox, py + oy, rad, rad * 0.62, -0.5, 0, Math.PI * 2);
        tc.fill();
      }
      if (pts.length > 1) {
        tc.lineWidth = 2.2 * dpr;
        tc.setLineDash([2 * dpr, 9 * dpr]);
        tc.lineCap = 'round';
        tc.strokeStyle = 'rgba(' + trailRgb + ',' + (0.62 * (1 - clamp01((s - T.launch[1] + 0.1) / 0.7))).toFixed(3) + ')';
        tc.beginPath();
        tc.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) tc.lineTo(pts[i][0], pts[i][1]);
        tc.stroke();
      }
      if (s > T.launch[0] + 0.65 && !done) { done = true; onDone(); }
      if (s < T.launch[1] + 0.7) requestAnimationFrame(frame);
      else wrap.remove();
    }
    requestAnimationFrame(frame);
  }

  window.launchInquiryPlane = function (formEl, opts) {
    var theme = (opts && opts.theme) || 'khent';
    var msg = (opts && opts.message) ||
      'Email sent, thank you for considering me for your company, I look forward to connecting with you soon.';
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!formEl || reduced) { showPopup(theme, msg); return; }

    var rect = formEl.getBoundingClientRect();
    var tex = document.createElement('canvas');
    drawCardTexture(tex, rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1), theme, {
      company: (opts && opts.company) || '',
      email: (opts && opts.email) || '',
      message: (opts && opts.body) || ''
    });

    formEl.style.visibility = 'hidden';
    flyWebGL(rect, tex, theme, function () {
      showPopup(theme, msg, function () { formEl.style.visibility = ''; });
    });
  };
})();
