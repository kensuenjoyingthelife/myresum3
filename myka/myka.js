(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Cursor-following Crimson Noir ambient glow
  const glow = document.getElementById('bgGlow');
  if (glow && !reduced) {
    let x = innerWidth * 0.7, y = innerHeight * 0.25, tx = x, ty = y, raf = 0;
    function paint() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      glow.style.setProperty('--mx', x.toFixed(1) + 'px');
      glow.style.setProperty('--my', y.toFixed(1) + 'px');
      raf = (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) ? requestAnimationFrame(paint) : 0;
    }
    function move(e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    }
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', move, { passive: true });
  }

  // 2. Elastic ID card physics (drag & bounce)
  const strap = document.getElementById('lanyardStrap');
  const card = document.getElementById('idWrap');
  if (strap && card && !reduced) {
    let x = 0, y = 0, vx = 0, vy = 0, rot = 0, vRot = 0;
    let dragging = false, ox = 0, oy = 0, px = 0, py = 0, raf = 0;

    function render() {
      const base = (strap.offsetHeight || 224) - 24;
      const dy = Math.max(40, base + y);
      const dist = Math.hypot(x, dy);
      const ang = -Math.atan2(x, dy) * (180 / Math.PI);
      const sy = dist / base;
      const sx = Math.max(0.85, Math.min(1.06, 1 / Math.sqrt(sy)));
      strap.style.transform = `rotate(${ang.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    }

    function tick() {
      if (!dragging) {
        vx = (vx - 0.085 * x) * 0.86;
        vy = (vy - 0.085 * y) * 0.86;
        x += vx;
        y += vy;
        vRot = (vRot + (-x * 0.12 - rot) * 0.095) * 0.88;
        rot += vRot;
      }
      render();
      const done = !dragging && Math.abs(x) < 0.1 && Math.abs(y) < 0.1 && Math.abs(vx) < 0.1 && Math.abs(vy) < 0.1 && Math.abs(rot) < 0.1;
      if (done) { x = y = vx = vy = rot = vRot = 0; render(); raf = 0; }
      else raf = requestAnimationFrame(tick);
    }

    card.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      ox = e.clientX - x;
      oy = e.clientY - y;
      px = e.clientX;
      py = e.clientY;
      vx = vy = vRot = 0;
      card.setPointerCapture(e.pointerId);
      if (!raf) raf = requestAnimationFrame(tick);
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      x = Math.max(-180, Math.min(180, e.clientX - ox));
      y = Math.max(-70, Math.min(150, e.clientY - oy));
      vx = dx * 0.6; vy = dy * 0.6;
      rot = Math.max(-28, Math.min(28, -x * 0.12 - dx * 0.35));
    });

    function release(e) {
      if (!dragging) return;
      dragging = false;
      if (card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId);
      if (!raf) raf = requestAnimationFrame(tick);
    }
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
  }

  // 3. Contact form -> FormSubmit with Gmail fallback
  const form = document.getElementById('mykaForm');
  const status = document.getElementById('mStatus');
  const TO = 'cabertomykaangeline@gmail.com';
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const company = (form.company ? form.company.value.trim() : '');
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!company) { status.textContent = 'Please enter your company name.'; form.company.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.textContent = 'Please enter a valid email.'; form.email.focus(); return; }
      if (!message) { status.textContent = 'Please write a message.'; form.message.focus(); return; }

      try {
        const iq = JSON.parse(localStorage.getItem('ojt_inquiries') || '[]');
        iq.unshift({ id: Date.now(), to: 'myka', company, email, message, at: new Date().toISOString(), read: false });
        localStorage.setItem('ojt_inquiries', JSON.stringify(iq));
      } catch {}
      if (window.Notification && Notification.permission === 'granted') {
        new Notification('New Internship Inquiry (Myka)', { body: `${company} (${email})` });
      }

      const btn = form.querySelector('button[type="submit"]');
      const label = btn.querySelector('span');
      const prev = label.textContent;
      btn.disabled = true;
      label.textContent = 'Sending...';
      status.textContent = '';

      const su = `Internship Inquiry from ${company}`;
      const body = `Company: ${company}\nFrom: ${email}\n\n${message}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TO)}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`;

      fetch(`https://formsubmit.co/ajax/${TO}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ company, name: company, email, message, _subject: su, _replyto: email, _captcha: 'false', _template: 'table' })
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.success === 'true' || d.success === true) {
            form.reset();
            status.style.color = '#86EFAC';
            status.textContent = 'I’ve already sent my inquiry to your inbox. Thank you so much for the internship opportunity! I truly appreciate your consideration, and I would be grateful for the chance to learn, gain valuable experience, and contribute to your team.';
          } else {
            throw new Error(d.message || 'Failed');
          }
        })
        .catch(() => {
          status.style.color = '#FDA4AF';
          status.textContent = 'Opening Gmail compose...';
          const w = window.open(gmailUrl, '_blank');
          if (w) { try { w.opener = null; } catch {} }
          else location.href = `mailto:${TO}?subject=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`;
        })
        .finally(() => {
          btn.disabled = false;
          label.textContent = prev;
        });
    });
  }

  // 4. Confirmation & QR Code Dialog Modal for Contact Links
  const back = document.getElementById('cdBack');
  if (back) {
    const $ = (id) => document.getElementById(id);
    const p1 = $('cdP1'), p2 = $('cdP2'), pv = $('cdPrev'), nx = $('cdNext');
    const d1 = $('cdD1'), d2 = $('cdD2'), qr = $('cdQr');
    const yes = $('cdYes'), no = $('cdNo'), xBtn = $('cdX');
    let pending = null, last = null, qrLib = null, currentHref = '';

    const IC = {
      tel: '<svg viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
      mail: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>',
      web: '<svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>'
    };

    function fillTarget(el, icoHtml, name, val) {
      el.innerHTML = '';
      const i = document.createElement('span'); i.className = 'cd-tico'; i.innerHTML = icoHtml;
      const w = document.createElement('span'); w.className = 'cd-ttxt';
      const b = document.createElement('b'); b.textContent = name;
      const s = document.createElement('small'); s.textContent = val;
      w.appendChild(b); w.appendChild(s);
      el.appendChild(i); el.appendChild(w);
    }

    function loadQr() {
      return qrLib || (qrLib = new Promise((ok, fail) => {
        if (window.qrcode) return ok();
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
        s.onload = ok; s.onerror = fail;
        document.head.appendChild(s);
      }));
    }

    function showPage(n) {
      p1.hidden = n !== 1;
      p2.hidden = n !== 2;
      pv.disabled = n === 1;
      nx.disabled = n === 2;
      d1.classList.toggle('on', n === 1);
      d2.classList.toggle('on', n === 2);
      if (n === 2) {
        qr.innerHTML = '<small>Loading...</small>';
        loadQr().then(() => {
          const q = qrcode(0, 'M');
          q.addData(currentHref);
          q.make();
          qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
        }).catch(() => {
          qr.innerHTML = '<small>QR code needs an internet connection.</small>';
        });
      }
    }

    function close() {
      back.classList.remove('show');
      setTimeout(() => { back.hidden = true; }, 200);
      pending = null;
      if (last) last.focus();
    }

    document.querySelectorAll('.contact-list a[href]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        pending = a; last = a; currentHref = a.href;
        const h = a.getAttribute('href');
        const icoHtml = a.querySelector('.ico').innerHTML;
        const name = a.querySelector('small').textContent.trim();
        const val = a.querySelector('strong').textContent.trim();

        if (h.startsWith('tel:')) {
          $('cdIco').innerHTML = IC.tel;
          $('cdEyebrow').textContent = 'Phone';
          $('cdTitle').textContent = 'Place a call?';
          $('cdText').textContent = 'You are about to place a phone call to the number below. Would you like to proceed?';
        } else if (h.startsWith('mailto:')) {
          $('cdIco').innerHTML = IC.mail;
          $('cdEyebrow').textContent = 'Email';
          $('cdTitle').textContent = 'Compose an email?';
          $('cdText').textContent = 'You are about to open your email application to write to the address below. Would you like to proceed?';
        } else {
          $('cdIco').innerHTML = IC.web;
          $('cdEyebrow').textContent = 'External link';
          $('cdTitle').textContent = `Visit ${name}?`;
          $('cdText').textContent = 'You are about to leave this page and open the profile below in a new tab. Would you like to proceed?';
        }

        fillTarget($('cdTarget'), icoHtml, name, val);
        fillTarget($('cdTarget2'), icoHtml, name, val);
        showPage(1);
        back.hidden = false;
        requestAnimationFrame(() => { back.classList.add('show'); yes.focus(); });
      });
    });

    yes.addEventListener('click', () => {
      const a = pending; close();
      if (!a) return;
      if (a.target === '_blank') window.open(a.href, '_blank', 'noopener');
      else location.href = a.href;
    });
    no.addEventListener('click', close);
    xBtn.addEventListener('click', close);
    nx.addEventListener('click', () => showPage(2));
    pv.addEventListener('click', () => showPage(1));
    back.addEventListener('click', (e) => { if (e.target === back) close(); });
    addEventListener('keydown', (e) => {
      if (back.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') showPage(2);
      if (e.key === 'ArrowLeft') showPage(1);
    });
  }
})();

