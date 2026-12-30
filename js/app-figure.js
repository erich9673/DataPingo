/* The before-and-after diagram on each product page: names on the left, names on the
   right, and lines drawn between them. It plays once, when it is scrolled into view.
   Markup: .wv-fig[data-fig]. data-to on a left-hand name = where it lands on the right. */
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = u => u * u * u * (u * (u * 6 - 15) + 10);
  const out = u => 1 - Math.pow(1 - u, 3);
  const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const along = (stops, p) => { const q = clamp(p) * (stops.length - 1), i = Math.min(stops.length - 2, q | 0); return mix(stops[i], stops[i + 1], q - i); };

  // Sizes the canvas, paints it, and runs the clock only while it is on screen.
  function stage(c, paint, every = () => 1) {
    const x = c.getContext('2d');
    let W = 0, H = 0, raf = 0, last = 0, t = 0, n = 0, sharp = 2, late = 0;
    const once = () => { x.clearRect(0, 0, W, H); paint(x, W, H, t); };
    once.now = () => t;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, sharp);
      W = c.offsetWidth; H = c.offsetHeight;
      c.width = Math.round(W * d); c.height = Math.round(H * d);
      x.setTransform(d, 0, 0, d, 0, 0); once();
    };
    const tick = now => {
      const gap = now - last; last = now;
      // On a slow computer, draw with fewer pixels instead of stuttering
      late = Math.max(0, late + (gap > 24 ? 1 : -0.5));
      if (late > 30 && sharp > 1) { sharp -= 0.5; late = 0; size(); }
      t += Math.min(0.05, gap / 1000);
      if (++n % every() === 0) once();
      raf = requestAnimationFrame(tick);
    };
    new ResizeObserver(size).observe(c);
    if (!still) new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }).observe(c);
    return once;
  }

  // One line along a function y(px), with a soft glow under it.
  function line(x, y, a, b, stroke, width, glow, step = 6) {
    if (b - a < 1) return;
    x.beginPath();
    for (let px = a; px < b; px += step) px === a ? x.moveTo(px, y(px)) : x.lineTo(px, y(px));
    x.lineTo(b, y(b));
    x.strokeStyle = stroke;
    if (glow) { const was = x.globalAlpha; x.globalAlpha = was * glow; for (const w of [6]) { x.lineWidth = width * w; x.stroke(); } x.globalAlpha = was; }
    x.lineWidth = width; x.stroke();
  }
  // A ping: a short bright stretch of a line with a point of light at its head.
  function ping(x, y, at, len, color, a) {
    const g = x.createLinearGradient(at - len, 0, at, 0);
    g.addColorStop(0, rgba(color, 0)); g.addColorStop(1, rgba(color, a));
    line(x, y, at - len, at, g, 1.5, 0.09);
    x.beginPath(); x.arc(at, y(at), 1.9, 0, 7); x.fillStyle = rgba(mix(color, [255, 255, 255], 0.6), a); x.fill();
  }

  /* ── Icons for the names, in the products' own shapes ── */
  const P = 'fill="none" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const ICON = {
    page: `<path ${P} stroke="#7F94AE" d="M9.2 1.8H4.4a1 1 0 0 0-1 1v10.4a1 1 0 0 0 1 1h7.2a1 1 0 0 0 1-1V5.2zM9.2 1.8v3.4h3.4"/>`,
    story: `<path ${P} stroke="#63BA3C" d="M4.5 2.5h7v11L8 10.6l-3.5 2.9z"/>`,
    bug: `<circle cx="8" cy="8" r="5.2" fill="#E5493A"/><circle cx="8" cy="8" r="1.8" fill="#fff"/>`,
    task: `<rect x="2.8" y="2.8" width="10.4" height="10.4" rx="2" fill="#4BADE8"/><path d="M5.4 8.2l1.9 1.8 3.4-3.8" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    service: `<rect x="2.8" y="2.8" width="10.4" height="10.4" rx="2" fill="#5BA545"/><circle cx="8" cy="8" r="1.9" fill="#fff"/>`,
    highest: `<path ${P} stroke="#FF7452" d="M4 8.6 8 5l4 3.6M4 12 8 8.4l4 3.6"/>`,
    high: `<path ${P} stroke="#FF7452" d="M4 10 8 6l4 4"/>`,
    medium: `<path ${P} stroke="#FFAB00" d="M4 6.5h8M4 9.5h8"/>`,
    low: `<path ${P} stroke="#579DFF" d="M4 6l4 4 4-4"/>`,
  };
  document.querySelectorAll('.wv-cols li[data-i]').forEach(li => li.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 16 16" aria-hidden="true">${ICON[li.dataset.i]}</svg>`));

  /* ── The figures ── */
  const BLUE = [[125, 240, 255], [5, 206, 240], [64, 140, 255], [116, 110, 255]];
  const PURPLE = [[129, 170, 255], [120, 110, 250], [156, 92, 246], [214, 130, 255]];
  const GREY = [120, 142, 172];
  document.querySelectorAll('.wv-fig').forEach(fig => {
    const kind = fig.dataset.fig, c = fig.querySelector('canvas'), btn = fig.querySelector('.wv-mid span');
    const from = [...fig.querySelectorAll('.wv-from li')], to = [...fig.querySelectorAll('.wv-to li')];
    const cross = kind === 'sort' || kind === 'order'; // these lines cross behind the button; the others meet at it
    const ramp = kind === 'pinch' || kind === 'order' ? PURPLE : BLUE;
    const CLICK = 1.2, LATE = 3.4; // seconds: the button is pressed, then a new page arrives
    fig.style.setProperty('--rows', Math.max(from.length, to.length));
    // Which name goes to which
    const links = kind === 'fan' ? to.map((_, j) => [0, j]) : from.map((li, i) => [i, li.dataset.to === undefined ? i : +li.dataset.to]);
    const lines = links.map(([i, j], n) => ({ i, j, n, color: along(ramp, to.length > 1 ? j / (to.length - 1) : 0), late: from[i].classList.contains('wv-late'), lit: 1 }));
    let start = still ? -99 : null, hot = null, pressed = still;
    lines.forEach(k => [from[k.i], to[k.j]].forEach(el => {
      el.addEventListener('pointerenter', () => { hot = el; once(); });
      el.addEventListener('pointerleave', () => { hot = null; once(); });
    }));

    const box = (el, o) => { const r = el.getBoundingClientRect(); return { l: r.left - o.left - 12, r: r.right - o.left + 12, y: r.top - o.top + r.height / 2 }; };
    const paint = (x, W, H, t) => {
      const o = c.getBoundingClientRect(), L = from.map(e => box(e, o)), R = to.map(e => box(e, o)), M = box(btn, o), cx = (M.l + M.r) / 2;
      if (start === 'go') start = t;
      const age = start === null ? 0 : t - start, T = t * 0.6;
      if (!pressed && age >= CLICK) { pressed = true; btn.animate && btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); }

      // One soft ripple when the button is pressed
      const room = Math.min(cx - Math.max(...L.map(l => l.r)), R[0].l - cx), tint = along(ramp, 0.35);
      if (!still) for (let k = 0; k < 2; k++) { const a = age - CLICK - k * 0.3; if (a > 0 && a < 2.4) { const r = (M.r - M.l) * 0.4 + a * room * 0.3; x.beginPath(); x.ellipse(cx, M.y, r, r * 0.4, 0, 0, 7); x.strokeStyle = rgba(tint, 0.38 * (1 - k * 0.4) * Math.pow(1 - a / 2.4, 1.6)); x.lineWidth = 1.2; x.stroke(); } }

      lines.forEach(k => {
        const a = L[k.i], b = R[k.j], n = k.n, col = k.color;
        // How far the line has travelled: to the button, a short wait for the press, then on to the right edge
        const go = clamp((age - CLICK - 0.12 - n * 0.05) / 1.5);
        const reach = k.late ? out(clamp((age - LATE) / 1.9)) * W : go > 0 ? cx + out(go) * (W - cx) : out(clamp((age - n * 0.05) / 0.95)) * cx;
        const swing = (px, l, r, size) => size * Math.sin(Math.PI * clamp((px - l) / (r - l))) * Math.sin((px - l) / 105 + T * 0.9 + n * 0.8);
        const edge = (px, at, far, size) => { const u = clamp(Math.abs(px - at) / Math.max(1, Math.abs(far - at))); return size * u * Math.sin((px - at) / 58 + T * 1.1 + n * 0.7); };
        k.lit += ((!hot || hot === from[k.i] || hot === to[k.j] ? 1 : 0.22) - k.lit) * (still ? 1 : 0.16);
        x.globalAlpha = k.lit;
        // Before the name on the left
        if (kind !== 'fan' || n === 0) {
          const g = x.createLinearGradient(0, 0, Math.max(1, a.l), 0); g.addColorStop(0, rgba(GREY, 0)); g.addColorStop(1, rgba(GREY, 0.55));
          if (reach > 0) line(x, px => a.y + edge(px, a.l, 0, 9), 0, a.l, g, 1.2, 0);
        }
        // From the name to the button, and on to the name on the right
        const seg = (x0, y0, x1, y1, c0, c1, size) => {
          const y = px => { const u = clamp((px - x0) / (x1 - x0)); return y0 + (y1 - y0) * ease(u) + swing(px, x0, x1, size); };
          const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, c0); g.addColorStop(1, c1);
          const end = Math.min(x1, reach);
          line(x, y, x0, end, g, 1.35, 0.06, W < 700 ? 2 : 6);
          if (end > x0 && end < x1) ping(x, y, end, Math.min(60, end - x0), col, 0.9);
        };
        if (cross) seg(a.r, a.y, b.l, b.y, rgba(GREY, 0.5), rgba(col, 0.95), 9);
        else {
          const s = (n - (lines.length - 1) / 2) * 3;
          if (kind === 'fan') { if (n === 0) { x.globalAlpha = 1; seg(a.r, a.y, M.l + 14, M.y, rgba(GREY, 0.6), rgba(along(ramp, 0.4), 0.95), 7); x.globalAlpha = k.lit; } }
          else seg(a.r, a.y, M.l + 14, M.y + s, rgba(GREY, 0.6), rgba(col, 0.95), 7);
          seg(M.r - 14, M.y + s, b.l, b.y, rgba(col, 0.95), rgba(col, 0.95), 7);
        }
        // After the name on the right
        const g2 = x.createLinearGradient(b.r, 0, W, 0); g2.addColorStop(0, rgba(col, 0.8)); g2.addColorStop(1, rgba(col, 0));
        line(x, px => b.y + edge(px, b.r, W, 9), b.r, Math.min(W, reach), g2, 1.2, 0);
        x.globalAlpha = 1;
        // Names appear as their line arrives
        if (k.late) { if (age > LATE) from[k.i].classList.add('on'); if (age > LATE + 0.35) to[k.j].classList.add('on'); }
        else if (reach > b.l) to[k.j].classList.add('on');
      });
    };
    if (!still) {
      fig.classList.add('is-set');
      new IntersectionObserver(([e], me) => { if (e.isIntersecting) { start = 'go'; me.disconnect(); } }, { threshold: 0.35 }).observe(fig);
    }
    const once = stage(c, paint);
    document.fonts && document.fonts.ready.then(once);
  });
})();
