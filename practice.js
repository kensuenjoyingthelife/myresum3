(() => {
  const stage = document.getElementById('prStage');
  const titleEl = document.getElementById('prTitle');
  const counterEl = document.getElementById('prCounter');
  const dotsEl = document.getElementById('prDots');
  const prevBtn = document.getElementById('prPrev');
  const nextBtn = document.getElementById('prNext');
  if (!stage) return;

  const VIDEOS = [
    { src: 'assets/practice/2.mp4#t=0.001', title: 'Cloud Runner · Sneaker Showcase' },
    { src: 'assets/practice/6.mp4#t=0.001', title: 'Wireless Earbuds · Audio Tech UI' },
    { src: 'assets/practice/3.mp4#t=0.001', title: 'Street Skate · Product Showcase' },
    { src: 'assets/practice/1.mp4#t=0.001', title: 'New York Boarding · Travel UI' }
  ];

  const N = VIDEOS.length;
  const pad = (n) => String(n).padStart(2, '0');
  let active = 0;
  let inView = false;

  const cards = VIDEOS.map((item, i) => {
    const el = document.createElement('div');
    el.className = 'pr-card';
    const vid = document.createElement('video');
    vid.src = item.src;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.setAttribute('playsinline','');vid.setAttribute('webkit-playsinline','');vid.setAttribute('muted','');vid.setAttribute('autoplay','');vid.preload = 'auto';
    el.appendChild(vid);
    el.addEventListener('click', () => {
      if (dragMoved) return;
      if (i !== active) go(i);
    });
    stage.appendChild(el);
    return { el, vid };
  });

  const dots = VIDEOS.map((item, i) => {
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
    const stepX = mobile ? window.innerWidth * 0.62 : Math.min(460, window.innerWidth * 0.3);

    cards.forEach(({ el, vid }, i) => {
      let d = i - active;
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;

      const abs = Math.abs(d);
      const visible = abs <= 2;
      const x = d * stepX;
      const z = -abs * 220;
      const ry = d === 0 ? 0 : d > 0 ? -34 : 34;
      const scale = d === 0 ? 1 : Math.max(0.68, 0.84 - (abs - 1) * 0.12);
      const opacity = !visible ? 0 : d === 0 ? 1 : Math.max(0.28, 0.68 - (abs - 1) * 0.28);

      el.classList.toggle('is-active', d === 0);
      el.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${ry}deg) scale(${scale})`;
      el.style.opacity = opacity;
      el.style.zIndex = 20 - abs;
      el.style.pointerEvents = visible ? 'auto' : 'none';
      el.style.filter = d === 0 ? 'none' : `brightness(${Math.max(0.45, 0.72 - abs * 0.12)})`;

      // Autoplay only active center video when section is in view; pause otherwise
      if (d === 0 && inView) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });

    titleEl.textContent = VIDEOS[active].title;
    counterEl.textContent = `${pad(active + 1)} / ${pad(N)}`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === active));
  }

  function go(i) {
    active = ((i % N) + N) % N;
    render();
  }

  prevBtn.addEventListener('click', () => go(active - 1));
  nextBtn.addEventListener('click', () => go(active + 1));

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

  // Autoplay when Practice section scrolls into view; auto-pause when leaving
  const sec = stage.closest('section') || stage;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      inView = entries.some((en) => en.isIntersecting);
      cards.forEach(({ vid }, i) => {
        if (inView && i === active) vid.play().catch(() => {});
        else vid.pause();
      });
    }, { threshold: 0.25 });
    io.observe(sec);
  } else {
    inView = true;
  }

  render();
})();