// 5. Skeleton loading overlay + Scroll-reveal observer
(function () {
  const sk = document.createElement('div');
  sk.className = 'sk-wrap';
  sk.setAttribute('aria-hidden', 'true');
  sk.innerHTML = '<div class="sk-top"><div class="sk-bar"></div><div class="sk-bar"></div></div><div class="sk-hero"><div class="sk-col"><div class="sk-line w40"></div><div class="sk-line w60"></div><div class="sk-line w80"></div><div class="sk-line"></div></div><div class="sk-box"></div></div><div class="sk-grid"><div class="sk-box"></div><div class="sk-box"></div><div class="sk-box"></div></div>';
  document.body.appendChild(sk);
  const hide = () => { sk.classList.add('done'); setTimeout(() => sk.remove(), 260); };
  if (document.readyState === 'complete') setTimeout(hide, 320);
  else { addEventListener('load', () => setTimeout(hide, 280), { once: true }); setTimeout(hide, 900); }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('.sec-head, .skill-card, .exp-card, .c-item, .c-form');
  els.forEach((el, i) => { el.classList.add('sr'); el.style.transitionDelay = ((i % 4) * 45) + 'ms'; });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
})();

// 6. Floating right menu when scrolled past 1st page
(function () {
  const wrap = document.getElementById('mMenu');
  const btn = document.getElementById('mMenuBtn');
  const panel = document.getElementById('mMenuPanel');
  if (!wrap || !btn || !panel) return;
  function sync() { wrap.hidden = scrollY < innerHeight * 0.5; if (wrap.hidden) open(false); }
  function open(o) {
    btn.setAttribute('aria-expanded', o);
    if (o) { panel.hidden = false; requestAnimationFrame(() => panel.classList.add('show')); }
    else { panel.classList.remove('show'); setTimeout(() => { if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true; }, 180); }
  }
  btn.addEventListener('click', (e) => { e.stopPropagation(); open(btn.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target)) open(false); });
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => open(false)));
  sync();
  addEventListener('scroll', sync, { passive: true });
})();

