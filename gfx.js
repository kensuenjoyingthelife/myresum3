(() => {
  const stage = document.getElementById('cfStage');
  const titleEl = document.getElementById('cfTitle');
  const subEl = document.getElementById('cfSub');
  const counterEl = document.getElementById('cfCounter');
  const dotsEl = document.getElementById('cfDots');
  const prevBtn = document.getElementById('cfPrev');
  const nextBtn = document.getElementById('cfNext');
  const playBtn = document.getElementById('cfPlay');
  if (!stage) return;

  const ITEMS = [
    { img: 'assets/gfx/gfx-01.jpg', title: 'God of Mango', sub: 'Zenin Perfume · Product Launch' },
    { img: 'assets/gfx/gfx-02.jpg', title: 'Shikoku — Side Effect', sub: 'Zenin Perfume · Luxury Promo' },
    { img: 'assets/gfx/gfx-03.jpg', title: 'CRG Esports — Clash Laner', sub: 'Esports Player Spotlight' },
    { img: 'assets/gfx/gfx-04.jpg', title: 'BIRU — Good Coffee', sub: 'Beverage Brand Campaign' },
    { img: 'assets/gfx/gfx-05.jpg', title: 'KFC Treats', sub: 'Food & Lifestyle Promo' },
    { img: 'assets/gfx/gfx-06.jpg', title: 'Savage Saturday', sub: 'Baluarte Bar & Resto · Event Poster' },
    { img: 'assets/gfx/gfx-07.jpg', title: 'Frenzy Friday', sub: 'Baluarte Bar & Resto · DJ Night' },
    { img: 'assets/gfx/gfx-08.jpg', title: 'Meet The King — Electric Aura', sub: 'Scent of Creation · Launch Visual' },
    { img: 'assets/gfx/gfx-09.jpg', title: 'Passionate — 15% Off', sub: 'Omario Perfumes · Social Ad' },
    { img: 'assets/gfx/gfx-10.jpg', title: 'Nightlife Editorial', sub: 'Pioneer DJ · Mood Visual' },
    { img: 'assets/gfx/gfx-11.jpg', title: 'ESGAMING PC Case', sub: 'Hardware Spec Infographic' },
    { img: 'assets/gfx/gfx-12.jpg', title: 'JETE X — TG101 Series', sub: 'Gaming Audio Product Poster' }
  ];

  const N = ITEMS.length;
  const pad = (n) => String(n).padStart(2, '0');
  let active = 0;
  let autoTimer = null;

  // Lightbox for full-HD inspection
  const lb = document.createElement('div');
  lb.className = 'cf-lightbox';
  lb.innerHTML = `<button type="button" class="cf-lb-close" aria-label="Close preview"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button><img alt="" />`;
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img');
  const closeLb = () => lb.classList.remove('open');
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.cf-lb-close')) closeLb(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  const cards = ITEMS.map((item, i) => {
    const el = document.createElement('div');
    el.className = 'cf-card';
    el.innerHTML = `<div class="cf-card-inner"><img src="${item.img}" alt="${item.title}" loading="lazy" draggable="false" /></div>`;
    el.addEventListener('click', () => {
      if (dragMoved) return;
      if (i === active) {
        lbImg.src = item.img;
        lbImg.alt = item.title;
        lb.classList.add('open');
      } else {
        go(i);
      }
    });
    stage.appendChild(el);
    return el;
  });

  const dots = ITEMS.map((item, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cf-dot';
    b.setAttribute('aria-label', `View ${item.title}`);
    b.addEventListener('click', () => go(i));
    dotsEl.appendChild(b);
    return b;
  });

  function render() {
    const mobile = window.innerWidth < 768;
    const stepX = mobile ? 140 : Math.min(285, Math.max(210, window.innerWidth * 0.165));
    cards.forEach((el, i) => {
      let d = i - active;
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;

      const abs = Math.abs(d);
      const visible = abs <= 4;
      const x = d * stepX;
      const z = -abs * 145;
      const ry = d === 0 ? 0 : d > 0 ? -38 : 38;
      const scale = d === 0 ? 1 : Math.max(0.62, 0.88 - (abs - 1) * 0.09);
      const opacity = !visible ? 0 : d === 0 ? 1 : Math.max(0.22, 0.86 - (abs - 1) * 0.2);

      el.classList.toggle('is-active', d === 0);
      el.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${ry}deg) scale(${scale})`;
      el.style.opacity = opacity;
      el.style.zIndex = 20 - abs;
      el.style.pointerEvents = visible ? 'auto' : 'none';
      el.style.filter = d === 0 ? 'none' : `brightness(${Math.max(0.55, 0.85 - abs * 0.1)})`;
    });

    titleEl.textContent = ITEMS[active].title;
    subEl.textContent = ITEMS[active].sub;
    counterEl.textContent = `${pad(active + 1)} / ${pad(N)}`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === active));
  }

  function go(i) {
    active = ((i % N) + N) % N;
    render();
  }

  prevBtn.addEventListener('click', () => go(active - 1));
  nextBtn.addEventListener('click', () => go(active + 1));

  // Autoplay toggle
  const playIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const pauseIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  playBtn.addEventListener('click', () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      playBtn.innerHTML = playIcon;
      playBtn.setAttribute('aria-label', 'Play carousel');
    } else {
      autoTimer = setInterval(() => go(active + 1), 1000);
      playBtn.innerHTML = pauseIcon;
      playBtn.setAttribute('aria-label', 'Pause carousel');
    }
  });

  // Drag / swipe
  let dragging = false, startX = 0, dragMoved = false;
  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragMoved = false;
    startX = e.clientX;
    stage.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (Math.abs(e.clientX - startX) > 10) dragMoved = true;
  });
  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('dragging');
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  });

  window.addEventListener('resize', render);
  render();
})();
