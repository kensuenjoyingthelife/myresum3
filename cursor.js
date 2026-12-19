(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'codeCursorCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '9999'
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const TOKENS = [
    '</>', '{ }', '=>', 'const', '01', '[]', 'fn()', 'async',
    '<div>', 'true', 'return', '===', 'await', 'SQL', 'API', '&&', '::', 'npm'
  ];
  const COLORS = [
    '56, 189, 248',   // sky cyan
    '74, 222, 128',   // mint green
    '250, 204, 21',   // bright yellow
    '251, 146, 60',   // warm orange
    '244, 114, 182',  // light pink
    '192, 132, 252',  // soft lavender
    '45, 212, 191'    // bright teal
  ];

  let particles = [];
  let lastX = -999;
  let lastY = -999;
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function spawn(x, y) {
    const count = 1 + (Math.random() > 0.55 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      if (particles.length > 55) particles.shift();
      particles.push({
        text: TOKENS[(Math.random() * TOKENS.length) | 0],
        color: COLORS[(Math.random() * COLORS.length) | 0],
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.4 - Math.random() * 0.9,
        size: 11 + Math.random() * 4,
        life: 0,
        maxLife: 28 + Math.random() * 18
      });
    }
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  window.addEventListener('pointermove', (e) => {
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (dist > 16) {
      lastX = e.clientX;
      lastY = e.clientY;
      spawn(e.clientX, e.clientY);
    }
  }, { passive: true });

  function loop() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      p.x += p.vx;
      p.y += p.vy;
      p.vy *= 0.98;

      const t = p.life / p.maxLife;
      const alpha = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);

      ctx.font = `700 ${p.size.toFixed(1)}px "Courier Prime", monospace`;
      ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.92).toFixed(2)})`;
      ctx.fillText(p.text, p.x, p.y);

      if (p.life >= p.maxLife) particles.splice(i, 1);
    }

    rafId = particles.length > 0 ? requestAnimationFrame(loop) : null;
  }
})();
