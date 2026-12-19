/* Frameless cutout portrait: hold & rub formal -> toga + 2.6s hold + NEED TO OJT lock */
(function () {
  const zone = document.getElementById('lanyardZone');
  const wrap = document.getElementById('pfWrap');
  const cv = document.getElementById('pfCanvas');
  const togaImgEl = wrap && wrap.querySelector('.pf-toga');
  const btn = document.getElementById('pfNext');
  const lbl = document.getElementById('pfNextLabel');
  const lock = document.getElementById('pfLock');
  if (!zone || !wrap || !cv || !btn || !togaImgEl) return;

  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let formalCut = null, holding = false, restoreTimer = 0, restoreRaf = 0, framesLeft = 0, lastCheck = 0, unlocked = false;

  // Remove neutral grey studio backdrop via corner flood-fill + soft edge feather
  function cutoutGrey(sourceImg) {
    const oc = document.createElement('canvas');
    const w = sourceImg.naturalWidth, h = sourceImg.naturalHeight;
    oc.width = w; oc.height = h;
    const octx = oc.getContext('2d');
    octx.drawImage(sourceImg, 0, 0);
    const id = octx.getImageData(0, 0, w, h);
    const d = id.data;
    const vis = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;

    function isBg(idx) {
      const i = idx * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const sat = max - min, lum = (r + g + b) / 3;
      return sat < 26 && lum > 58 && lum < 145;
    }
    function seed(x, y) {
      const idx = y * w + x;
      if (!vis[idx] && isBg(idx)) { vis[idx] = 1; q[tail++] = idx; }
    }
    for (let x = 0; x < w; x++) { seed(x, 0); seed(x, 1); }
    for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y); }

    while (head < tail) {
      const idx = q[head++], x = idx % w, y = (idx / w) | 0;
      d[idx * 4 + 3] = 0;
      if (x > 0) { const n = idx - 1; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
      if (x < w - 1) { const n = idx + 1; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
      if (y > 0) { const n = idx - w; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
      if (y < h - 1) { const n = idx + w; if (!vis[n] && isBg(n)) { vis[n] = 1; q[tail++] = n; } }
    }
    octx.putImageData(id, 0, 0);
    return oc;
  }

  function drawCover(alpha) {
    if (!formalCut) return;
    const w = cv.width, h = cv.height;
    const ir = formalCut.width / formalCut.height, cr = w / h;
    let sx = 0, sy = 0, sw = formalCut.width, sh = formalCut.height;
    if (ir > cr) { sw = formalCut.height * cr; sx = (formalCut.width - sw) / 2; }
    else { sh = formalCut.width / cr; sy = 0; }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.drawImage(formalCut, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
  }

  function resize() {
    const w = cv.offsetWidth, h = cv.offsetHeight;
    if (!w || !h) return;
    cv.width = w; cv.height = h;
    ctx.clearRect(0, 0, w, h);
    drawCover(1);
    togaImgEl.style.opacity = '0';
    framesLeft = 0;
  }

  // Load & cutout formal portrait
  const fImg = new Image();
  fImg.onload = () => { formalCut = cutoutGrey(fImg); resize(); };
  fImg.src = 'assets/khent-portrait.jpg';
  if (fImg.complete && fImg.naturalWidth) { formalCut = cutoutGrey(fImg); resize(); }

  // Load & cutout toga portrait
  const tImg = new Image();
  tImg.onload = () => { togaImgEl.src = cutoutGrey(tImg).toDataURL('image/png'); };
  tImg.src = 'assets/khent-toga.jpg';
  if (tImg.complete && tImg.naturalWidth) { togaImgEl.src = cutoutGrey(tImg).toDataURL('image/png'); }

  addEventListener('resize', resize);

  function toggleFrame() {
    const on = zone.classList.toggle('frame-front');
    lbl.textContent = on ? 'ID' : 'Next';
    if (on) setTimeout(resize, 60);
    else if (lock) lock.classList.remove('show');
  }
  btn.addEventListener('click', toggleFrame);
  wrap.addEventListener('click', () => {
    if (!zone.classList.contains('frame-front')) toggleFrame();
  });

  function checkReveal() {
    if (!lock || !cv.width || !cv.height) return;
    const now = performance.now();
    if (now - lastCheck < 160) return;
    lastCheck = now;
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let visible = 0;
    for (let i = 3; i < d.length; i += 64) { if (d[i] > 120) visible++; }
    const isRevealed = visible < (d.length / 64) * 0.22;
    unlocked = isRevealed;
    lock.classList.toggle('show', isRevealed);
  }

  function eraseAt(e) {
    if (!formalCut || !zone.classList.contains('frame-front')) return;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * (cv.width / r.width);
    const y = (e.clientY - r.top) * (cv.height / r.height);
    const rad = Math.max(68, cv.width * 0.28);
    const grad = ctx.createRadialGradient(x, y, rad * 0.45, x, y, rad);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    checkReveal();
  }

  function restoreStep() {
    if (holding || framesLeft <= 0) { restoreRaf = 0; return; }
    drawCover(0.05);
    framesLeft--;
    if (framesLeft < 55 && lock) lock.classList.remove('show');
    if (framesLeft <= 0) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      drawCover(1);
      togaImgEl.style.opacity = '0';
      unlocked = false;
      if (lock) lock.classList.remove('show');
      restoreRaf = 0;
      return;
    }
    restoreRaf = requestAnimationFrame(restoreStep);
  }

  cv.addEventListener('pointerdown', (e) => {
    if (!zone.classList.contains('frame-front')) return;
    e.preventDefault();
    holding = true;
    togaImgEl.style.opacity = '1';
    clearTimeout(restoreTimer);
    cancelAnimationFrame(restoreRaf);
    restoreRaf = 0;
    cv.setPointerCapture(e.pointerId);
    eraseAt(e);
  });

  cv.addEventListener('pointermove', (e) => {
    if (holding) eraseAt(e);
  });

  function stopHold(e) {
    if (!holding) return;
    holding = false;
    if (cv.hasPointerCapture(e.pointerId)) cv.releasePointerCapture(e.pointerId);
    clearTimeout(restoreTimer);
    // Hold 2.6 seconds when toga is revealed before fading back to formal
    restoreTimer = setTimeout(() => {
      framesLeft = 80;
      if (!restoreRaf) restoreRaf = requestAnimationFrame(restoreStep);
    }, unlocked ? 2600 : 900);
  }

  cv.addEventListener('pointerup', stopHold);
  cv.addEventListener('pointercancel', stopHold);
})();
