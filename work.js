(() => {
  const root = document.getElementById('work');
  const stage = document.getElementById('woStage');
  const metaEl = document.getElementById('woMeta');
  const ticksEl = document.getElementById('woTicks');
  const detailEl = document.getElementById('woDetail');
  const closeBtn = document.getElementById('woClose');
  if (!root || !stage) return;

  const PROJECTS = [
    { title: '143 Drafts', head: '143 Drafts', tag: 'App showcase · Web', img: 'assets/work/01-143-drafts.jpg', link: 'https://143-drafts.surge.sh/',
      desc: 'A playful showcase site for my mobile apps and games, including Peso Wallet, Batang Pinoy, Freelipinas, and Kahit Saan, written in a friendly Taglish voice with an English toggle.', role: 'Design & Front-end', stack: 'HTML · CSS · JavaScript' },
    { title: 'Burgeon Booking', head: 'Burgeon', tag: 'Nightclub reservations · Web app', img: 'assets/work/02-burgeon.jpg', link: '',
      desc: 'A reservation platform for Burgeon Night Club. Guests can book sports hours, VIP couches, and event spaces, then check their booking status, all in a dark, gold-accented interface.', role: 'Full-stack Developer', stack: 'React · Tailwind · Supabase' },
    { title: 'AICS Guidance System', head: 'AICS', tag: 'Guidance management · Web app', img: 'assets/work/03-aics.jpg', link: '',
      desc: 'The official guidance management system for AICS Montalban. It covers PIN-secured access, case flow tracking, parent SMS notifications, concern reporting, and a counselor queue for serious and repeat cases.', role: 'Full-stack Developer', stack: 'React · TypeScript · Supabase' },
    { title: 'Bright Smile', head: 'Bright Smile', tag: 'Dental clinic · Interactive site', img: 'assets/work/04-brightsmile.jpg', link: 'https://sensational-truffle-632d65.netlify.app/',
      desc: 'An immersive website for BrightSmile Dental Clinic. Visitors explore the clinic room by room through interactive hotspots that turn a routine visit into a calm, welcoming experience.', role: 'Design & Front-end', stack: 'HTML · CSS · JavaScript' },
    { title: 'Travel and Tour Agency', head: 'Veloura', tag: 'Veloura Travel · Web', img: 'assets/work/05-travel.jpg', link: '',
      desc: 'A tour agency website with a 3D carousel of popular packages. Each package shows pricing, inclusions, and duration, alongside destinations, services, and custom itinerary requests.', role: 'Design & Front-end', stack: 'React · Tailwind CSS' },
    { title: 'Pinoy Kid', head: 'Pinoy Kid', tag: '3D open-world game · Web', img: 'assets/work/06-pinoykid.jpg', link: '',
      desc: 'A 3D open-world browser game set in a Filipino town. Players complete quests, earn stars, collect good deeds, explore with a minimap, and customize their character.', role: 'Game Developer', stack: 'Three.js · JavaScript' },
    { title: 'AI Native Office', head: 'AI Office', tag: '3D workspace · Simulation', img: 'assets/work/07-ai-office.jpg', link: '',
      desc: 'An isometric 3D office where AI agent robots work across departments: executive planning, design, engineering, QA and security, lounge, and meeting rooms. You can filter the view by team.', role: 'Developer', stack: 'Three.js · React' }
  ];

  const N = PROJECTS.length;
  const ACCENT = '#e2e4ea';
  const SMOKY_BG = 'linear-gradient(135deg, #242529 0%, #151619 48%, #0b0c0e 100%)';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');
  const arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>';

  // Reference orbit slots (1280x720 stage), measured from the original component.
  // [x, y, rotY, rotX, rotZ, scale, veil, z]
  const SLOTS = [
    [-182.34, -181.91, 26.11, -14.09, -13.85, 0.5179, 0.0, 68],
    [-205.98, 32.63, 34.0, 0.3, -4.75, 0.2899, 0.154, 51],
    [-149.32, 223.32, 25.46, 14.58, 3.93, 0.3189, 0.121, 52],
    [54.44, 275.41, 2.2, 21.95, -3.84, 0.2799, 0.166, 50],
    [204.16, 179.42, -22.58, 16.45, -13.94, 0.2209, 0.234, 48],
    [242.55, 50.39, -33.74, 2.74, -7.22, 0.1822, 0.279, 47],
    [195.51, -52.75, -28.48, -12.01, 3.23, 0.1611, 0.295, 45],
    [95.77, -81.7, -7.61, -21.44, -1.07, 0.1321, 0.285, 42],
    [19.87, -49.5, 18.43, -18.49, -13.2, 0.1122, 0.623, 39]
  ];
  const EXIT = [-300, -330, 22, -16, -18, 0.78, 0, 70];
  const HUB = [70, 29]; // orbit centre offset from stage centre

  // Curved-surface slices (6 strips), measured from the original at card width 716.8px
  const SLICES = [
    [4.22, -43.25, -16.711], [0.91, -15.64, -10.027], [0.03, -1.74, -3.342],
    [-0.03, -1.74, 3.342], [-0.91, -15.64, 10.027], [-4.22, -43.25, 16.711]
  ];

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpSlot = (A, B, t) => A.map((v, k) => lerp(v, B[k], t));

  // Tether lines (cards tied to the hub)
  const svgNS = 'http://www.w3.org/2000/svg';
  const tethers = document.createElementNS(svgNS, 'svg');
  tethers.setAttribute('class', 'wo-tethers');
  tethers.setAttribute('aria-hidden', 'true');
  stage.appendChild(tethers);
  const hub = document.createElement('div');
  hub.className = 'wo-hub';
  hub.setAttribute('aria-hidden', 'true');
  hub.innerHTML = '<span class="wo-hub-ring"></span><span class="wo-hub-ring r2"></span><span class="wo-hub-dot"></span>';
  stage.appendChild(hub);

  function faceHTML(p) {
    return `<div class="wo-art" style="inset:3px"><img src="${p.img}" alt="" draggable="false" loading="lazy"/></div>`;
  }

  const cards = PROJECTS.map((p, i) => {
    const el = document.createElement('div');
    el.className = 'wo-card';
    el.dataset.index = i;
    let html = '<div class="wo-shade"></div>';
    SLICES.forEach((s, k) => {
      html += `<div class="wo-slice" data-k="${k}" style="left:calc(var(--cw) * ${k} / 6 - 3px);width:calc(var(--cw) / 6 + 6px)">
        <div class="wo-face wo-band" style="left:calc(var(--cw) * -${k} / 6 + 3px);background:${SMOKY_BG};color:#f4f5f7">
          ${faceHTML(p, i)}<span class="wo-sheen"></span><span class="wo-veil"></span>
        </div></div>`;
    });
    html += `<button type="button" class="wo-hit" aria-label="${p.title}: open project"></button>`;
    el.innerHTML = html;
    stage.appendChild(el);

    const line = document.createElementNS(svgNS, 'line');
    tethers.appendChild(line);
    return { el, slices: Array.from(el.querySelectorAll('.wo-slice')), line };
  });

  // Static pinned "MORE" card — stays in place while projects orbit past it
  const moreEl = document.createElement('div');
  moreEl.className = 'wo-card is-end';
  let moreHtml = '<div class="wo-shade"></div>';
  SLICES.forEach((s, k) => {
    moreHtml += `<div class="wo-slice" data-k="${k}" style="left:calc(var(--cw) * ${k} / 6 - 3px);width:calc(var(--cw) / 6 + 6px)">
      <div class="wo-face" style="left:calc(var(--cw) * -${k} / 6 + 3px);background:${SMOKY_BG};color:#f4f5f7">
        <div class="wo-end-face"><span class="wo-end-num">MORE</span></div><span class="wo-sheen"></span><span class="wo-veil"></span>
      </div></div>`;
  });
  moreEl.innerHTML = moreHtml;
  stage.appendChild(moreEl);
  const moreSlices = Array.from(moreEl.querySelectorAll('.wo-slice'));
  const moreLine = document.createElementNS(svgNS, 'line');
  tethers.appendChild(moreLine);

  const chip = document.createElement('div');
  chip.className = 'wo-chip';
  root.appendChild(chip);

  const ticks = PROJECTS.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wo-tick';
    b.setAttribute('aria-label', `Go to ${p.title}`);
    b.style.setProperty('--accent', ACCENT);
    b.addEventListener('click', () => goTo(i));
    ticksEl.appendChild(b);
    return b;
  });

  let target = 0;
  let current = 0;
  let openIndex = -1;
  let shownMeta = -1;
  const mod = (v) => ((v % N) + N) % N;

  function dims() {
    const W = root.clientWidth;
    const H = root.clientHeight;
    const mobile = W < 768;
    const k = mobile ? Math.min(W / 640, H / 900) : Math.min(W / 1280, H / 720);
    const orbitScale = mobile ? 1 : 0.84;
    const ox = mobile ? 0 : 125 * k;
    return { W, H, mobile, k, orbitScale, ox, cw: 716.8 * k, ch: 458.8 * k };
  }

  // Map a card's orbit offset d (0..N) to a slot. Infinite loop, no ends.
  function slotFor(d) {
    const last = N - 1;
    if (d > last) {
      // leaving the front: fly out toward the viewer and fade
      const t = d - last; // 0 -> 1 means from fully gone to front slot
      const s = lerpSlot(EXIT, SLOTS[0], t);
      return { v: s, o: t };
    }
    const lo = Math.floor(d);
    const t = d - lo;
    const A = SLOTS[Math.min(lo, SLOTS.length - 1)];
    const B = SLOTS[Math.min(lo + 1, SLOTS.length - 1)];
    const s = lerpSlot(A, B, t);
    // farthest position fades in so the wrap-around is seamless
    const o = d > last - 1 ? Math.max(0, last - d) : 1;
    return { v: s, o };
  }

  function render() {
    const D = dims();
    root.style.setProperty('--cw', D.cw + 'px');
    root.style.setProperty('--ch', D.ch + 'px');
    const cx = D.W / 2;
    const cy = D.H / 2;
    const hx = cx + D.ox + HUB[0] * D.k * D.orbitScale;
    const hy = cy + HUB[1] * D.k * D.orbitScale;
    hub.style.transform = `translate(${hx}px, ${hy}px)`;
    tethers.setAttribute('viewBox', `0 0 ${D.W} ${D.H}`);

    cards.forEach(({ el, slices, line }, i) => {
      let x, y, ry, rx, rz, s, veil, z, o, flat = false;
      if (openIndex === i) {
        flat = true;
        if (D.mobile) { x = 0; y = -D.H * 0.2; s = 0.92 * (D.W * 0.9) / D.cw; }
        else { x = -240.64 * D.k; y = 18 * D.k; s = 1; }
        ry = rx = rz = 0; veil = 0; z = 140; o = 1;
      } else {
        const d = mod(i - current);
        const r = slotFor(d);
        [x, y, ry, rx, rz, s, veil, z] = r.v;
        x = D.ox + x * D.k * D.orbitScale;
        y = y * D.k * D.orbitScale;
        s = s * D.orbitScale;
        if (D.mobile) s *= 1.15;
        o = r.o;
        if (openIndex >= 0) veil = Math.max(veil, 0.89);
      }
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      el.style.zIndex = Math.round(z);
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      el.style.setProperty('--o', o.toFixed(3));
      el.style.setProperty('--v', veil.toFixed(3));
      el.classList.toggle('is-flat', flat);
      const ks = D.cw / 716.8;
      slices.forEach((sl, k) => {
        const [tx, tz, ang] = SLICES[k];
        sl.style.transform = flat ? 'none' : `translate3d(${(tx * ks).toFixed(2)}px, 0, ${(tz * ks).toFixed(2)}px) rotateY(${ang}deg)`;
      });

      // tether from hub to card's top centre (where a lanyard would clip)
      const topY = cy + y - (D.ch / 2) * s * Math.cos((rx * Math.PI) / 180);
      line.setAttribute('x1', hx.toFixed(1));
      line.setAttribute('y1', hy.toFixed(1));
      line.setAttribute('x2', (cx + x).toFixed(1));
      line.setAttribute('y2', topY.toFixed(1));
      line.style.opacity = openIndex >= 0 ? 0 : (o * (1 - veil) * 0.55).toFixed(3);
    });

    // Render static pinned "MORE" card at upper-right slot (SLOTS[7])
    const [mx, my, mry, mrx, mrz, ms, mveil, mz] = SLOTS[7];
    const mxs = D.ox + mx * D.k * D.orbitScale, mys = my * D.k * D.orbitScale, mss = (D.mobile ? ms * 1.15 : ms) * D.orbitScale;
    moreEl.style.transform = `translate3d(${mxs.toFixed(2)}px, ${mys.toFixed(2)}px, 0) rotateY(${mry}deg) rotateX(${mrx}deg) rotateZ(${mrz}deg) scale(${mss.toFixed(4)})`;
    moreEl.style.zIndex = mz;
    moreEl.style.visibility = 'visible';
    moreEl.style.setProperty('--o', '1');
    moreEl.style.setProperty('--v', openIndex >= 0 ? '0.89' : mveil.toFixed(3));
    const ksM = D.cw / 716.8;
    moreSlices.forEach((sl, k) => {
      const [tx, tz, ang] = SLICES[k];
      sl.style.transform = `translate3d(${(tx * ksM).toFixed(2)}px, 0, ${(tz * ksM).toFixed(2)}px) rotateY(${ang}deg)`;
    });
    const mTopY = cy + mys - (D.ch / 2) * mss * Math.cos((mrx * Math.PI) / 180);
    moreLine.setAttribute('x1', hx.toFixed(1));
    moreLine.setAttribute('y1', hy.toFixed(1));
    moreLine.setAttribute('x2', (cx + mxs).toFixed(1));
    moreLine.setAttribute('y2', mTopY.toFixed(1));
    moreLine.style.opacity = openIndex >= 0 ? 0 : '0.35';

    const active = mod(Math.round(current));
    if (active !== shownMeta) updateMeta(active);
  }

  function updateMeta(i) {
    shownMeta = i;
    const p = PROJECTS[i];
    metaEl.style.setProperty('--accent', ACCENT);
    metaEl.innerHTML = `
      <p class="wo-meta-count">${pad(i + 1)} / ${pad(N)}</p>
      <p class="wo-meta-title"><i></i>${p.title}</p>
      <p class="wo-meta-tag">${p.tag}</p>
      <p class="wo-meta-hint">Hold &amp; drag up/down to orbit · click a card to open</p>`;
    metaEl.classList.remove('swap');
    void metaEl.offsetWidth;
    metaEl.classList.add('swap');
    ticks.forEach((t, k) => t.classList.toggle('active', k === i));
  }

  let raf = null;
  let dragging = false;
  function loop() {
    const diff = target - current;
    current += reduce ? diff : diff * 0.11;
    if (Math.abs(diff) < 0.0008) current = target;
    render();
    raf = Math.abs(target - current) > 0.0005 || dragging ? requestAnimationFrame(loop) : null;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  // Shortest path to an index on the loop
  function goTo(i) {
    const cur = mod(Math.round(target));
    let delta = i - cur;
    if (delta > N / 2) delta -= N;
    if (delta < -N / 2) delta += N;
    target = Math.round(target) + delta;
    kick();
  }

  // Hold-click & drag UP/DOWN (or LEFT/RIGHT) to rotate orbit. Mouse wheel stays free for page scroll!
  let startX = 0, startY = 0, startTarget = 0, moved = false;
  stage.addEventListener('pointerdown', (e) => {
    if (openIndex >= 0) return;
    e.preventDefault();
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    startTarget = target;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
    kick();
  });
  stage.addEventListener('pointermove', (e) => {
    if (dragging) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      const primary = Math.abs(dy) >= Math.abs(dx) ? -dy : -dx;
      target = startTarget + primary / 160;
      return;
    }
    const hit = e.target.closest && e.target.closest('.wo-card');
    if (hit && openIndex < 0 && !hit.classList.contains('is-end')) {
      const p = PROJECTS[+hit.dataset.index];
      const r = root.getBoundingClientRect();
      chip.style.setProperty('--accent', ACCENT);
      chip.innerHTML = `<i></i>${p.title} <b>View</b>`;
      chip.style.left = e.clientX - r.left + 'px';
      chip.style.top = e.clientY - r.top + 'px';
      chip.classList.add('on');
    } else chip.classList.remove('on');
  });
  stage.addEventListener('pointerleave', () => chip.classList.remove('on'));
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('dragging');
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    target = Math.round(target);
    kick();
    if (!moved) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const card = el && el.closest('.wo-card');
      if (card && !card.classList.contains('is-end')) openCase(+card.dataset.index);
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openIndex >= 0) return closeCase();
    if (openIndex >= 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); target = Math.round(target) + 1; kick(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); target = Math.round(target) - 1; kick(); }
    if (e.key === 'Enter') { const i = mod(Math.round(target)); if (!PROJECTS[i].end) openCase(i); }
  });

  function openCase(i) {
    openIndex = i;
    goTo(i);
    chip.classList.remove('on');
    const p = PROJECTS[i];
    detailEl.style.setProperty('--accent', ACCENT);
    const linkHtml = p.link
      ? `<a class="wo-d-link" href="${p.link}" target="_blank" rel="noopener">Visit live site ${arrow}</a>`
      : `<span class="wo-d-link disabled">Private project</span>`;
    detailEl.innerHTML = `
      <p class="wo-d-eyebrow"><i></i>PROJECT ${pad(i + 1)} / ${pad(N)}</p>
      <h3 class="wo-d-title">${p.title}</h3>
      <p class="wo-d-desc">${p.desc}</p>
      <div class="wo-d-rows">
        <div class="wo-d-row"><span>Role</span><span>${p.role}</span></div>
        <div class="wo-d-row"><span>Stack</span><span>${p.stack}</span></div>
      </div>
      <div class="wo-d-actions">
        ${linkHtml}
        <button type="button" class="wo-d-nav" data-dir="-1" aria-label="Previous project"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
        <button type="button" class="wo-d-nav" data-dir="1" aria-label="Next project"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></button>
      </div>`;
    detailEl.querySelectorAll('.wo-d-nav').forEach((b) => {
      b.addEventListener('click', () => openCase(mod(i + Number(b.dataset.dir))));
    });
    root.classList.add('is-open');
    render();
  }
  function closeCase() {
    openIndex = -1;
    root.classList.remove('is-open');
    kick();
    render();
  }
  closeBtn.addEventListener('click', closeCase);

  window.addEventListener('resize', render);
  render();

  // Plain-English hover tooltip for Tech Stack icons
  const stackTip = document.createElement('div');
  stackTip.className = 'wo-stack-tip';
  root.appendChild(stackTip);
  root.querySelectorAll('.wo-stack-icon').forEach((icon) => {
    icon.addEventListener('pointerenter', () => {
      const r = icon.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      stackTip.innerHTML = `<strong>${icon.dataset.name}</strong><span>${icon.dataset.desc}</span>`;
      stackTip.style.left = r.right - rr.left + 12 + 'px';
      stackTip.style.top = r.top - rr.top - 4 + 'px';
      stackTip.classList.add('on');
    });
    icon.addEventListener('pointerleave', () => stackTip.classList.remove('on'));
  });
})();
