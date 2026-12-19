  // Hero demo — the app's Step 2, looped. Opens on the ready-to-post frame,
  // then replays: write SUP-241's reply and note and move it; hover the
  // navigator (it peeks open); write PAY-418; open PAY-412's Details (the panel
  // pushes in and stays beside it) while writing and moving it; post; Send screen.
  (function() {
    const cd = document.getElementById('cd');
    if (!cd) return;
    const steps = Array.from(cd.querySelectorAll('.cd-step'));
    const cards = Array.from(cd.querySelectorAll('#cdList .cd-card'));
    const fields = cards.map(c => Array.from(c.querySelectorAll('.cd-f')));
    const lzs = cards.map(c => c.querySelector('.cd-lz'));
    const dets = cards.map(c => c.querySelector('.cd-det'));
    const dots = Array.from(cd.querySelectorAll('#cdStrip i'));
    const navRows = Array.from(cd.querySelectorAll('#cdNav li'));
    const navDots = navRows.map(r => r.querySelector('i'));
    const strip = cd.querySelector('#cdStrip');
    const panelLz = cd.querySelector('#cdPanelLz'), panelX = cd.querySelector('.cd-ph .x');
    const stat = cd.querySelector('#cdStat'), post = cd.querySelector('#cdPost'), postLabel = cd.querySelector('#cdPostLabel');
    const rows = Array.from(cd.querySelectorAll('#cdRows li'));
    const cursor = cd.querySelector('#cdCursor');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TOTAL = 6, SHOWN = cards.length;

    let timers = [];
    const clr = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    function rail(cur) { steps.forEach((s, i) => { s.classList.toggle('done', i < cur); s.classList.toggle('on', i === cur); }); }
    function lz(el, pair, pop) { const [cls, label] = pair.split('|'); el.className = 'cd-lz ' + cls + (pop ? ' pop' : ''); el.textContent = label; }
    function cursorTo(el, dx, dy) {
      const a = cd.getBoundingClientRect(), b = el.getBoundingClientRect();
      cursor.classList.add('on');
      cursor.style.transform = 'translate(' + (b.left - a.left + dx) + 'px,' + (b.top - a.top + dy) + 'px)';
    }
    function tap() { cursor.classList.add('tap'); setTimeout(() => cursor.classList.remove('tap'), 140); }
    // The strip and the navigator show the same six issues; the three below
    // the fold are already written, so their dots start ready.
    function ready(i, on) { if (dots[i]) dots[i].classList.toggle('ready', on); if (navDots[i]) navDots[i].classList.toggle('ready', on); }
    function current(i) { dots.forEach((d, k) => d.classList.toggle('cur', k === i)); navRows.forEach((r, k) => r.classList.toggle('hot', k === i)); }
    function foot(n, moves) {
      stat.innerHTML = '<b>' + n + '</b> ready &middot; <b>' + moves + '</b> ' + (moves === 1 ? 'move' : 'moves');
      postLabel.textContent = 'Post ' + n + (n === 1 ? ' comment' : ' comments');
    }

    function settle() {
      cd.classList.remove('is-done', 'peek', 'det');
      rail(1);
      fields.flat().forEach(f => { const t = f.querySelector('.cd-t'); t.textContent = t.dataset.c; f.classList.remove('focus'); });
      cards.forEach((c, i) => { c.classList.remove('act', 'sent'); if (lzs[i].dataset.to) lz(lzs[i], lzs[i].dataset.to); });
      dets.forEach(d => d.classList.remove('on'));
      for (let i = 0; i < TOTAL; i++) ready(i, true);
      current(-1);
      lz(panelLz, 'rev|In Review');
      rows.forEach(r => r.classList.remove('in'));
      foot(TOTAL, 2);
      cursor.classList.remove('on');
    }

    function write(i, t) {
      fields[i].forEach((f) => {
        const tEl = f.querySelector('.cd-t'), text = tEl.dataset.c;
        at(t, () => cursorTo(f, 60, 9));
        t += 340;
        at(t, () => { tap(); fields.flat().forEach(x => x.classList.remove('focus')); f.classList.add('focus'); });
        for (let c = 1; c <= text.length; c++) at(t + c * 13, () => { tEl.textContent = text.slice(0, c); });
        t += text.length * 13 + 150;
      });
      return t;
    }
    function move(i, t, alsoPanel) {
      at(t, () => cursorTo(lzs[i], 14, 6));
      t += 360;
      at(t, () => { tap(); lz(lzs[i], lzs[i].dataset.to, true); if (alsoPanel) lz(panelLz, lzs[i].dataset.to, true); });
      return t + 220;
    }

    function play() {
      clr();
      cd.classList.remove('is-done', 'peek', 'det');
      post.classList.remove('pressed');
      rail(1);
      fields.flat().forEach(f => { f.querySelector('.cd-t').textContent = ''; f.classList.remove('focus'); });
      cards.forEach((c, i) => { c.classList.remove('act', 'sent'); if (lzs[i].dataset.from) lz(lzs[i], lzs[i].dataset.from); });
      dets.forEach(d => d.classList.remove('on'));
      for (let i = 0; i < TOTAL; i++) ready(i, i >= SHOWN);
      current(0);
      lz(panelLz, 'todo|To Do');
      rows.forEach(r => r.classList.remove('in'));
      foot(TOTAL - SHOWN, 0);
      cursor.classList.remove('on');
      if (reduce) { settle(); return; }

      let t = 450, moves = 0;
      const done = (i) => at(t, () => { fields[i].forEach(f => f.classList.remove('focus')); cards[i].classList.remove('act'); ready(i, true); foot(TOTAL - SHOWN + i + 1, moves); });

      // SUP-241: the reply, the internal note, then move it.
      at(t, () => { cards[0].classList.add('act'); current(0); });
      t = write(0, t);
      t = move(0, t); at(t - 220, () => { moves = 1; });
      done(0); t += 300;

      // A brief hover on the navigator: it peeks open over the cards.
      at(t, () => cursorTo(strip, 8, 40));
      t += 420;
      at(t, () => { cd.classList.add('peek'); current(1); });
      at(t + 380, () => cursorTo(navRows[1], 110, 10));
      t += 1500;
      at(t, () => cd.classList.remove('peek'));

      // PAY-418: comment only — its status stays where it is.
      at(t, () => { cards[1].classList.add('act'); current(1); });
      t = write(1, t + 120);
      done(1); t += 300;

      // PAY-412: open Details first — the panel pushes in and stays beside it.
      // A phone has no room to push it into, so there the card is just written.
      const roomy = !window.matchMedia('(max-width: 520px)').matches;
      at(t, () => { cards[2].classList.add('act'); current(2); if (roomy) cursorTo(dets[2], 16, 7); });
      if (roomy) {
        t += 400;
        at(t, () => { tap(); dets[2].classList.add('on'); cd.classList.add('det'); });
        t += 900;
      }
      t = write(2, t);
      t = move(2, t, roomy); at(t - 220, () => { moves = 2; });
      done(2); t += 500;
      if (roomy) {
        at(t, () => cursorTo(panelX, 2, 2));
        t += 380;
        at(t, () => { tap(); cd.classList.remove('det'); dets[2].classList.remove('on'); });
        t += 450;
      }
      at(t, () => current(-1));

      // Post — each issue lands and ticks; the button counts the send.
      at(t, () => cursorTo(post, 26, 14));
      t += 420;
      at(t, () => { tap(); post.classList.add('pressed'); rail(2); });
      at(t + 160, () => { post.classList.remove('pressed'); cursor.classList.remove('on'); });
      for (let k = 1; k <= TOTAL; k++) at(t + 160 + k * 170, () => {
        postLabel.textContent = k < TOTAL ? 'Sending ' + k + ' / ' + TOTAL : 'Post 6 comments';
        if (k <= SHOWN) cards[k - 1].classList.add('sent');
      });
      t += 160 + TOTAL * 170 + 400;

      at(t, () => { rail(3); cd.classList.add('is-done'); });
      rows.forEach((r, k) => at(t + 250 + k * 140, () => r.classList.add('in')));
      at(t + 4200, play);
    }

    post.addEventListener('click', play);
    settle();
    if (!reduce) setTimeout(play, 2600);
  })();


  function toggleFaq(btn) {
    const answer = btn.nextElementSibling;
    const chevron = btn.querySelector('.faq-chevron');
    const isOpen = answer.style.display === 'block';
    answer.style.display = isOpen ? 'none' : 'block';
    chevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
    btn.setAttribute('aria-expanded', !isOpen);
  }

  // ── Interactive How It Works (manual — the reader picks the step) ──
  function hiwSelect(btn, idx) {
    const section = btn.closest('.hiw-interactive');
    const tabs = section.querySelectorAll('.hiw-tab-btn');
    const panels = section.querySelectorAll('.hiw-panel');
    tabs.forEach((t, i) => {
      t.classList.toggle('active', i === idx);
      t.setAttribute('aria-selected', i === idx);
    });
    panels.forEach((p, i) => p.classList.toggle('active', i === idx));
  }

  document.querySelectorAll('.hiw-interactive').forEach(section => {
    const tabs = section.querySelectorAll('.hiw-tab-btn');
    tabs.forEach(b => {
      const i = parseInt(b.dataset.index);
      b.onclick = () => hiwSelect(b, i);
    });
    if (tabs[0]) hiwSelect(tabs[0], parseInt(tabs[0].dataset.index || '0'));
  });

  function setHiwTheme(theme) {
    // Each step ships a light and a dark capture; the attribute picks which of the
    // pair is displayed, for every step at once.
    document.querySelector('.hiw-preview').dataset.theme = theme;
    document.querySelectorAll('.hiw-theme-btn').forEach(btn => {
      const active = btn.dataset.theme === theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
  }

  // A lazy <img> inside display:none never intersects, so the dark captures only
  // start downloading on the click that reveals them - which shows an empty frame
  // for as long as the fetch takes. Warm them on the first hint that Dark is
  // coming; touch has no hover, so the click itself still falls back to the
  // natural fetch. Runs once - after that the browser cache has them.
  (function() {
    const darkBtn = document.querySelector('.hiw-theme-btn[data-theme="dark"]');
    if (!darkBtn) return;
    const warm = () => {
      document.querySelectorAll('.hiw-shot--dark').forEach(img => {
        if (!img.complete) img.loading = 'eager';
      });
    };
    ['pointerenter', 'focus'].forEach(ev =>
      darkBtn.addEventListener(ev, warm, { once: true }));
  })();

  // ── Lightbox ──
  (function() {
    const lb = document.getElementById('hiw-lightbox');
    const lbImg = document.getElementById('hiw-lightbox-img');
    const lbClose = document.getElementById('hiw-lightbox-close');
    const lbFig = document.getElementById('hiw-lightbox-fig');

    // Clone so the live figure keeps its place on the page, and carry the theme
    // across: a walkthrough figure reads its colours from the --f-* tokens that
    // .hiw-preview[data-theme] defines, which the clone leaves behind. The
    // highlight figures are drawn light outright and ignore the tokens.
  /* A tap opens the overlay; a drag must not. A bare click listener on a large
     image counts any thumb-press that the browser did not turn into a scroll as
     a tap, which is how you end up in a full-screen overlay you never asked for.
     Comparing pointerdown to click position costs nothing and keeps tap-to-zoom,
     which is what people expect from an image. */
  function tapOnly(el, fn) {
    let sx = null, sy = null;
    el.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; }, { passive: true });
    el.addEventListener('click', e => {
      const dragged = sx !== null && Math.hypot(e.clientX - sx, e.clientY - sy) > 10;
      sx = null;
      if (!dragged) fn(e);
    });
  }
    function showFigure(fig, theme) {
      const vb = (fig.getAttribute('viewBox') || '0 0 840 455').trim().split(/\s+/);
      // Steps are 840×455 and the highlight figures are not — a hard-coded ratio
      // would letterbox or crop them, so take each figure's own.
      lbFig.style.setProperty('--fig-ar', (vb[2] || 840) + ' / ' + (vb[3] || 455));
      lbFig.dataset.theme = theme || 'light';
      // The inline figures are drawn with `slice`, which scales to fill and
      // crops the overflow — and cropped-off content is not reachable by
      // scrolling. In the overlay the whole figure is the point, so the clone
      // switches to `meet`.
      const clone = fig.cloneNode(true);
      clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      lbFig.replaceChildren(clone);
      lbFig.hidden = false;
      lbImg.hidden = true;
      lbImg.removeAttribute('src');
      lb.setAttribute('aria-label', fig.getAttribute('aria-label') || 'Figure fullscreen');
    }
    function openLb() {
      if (lb.classList.contains('open')) return;
      lb.classList.add('open');
      // Only a capture can go to actual size; a drawn figure is vector and has
      // no actual size to go to, so it must not advertise the tap.
      lb.classList.toggle('can-zoom', !lbImg.hidden);
      lb.classList.remove('zoomed');
      lbFig.scrollLeft = 0;
      window.__scrollLock.on();
      lbClose.focus();
    }

    tapOnly(document.querySelector('.hiw-preview'), () => {
      const preview = document.querySelector('.hiw-preview');
      const panel = document.querySelector('.hiw-panel.active');
      if (!panel) return;
      // A step is either a drawn figure or a pair of captures. Steps used to be
      // captures only, so this looked for an <img> and silently did nothing on
      // the drawn ones — two of the three steps just refused to open.
      const fig = panel.querySelector('.hiw-figure');
      if (fig) {
        showFigure(fig, preview.dataset.theme);
      } else {
        // Each panel holds both themes, so take the one currently displayed —
        // querySelector alone would always hand back the light shot.
        const theme = preview.dataset.theme || 'light';
        const activeImg = panel.querySelector('.hiw-shot--' + theme);
        if (!activeImg) return;
        lbFig.hidden = true;
        lbFig.replaceChildren();
        lbImg.hidden = false;
        lbImg.src = activeImg.src;
        lbImg.alt = activeImg.alt;
        lb.setAttribute('aria-label', activeImg.alt || 'Screenshot fullscreen');
      }
      openLb();
    });

    // The highlight figures carry the same detail as a step and were the only
    // ones with no way in — which bit hardest on a phone, where the card stacks
    // and the drawing renders about a third of the size it was made at.
    document.querySelectorAll('.highlight-card-media.zoomable').forEach(media => {
      tapOnly(media, e => {
        // A link drawn into the figure (the Details button) goes where it points
        // rather than opening the figure full screen.
        if (e.target.closest && e.target.closest('a')) return;
        // Direct child only — the Expand chip carries an icon <svg> of its own,
        // and it comes first in the frame.
        const fig = media.querySelector(':scope > svg');
        if (!fig) return;
        showFigure(fig, 'light');
        openLb();
      });
    });

    // Fitted -> actual size, entering at the top-left. Centring the stage sounds
    // fairer but lands mid-capture, which on a 3360px-wide screenshot of an app
    // is the empty gutter between the titles on the left and the status badges
    // on the right — measured as a blank screen on a 375px viewport. These are
    // interfaces, and an interface reads from its top-left corner, so start
    // where the stepper and the first rows are and let the reader pan on.
    tapOnly(lbImg, () => {
      if (lb.classList.toggle('zoomed')) { lb.scrollLeft = 0; lb.scrollTop = 0; }
    });
    function closeLb() { lb.classList.remove('open', 'zoomed', 'can-zoom'); scrollLock.off(); }
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
  })();

  // ── Pricing Calculator ──
  const calcState = {
    bc: { licenseType: 'standard', billingCycle: 'monthly' }
  };

  // Flat-tier pricing: find the tier that contains userCount, price = userCount × tier.price
  const PRICING_TIERS = {
    bc: {
      // Graduated bands, mirroring the Marketplace pricing table 1:1 (pricing-bulk-comments.csv,
      // 2026-10-28: the shared discount curve, same shape as Bulk Page Cloner's). Adjacent bands sharing a rate are kept separate on purpose
      // so this stays diffable against Atlassian's own table. Sites of 10 or fewer users
      // are free and never reach here — see FREE_LIMIT in recalcPricing().
      standard: [
        { min:1,     max:100,    price:1.10 },
        { min:101,   max:250,    price:0.86 },
        { min:251,   max:1000,   price:0.44 },
        { min:1001,  max:2500,   price:0.31 },
        { min:2501,  max:5000,   price:0.20 },
        { min:5001,  max:7500,   price:0.08 },
        { min:7501,  max:10000,  price:0.08 },
        { min:10001, max:15000,  price:0.06 },
        { min:15001, max:20000,  price:0.06 },
        { min:20001, max:25000,  price:0.06 },
        { min:25001, max:30000,  price:0.06 },
        { min:30001, max:35000,  price:0.05 },
        { min:35001, max:40000,  price:0.05 },
        { min:40001, max:45000,  price:0.05 },
        { min:45001, max:50000,  price:0.05 },
        { min:50001, max:60000,  price:0.05 },
        { min:60001, max:70000,  price:0.05 },
        { min:70001, max:80000,  price:0.05 },
        { min:80001, max:90000,  price:0.05 },
        { min:90001, max:100000, price:0.05 }
      ],
      multiInstance: [
        { min:1,     max:100,    price:1.18 },
        { min:101,   max:250,    price:0.93 },
        { min:251,   max:1000,   price:0.48 },
        { min:1001,  max:2500,   price:0.34 },
        { min:2501,  max:5000,   price:0.22 },
        { min:5001,  max:7500,   price:0.09 },
        { min:7501,  max:10000,  price:0.09 },
        { min:10001, max:15000,  price:0.07 },
        { min:15001, max:20000,  price:0.07 },
        { min:20001, max:25000,  price:0.07 },
        { min:25001, max:30000,  price:0.07 },
        { min:30001, max:35000,  price:0.06 },
        { min:35001, max:40000,  price:0.06 },
        { min:40001, max:45000,  price:0.06 },
        { min:45001, max:50000,  price:0.06 },
        { min:50001, max:60000,  price:0.06 },
        { min:60001, max:70000,  price:0.06 },
        { min:70001, max:80000,  price:0.06 },
        { min:80001, max:90000,  price:0.06 },
        { min:90001, max:100000, price:0.06 }
      ]
    }
  };

  function setPill(btn, productId) {
    const row = btn.closest('.calc-pill-row');
    row.querySelectorAll('.calc-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const field = row.dataset.field;
    calcState[productId][field] = btn.dataset.val;
    if (field === 'licenseType') {
      const multi = btn.dataset.val === 'multiInstance';
      const hint = document.getElementById(productId + '-license-hint');
      if (hint) hint.textContent = multi ? 'For multiple Atlassian instances; billed annually' : 'Best for a single Jira instance';
      // Multi-instance is sold on annual billing only, so lock the cycle to Annual.
      const card = btn.closest('.calc-card');
      const monthlyPill = card && card.querySelector('[data-field="billingCycle"] [data-val="monthly"]');
      const annualPill = card && card.querySelector('[data-field="billingCycle"] [data-val="annual"]');
      if (monthlyPill) { monthlyPill.disabled = multi; monthlyPill.setAttribute('aria-disabled', String(multi)); }
      if (multi && annualPill) {
        monthlyPill.classList.remove('active');
        annualPill.classList.add('active');
        calcState[productId].billingCycle = 'annual';
      }
    }
    recalcPricing(productId);
  }

  function recalcPricing(productId) {
    const inputEl = document.getElementById(productId + '-user-count');
    const userCount = parseInt(inputEl ? inputEl.value : 0) || 0;
    const { licenseType, billingCycle } = calcState[productId];
    const tiers = PRICING_TIERS[productId] && PRICING_TIERS[productId][licenseType];
    const bodyEl = document.getElementById(productId + '-estimate-body');
    if (!bodyEl || !tiers) return;

    const mktLink = 'https://marketplace.atlassian.com/apps/2184917707';
    const accentColor = '#D8B4FE';

    if (!userCount || userCount < 1) {
      bodyEl.innerHTML = '<div class="calc-empty"><p>Adjust the slider to see<br>your live cost estimate.</p></div>';
      return;
    }

    // Atlassian pricing: teams of 10 or fewer are free (the "up to 10" flat tier).
    // Above 10, every user is billed — graduated across bands from user 1, each band at
    // its own rate — matching the Marketplace's "USD X per user (average)" model.
    const FREE_LIMIT = 10;
    const isFree = userCount <= FREE_LIMIT;
    let monthlyTotal = 0;
    if (!isFree) {
      let lower = 0;
      for (const t of tiers) {
        if (userCount <= lower) break;
        const inBand = Math.min(userCount, t.max) - lower; // users falling within this band
        monthlyTotal += inBand * t.price;
        lower = t.max;
      }
    }
    const isAnnual = billingCycle === 'annual' || licenseType === 'multiInstance';
    const titleEl = document.querySelector('#' + productId + '-calc-panel .calc-panel-title');
    if (titleEl) titleEl.textContent = isAnnual ? 'Annual Estimate' : 'Monthly Estimate';
    // Annual is sold in user tiers (the listing's 10, 15, 25, 50, 100, 200 … users),
    // each priced at 10× the monthly cost of the tier's top count — so 11 users pay
    // the 15-user price. The formula matches every annual tier on the live listings.
    const ANNUAL_TOPS = [10, 15, 25, 50, 100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2250, 2500, 2750, 3000, 3250, 3500, 3750, 4000, 4250, 4500, 4750, 5000, 5500, 6000, 6500, 7000, 7500, 8000, 8500, 9000, 9500, 10000];
    const annualTop = u => ANNUAL_TOPS.find(c => u <= c) || (u <= 50000 ? Math.ceil(u / 1000) * 1000 : Math.ceil(u / 10000) * 10000);
    const monthlyFor = u => { if (u <= FREE_LIMIT) return 0; let sum = 0, low = 0; for (const t of tiers) { if (u <= low) break; sum += (Math.min(u, t.max) - low) * t.price; low = t.max; } return sum; };
    const billedUsers = isAnnual ? annualTop(userCount) : userCount;
    const finalTotal = isAnnual ? monthlyFor(billedUsers) * 10 : monthlyTotal;
    const annualSaving = monthlyTotal * 12 - finalTotal;
    // Per user a month either way, so annual reads as what the tier really costs.
    const avgPerUser = isFree ? 0 : (isAnnual ? finalTotal / userCount / 12 : monthlyTotal / userCount);
    const period = isAnnual ? 'per year' : 'per month';
    const fmtUSD = n => 'USD ' + n.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 });

    let html = '';
    if (isFree) {
      html += `<div class="calc-free-badge">Free for teams up to 10 users</div>`;
      html += `<div class="calc-line-item"><span class="calc-line-label">Users</span><span class="calc-line-val">${userCount.toLocaleString()}</span></div>`;
      html += `<div class="calc-line-item"><span class="calc-line-label">App cost</span><span class="calc-line-val" style="color:${accentColor}">Free</span></div>`;
      html += `<hr class="calc-divider">`;
      html += `<div class="calc-total-row"><span class="calc-total-label">Total</span><span class="calc-total-price" style="color:${accentColor}">$0.00</span></div>`;
      html += `<p class="calc-total-period">${period}</p>`;
    } else {
      html += `<div class="calc-line-item"><span class="calc-line-label">Users</span><span class="calc-line-val">${userCount.toLocaleString()}</span></div>`;
      html += `<div class="calc-line-item"><span class="calc-line-label">Avg per user</span><span class="calc-line-val">${fmtUSD(avgPerUser)}/mo</span></div>`;
      if (isAnnual && billedUsers !== userCount) html += `<div class="calc-line-item"><span class="calc-line-label">Annual tier</span><span class="calc-line-val">${billedUsers.toLocaleString()} users</span></div>`;
      // No saving line for multi-instance: it has no monthly plan to compare against.
      if (isAnnual && licenseType !== 'multiInstance' && annualSaving > 0.005) html += `<div class="calc-line-item"><span class="calc-line-label">Annual saving</span><span class="calc-line-val" style="color:${accentColor}">${fmtUSD(annualSaving)} off</span></div>`;
      html += `<hr class="calc-divider">`;
      html += `<div class="calc-total-row"><span class="calc-total-label">Total</span><span class="calc-total-price">${fmtUSD(finalTotal)}</span></div>`;
      html += `<p class="calc-total-period">${period} &bull; ${fmtUSD(avgPerUser)} per user a month (average)</p>`;
    }
    html += `<a href="${mktLink}" target="_blank" rel="noopener" class="calc-cta-btn">Start free trial &rarr;</a>`;
    bodyEl.innerHTML = html;
  }


  /* The users control is logarithmic, and the range input carries a POSITION
     (0-1000), never a user count. A linear 1-100000 track would spend about
     99% of its travel above 1,000 users, squeezing the 11-250 band that most
     sites actually sit in into a few pixels. On a log scale that band gets
     roughly a third of the track and the ceiling is still reachable. Values
     snap to a round step for the magnitude, so the readout stays legible. */
  const CALC_CEILING = 100000;
  function calcPosToUsers(pos) {
    const u = Math.exp(Math.log(CALC_CEILING) * (pos / 1000));
    const step = u < 100 ? 1 : u < 1000 ? 10 : u < 10000 ? 100 : 1000;
    return Math.max(1, Math.min(CALC_CEILING, Math.round(u / step) * step));
  }
  function calcUsersToPos(users) {
    const u = Math.max(1, Math.min(CALC_CEILING, users || 1));
    return Math.round(1000 * Math.log(u) / Math.log(CALC_CEILING));
  }
  function calcOnSlider(id) {
    const s = document.getElementById(id + '-user-slider');
    const n = calcPosToUsers(+s.value);
    document.getElementById(id + '-user-count').value = n;
    s.setAttribute('aria-valuetext', n.toLocaleString() + ' users');
    recalcPricing(id);
  }
  function calcOnCount(id) {
    const n = document.getElementById(id + '-user-count');
    const s = document.getElementById(id + '-user-slider');
    if (+n.value > CALC_CEILING) n.value = CALC_CEILING;
    s.value = calcUsersToPos(+n.value);
    s.setAttribute('aria-valuetext', (+n.value || 0).toLocaleString() + ' users');
    recalcPricing(id);
  }

  // Init on load
  document.querySelectorAll('[data-calc-id]').forEach(card => {
    const id = card.dataset.calcId;
    if (document.getElementById(id + '-user-count')) recalcPricing(id);
  });
