(() => {
  const greetingText = document.getElementById('greetingText');
  const greetingSlot = document.getElementById('greetingSlot');
  const headerRule = document.getElementById('headerRule');
  const hero = document.querySelector('.galaxy-hero');
  const portraitStage = document.getElementById('portraitStage');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  // 1. Intro Typing & Docking Sequence
  const fullGreeting = "Hi, I'm Khent.";
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealHero() {
    headerRule.classList.add('drawn');
    hero.classList.add('hero-ready');
  }

  if (!greetingText || !greetingSlot || prefersReduced) {
    if (greetingText) greetingText.textContent = fullGreeting;
    if (greetingSlot) greetingSlot.dataset.docked = 'true';
    revealHero();
  } else {
    let idx = 0;
    const typeInterval = setInterval(() => {
      idx += 1;
      greetingText.textContent = fullGreeting.slice(0, idx);
      if (idx >= fullGreeting.length) {
        clearInterval(typeInterval);
        setTimeout(() => {
          greetingSlot.dataset.docked = 'true';
          revealHero();
        }, 220);
      }
    }, 52);
  }

  // 2. Keyboard Navigation Shortcuts (M, W, A)
  function setActiveNav(key) {
    navLinks.forEach((link) => {
      if (link.dataset.key === key) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setActiveNav(link.dataset.key);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    const key = e.key.toLowerCase();
    const match = navLinks.find((l) => l.dataset.key === key);
    if (match) {
      match.click();
    }
  });

  // 3. Interactive Inline Badge Popovers
  const anchors = Array.from(document.querySelectorAll('.badge-anchor'));
  anchors.forEach((anchor) => {
    const btn = anchor.querySelector('.inline-badge');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = anchor.classList.contains('open');
      anchors.forEach((a) => {
        a.classList.remove('open');
        a.querySelector('.inline-badge')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        anchor.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', () => {
    anchors.forEach((a) => {
      a.classList.remove('open');
      a.querySelector('.inline-badge')?.setAttribute('aria-expanded', 'false');
    });
  });

  // 4. Elastic Rubber-Band CDM Lanyard & Movable ID Card Physics
  // Top of lanyard stays permanently glued to top edge & stretches like rubber!
  const strapWrap = document.getElementById('lanyardStrapWrap');
  const cardWrap = document.getElementById('idCardWrap');
  if (!prefersReduced && strapWrap && cardWrap) {
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let cardRot = 0;
    let vRot = 0;

    let isDragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let movedDuringDrag = false;
    let rafId = null;

    function renderElasticLanyard() {
      const baseLen = strapWrap.offsetHeight || 310;
      const dx = x;
      const dy = Math.max(48, baseLen + y);
      const dist = Math.hypot(dx, dy);
      const strapAngleDeg = -Math.atan2(dx, dy) * (180 / Math.PI);
      const stretchY = dist / baseLen;
      const stretchX = Math.max(0.84, Math.min(1.08, 1 / Math.sqrt(stretchY)));

      strapWrap.style.transform =
        `rotate(${strapAngleDeg.toFixed(2)}deg) scale(${stretchX.toFixed(4)}, ${stretchY.toFixed(4)})`;

      const tiltY = Math.max(-26, Math.min(26, cardRot * 0.85)).toFixed(2);
      cardWrap.style.transform =
        `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${cardRot.toFixed(2)}deg) perspective(900px) rotateY(${tiltY}deg)`;
    }

    let pvx = 0, pvy = 0, lastBounce = 0;
    function tickPhysics() {
      if (!isDragging) {
        const kPos = 0.085;
        const dampPos = 0.86;
        vx = (vx - kPos * x) * dampPos;
        vy = (vy - kPos * y) * dampPos;
        x += vx;
        y += vy;

        const targetRot = -x * 0.14;
        vRot = (vRot + (targetRot - cardRot) * 0.095) * 0.89;
        cardRot += vRot;
        const nowT = performance.now();
        if (nowT - lastBounce > 140 && ((pvx * vx < 0 && Math.abs(pvx) > 0.8) || (pvy * vy < 0 && Math.abs(pvy) > 0.8))) {
          lastBounce = nowT;
          if (window.sfxBounce) window.sfxBounce(Math.max(Math.abs(pvx), Math.abs(pvy)));
        }
        pvx = vx;
        pvy = vy;
      }

      renderElasticLanyard();

      const settled =
        !isDragging &&
        Math.abs(x) < 0.12 &&
        Math.abs(y) < 0.12 &&
        Math.abs(vx) < 0.12 &&
        Math.abs(vy) < 0.12 &&
        Math.abs(cardRot) < 0.08 &&
        Math.abs(vRot) < 0.08;

      if (settled) {
        x = y = vx = vy = cardRot = vRot = 0;
        renderElasticLanyard();
        rafId = null;
      } else {
        rafId = requestAnimationFrame(tickPhysics);
      }
    }

    function ensureLoop() {
      if (!rafId) rafId = requestAnimationFrame(tickPhysics);
    }

    cardWrap.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      isDragging = true;
      movedDuringDrag = false;
      dragOffsetX = e.clientX - x;
      dragOffsetY = e.clientY - y;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      vx = 0;
      vy = 0;
      vRot = 0;
      cardWrap.setPointerCapture(e.pointerId);
      ensureLoop();
    });

    cardWrap.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      if (Math.hypot(dx, dy) > 2) movedDuringDrag = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      const nextX = e.clientX - dragOffsetX;
      const nextY = e.clientY - dragOffsetY;
      x = Math.max(-280, Math.min(200, nextX));
      y = Math.max(-110, Math.min(180, nextY));

      if (window.sfxStretch) window.sfxStretch(Math.min(1, Math.hypot(x, y) / 260), Math.hypot(dx, dy));
      vx = dx * 0.65;
      vy = dy * 0.65;
      cardRot = Math.max(-36, Math.min(36, -x * 0.12 - dx * 0.45));
      vRot = -dx * 0.25;
    });

    function releaseDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      if (window.sfxStretchEnd) window.sfxStretchEnd(Math.min(1, Math.hypot(x, y) / 260));
      if (cardWrap.hasPointerCapture(e.pointerId)) {
        cardWrap.releasePointerCapture(e.pointerId);
      }
      if (!movedDuringDrag) {
        vx = (Math.random() > 0.5 ? 1 : -1) * 14;
        vy = 12;
        vRot = (Math.random() > 0.5 ? 1 : -1) * 9;
      }
      ensureLoop();
    }

    cardWrap.addEventListener('pointerup', releaseDrag);
    cardWrap.addEventListener('pointercancel', releaseDrag);
  }

  // 5. Ensure Continuous Edge-to-Edge Tech Marquee (Zero Empty Space)
  const marqueeTrack = document.querySelector('.marquee-track');
  if (marqueeTrack) {
    const initialTiles = marqueeTrack.innerHTML;
    marqueeTrack.innerHTML =
      `<div class="marquee-group">${initialTiles}</div>` +
      `<div class="marquee-group" aria-hidden="true">${initialTiles}</div>`;
  }
})();

