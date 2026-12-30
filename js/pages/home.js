/* Home page. "Pingo" is a drop of water: on the first screen one drop falls in the middle
   now and then and its ripple spreads out. Everything else stays quiet. */
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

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

  /* ── The floating waves (the site's original five, plus their echoes) ── */
  const WAVES = [
    // colour, colour at the right, strength, phase, speed, height of swing, waves across, base line, width
    [[5, 206, 240], [94, 160, 255], 0.50, 0.0, 0.55, 0.13, 1.2, 0.35, 1.5],
    [[124, 77, 204], [176, 120, 255], 0.55, 1.5, 0.38, 0.10, 0.9, 0.52, 1.2],
    [[5, 206, 240], [5, 206, 240], 0.30, 3.0, 0.65, 0.08, 1.5, 0.68, 1.0],
    [[129, 140, 248], [150, 120, 255], 0.42, 0.8, 0.46, 0.12, 0.7, 0.44, 1.2],
    [[5, 206, 240], [120, 220, 250], 0.22, 2.2, 0.72, 0.06, 2.0, 0.25, 0.8],
  ];
  const swell = (i, px, W, H, t, k, lift, squash) => { const [, , , phase, speed, amp, freq, base] = WAVES[i]; return H * ((base - 0.25) * squash + 0.25 + lift + k * 0.012) + H * amp * squash * (1 - k * 0.1) * Math.sin(Math.PI * 2 * freq * px / W + (4 + t * 0.6) * speed + phase + k * 0.17); };
  const sky = (x, W, H, t, lift = 0.04, squash = 1) => {
    const T = 4 + t * 0.6, small = W < 700, dim = small ? 0.5 : 1;
    WAVES.forEach(([from, to, strength, , , , , , width], i) => {
      const a = strength * dim;
      const wave = (px, k) => swell(i, px, W, H, t, k, lift, squash);
      const fade = (s0, s1, s2, s3) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, rgba(from, s0)); g.addColorStop(0.42, rgba(from, s1)); g.addColorStop(0.78, rgba(to, s2)); g.addColorStop(1, rgba(to, s3)); return g; };
      // Echoes: four fainter copies trailing each wave, on the open side of the screen only
      for (let k = 2; k > 0; k--) line(x, px => wave(px, k), W * 0.3, W, fade(0, 0, a * 0.62 * Math.pow(0.7, k - 1), a * 0.4 * Math.pow(0.7, k - 1)), 0.9, 0, 14);
      const y = px => wave(px, 0);
      line(x, y, 0, W, fade(a * 0.32, a * 0.5, a, a * 0.7), width, 0.06, 12);
      if (!still && i % 3 === 0) { const s = ((T * 0.045 * (1 + i * 0.13) + i * 0.37) % 1.25) - 0.1; if (s > 0) ping(x, y, s * W, W * 0.09, to, 0.55 * dim * clamp((s - 0.34) * 4) * clamp((1.1 - s) * 6)); }
    });
  };
  /* ── The drop: it falls from the lowest wave, in the middle of the screen, and ripples ── */
  function water(home) {
    const sea = home.querySelector('.wv-sea'), words = home.querySelector('.wv-in');
    const SPEED = 0.62, LOOP = 8.5, FALL = 0.9, DEPTH = 1.9, REACH = 2.9, RINGS = 4, drops = [];
    let next = 0.4, view = null;

    // Where the water lies, and the part it leaves clear for the words
    const look = () => {
      const W = home.offsetWidth, H = home.offsetHeight; if (view && view.W === W && view.H === H) return view;
      const o = home.getBoundingClientRect(), of = s => words.querySelector(s).getBoundingClientRect(), wide = W >= 1000, foot = of('.wv-act').bottom - o.top, right = of('.wv-lede').right - o.left;
      const yh = wide ? H * 0.42 : foot + (H - foot) * 0.04, K = H - yh + (wide ? 40 : -20), cx = W / 2, F = wide ? Math.min(W * 0.34, K * 1.4) : Math.max(W * 0.8, 340);
      const soft = (X, from) => { const a = clamp((X - from) / (W * 0.14)); return a * a * (3 - 2 * a); };
      return view = { dx: wide ? Math.max(0, right + 28 - cx) * DEPTH / F : 0, W, H, wide, foot, yh, K, cx, F, top: H - sea.offsetHeight, waves: wide ? [H, -0.12, 0.62] : [yh, -0.05, 1.15],
        // The rings fade out before they reach the words, and around the scroll cue at the bottom
        clear: (X, Y) => clamp((Math.hypot((X - cx) / 64, (Y - H + 50) / 40) - 1) * 1.6) * (wide ? Math.max(soft(X, right + 10), clamp((Y - foot - 14) / 44)) : clamp((Y - foot - 10) / 40)) };
    };
    let skyTime = () => 0;
    // The falling drop and the soft light where it lands. Drawn on both layers, as it passes from one to the other.
    const falling = (x, v, t) => {
      for (const d of drops) {
        const a = t - d.t; if (a < -FALL || a > 1.4) continue;
        const sx = v.cx + v.F * d.x / d.z, sy = v.yh + v.K / d.z, [h, up, squash] = v.waves;
        if (a < 0) {
          const u = 1 + a / FALL, y0 = v.wide ? swell(2, sx, v.W, h, skyTime(), 0, up, squash) : v.foot + 14, y = y0 + (sy - y0) * u * u, r = 5, s = 1 + u * 1.3;
          x.globalAlpha = clamp(u * 5); x.beginPath(); x.moveTo(sx, y - r * s); x.bezierCurveTo(sx + r * 0.45, y - r * 0.8, sx + r, y - r * 0.3, sx + r, y + r * 0.35); x.arc(sx, y + r * 0.35, r, 0, Math.PI); x.bezierCurveTo(sx - r, y - r * 0.3, sx - r * 0.45, y - r * 0.8, sx, y - r * s);
          x.fillStyle = '#BDEFFA'; x.shadowColor = '#05CEF0'; x.shadowBlur = 10; x.fill(); x.shadowBlur = 0; x.globalAlpha = 1;
        } else {
          const g = x.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, `rgba(130,220,245,${0.2 * (1 - a / 1.4)})`); g.addColorStop(1, 'rgba(5,206,240,0)');
          x.save(); x.translate(sx, sy); x.scale(1, 0.36); x.fillStyle = g; x.fillRect(-90, -90, 180, 180); x.restore();
        }
      }
    };
    const above = stage(home.querySelector('.wv-sky'), (x, W, H, t) => { const v = look(), [h, lift, squash] = v.waves; sky(x, W, h, t, lift, squash); if (v.wide) { x.save(); x.beginPath(); x.rect(0, 0, W, v.top); x.clip(); falling(x, v, once.now()); x.restore(); } }, () => drops.some(d => d.t > once.now() - 0.1) ? 1 : 2);
    skyTime = above.now;

    const once = stage(sea, (x, w0, h0, t) => {
      const v = look(), { W, cx, yh, F, K } = v;
      if (still && !drops.length) drops.push({ x: v.dx, z: DEPTH, t: -2 });
      if (!still && t > next) { drops.push({ x: v.dx, z: DEPTH, t: t + FALL }); next = t + LOOP; }
      while (drops.length && t - drops[0].t > LOOP) drops.shift();
      x.save(); x.translate(0, -v.top);

      // The ripple: thin rings that widen slowly and fade
      const ink = x.createLinearGradient(0, 0, W, 0); ink.addColorStop(0.1, rgba([150, 140, 250], 1)); ink.addColorStop(0.9, rgba([90, 215, 245], 1));
      x.strokeStyle = ink;
      for (const d of drops) for (let n = 0; n < RINGS; n++) {
        const R = (t - d.t) * SPEED - n * 0.23; if (R <= 0.02 || R > REACH) continue;
        const a = Math.pow(1 - R / REACH, 1.8) * (0.62 - n * 0.13); let was = -1, on = false, lx = 0, ly = 0;
        const flush = () => { if (on && was > 0) { x.globalAlpha = a * was; x.stroke(); } };
        x.lineWidth = 1.4 - n * 0.2;
        for (let k = 0; k <= 96; k++) {
          const th = k / 96 * Math.PI * 2, Z = d.z + R * Math.sin(th), X = d.x + R * Math.cos(th); if (Z < 0.5) { flush(); on = false; was = -1; continue; }
          const sx = cx + F * X / Z, sy = yh + K / Z, q = Math.round(v.clear(sx, sy) * 8) / 8;
          if (q !== was || !on) { flush(); x.beginPath(); on ? x.moveTo(lx, ly) : x.moveTo(sx, sy); was = q; on = true; }
          x.lineTo(lx = sx, ly = sy);
        }
        flush();
      }

      x.globalAlpha = 1; falling(x, v, t); x.restore();
    });
  }
  water(document.querySelector('.wv-hero'));
})();