// 7. Myka Compact Sweeping Progress Skills (6/page on mobile, all 12 in 2x6 on desktop)
(function () {
  const g = document.getElementById('mykaSkillsGrid');
  if (!g) return;
  const items = [
    ['Communication Skills', 96], ['Problem-Solving', 86],
    ['Adaptability and Flexibility', 96], ['Microsoft Office Proficiency', 92],
    ['Critical Thinking', 84], ['Willingness to Learn', 96],
    ['Time Management', 90], ['Basic Computer Literacy', 90],
    ['Teamwork and Collaboration', 96], ['Initiative and Self-Motivation', 96],
    ['Attention to Detail', 90], ['Fast Learning Ability', 94]
  ];
  const per = 6, pages = [];
  for (let i = 0; i < items.length; i += per) pages.push(items.slice(i, i + per));
  g.innerHTML = pages.map((pg) =>
    '<div class="msk-page">' + pg.map((s) =>
      `<article class="mtx-card" style="--tw:${s[1]}%"><div class="mtx-top"><h3>${s[0]}</h3><span>${s[1]}%</span></div><div class="mtx-track"><div class="mtx-fill" data-w="${s[1]}"></div></div></article>`
    ).join('') + '</div>'
  ).join('');
  const pgEls = Array.from(g.querySelectorAll('.msk-page'));
  let cur = 0;
  const nav = document.createElement('div');
  nav.className = 'mtx-nav';
  nav.innerHTML = '<button type="button" id="mskPrev">&lt; Prev</button><span class="mtx-info" id="mskInfo"></span><button type="button" id="mskNext">Next &gt;</button>';
  g.parentNode.appendChild(nav);
  const info = nav.querySelector('#mskInfo');
  function show(n) {
    cur = (n + pgEls.length) % pgEls.length;
    pgEls.forEach((el, idx) => {
      const on = idx === cur;
      el.classList.toggle('active', on);
      el.querySelectorAll('.mtx-fill').forEach((f) => { f.style.width = on ? f.dataset.w + '%' : '0%'; });
    });
    info.textContent = `${cur + 1} / ${pgEls.length}`;
  }
  nav.querySelector('#mskPrev').addEventListener('click', () => show(cur - 1));
  nav.querySelector('#mskNext').addEventListener('click', () => show(cur + 1));
  show(0);
})();