  // Hero demo — the space view, looped. Opens on the ready-to-save frame,
  // then replays: sweep down to tick three issues across two epics → drag
  // them together into another epic → "Draft · 3 changes" → Save changes →
  // "Saved 3 changes."
  (function () {
    const d = document.getElementById('iod');
    if (!d) return;
    const rowsBox = d.querySelector('#iodRows');
    const rows = Array.from(rowsBox.children);
    const byKey = Object.fromEntries(rows.map(r => [r.dataset.k, r]));
    const isEpic = k => byKey[k].classList.contains('ep');
    const EPIC_NAME = Object.fromEntries(rows.filter(r => r.classList.contains('ep'))
      .map(r => [r.dataset.k, r.querySelector('.t').textContent]));
    const START = rows.map(r => r.dataset.k);
    // Ticked in one sweep: two from Checkout redesign, one from Store admin
    // (the sweep passes over the Store admin epic row; only issues tick).
    const PICK = ['SHOP-11', 'SHOP-12', 'SHOP-16'];
    const DEST = 'SHOP-5';
    // They land at the end of Product catalog, after Bulk price update.
    const END = START.filter(k => !PICK.includes(k)).concat(PICK);
    const N = PICK.length;

    // Outline numbers and parents for an order: epics 1, 2, 3; issues 1.1…
    function outline(order) {
      const num = {}, parent = {};
      let e = 0, c = 0, cur = null;
      order.forEach(k => {
        if (isEpic(k)) { e += 1; c = 0; cur = k; num[k] = String(e); }
        else { c += 1; num[k] = e + '.' + c; parent[k] = cur; }
      });
      return { num, parent };
    }
    const BEFORE = outline(START), AFTER = outline(END);
    const landing = AFTER.num[PICK[0]];

    d.querySelectorAll('.iod-n').forEach(el => { el.textContent = N; });
    d.querySelector('.iod-gn').textContent = N + ' issues';
    d.querySelector('.iod-gto').textContent = '→ ' + landing;

    const draft = d.querySelector('#iodDraft'), save = d.querySelector('#iodSave');
    const status = d.querySelector('#iodStatus'), drop = d.querySelector('#iodDrop');
    const ghost = d.querySelector('#iodGhost'), cursor = d.querySelector('#ioCursor');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>';
    // Large screens enlarge the demo with CSS zoom (product-page.css). Positions are
    // measured on screen but set inside the demo, so divide by how much it grew.
    const grew = () => (d.getBoundingClientRect().width / d.offsetWidth) || 1;
    const rh = () => byKey[START[0]].getBoundingClientRect().height / grew() || 30;

    let timers = [];
    const clr = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    function place(order, instant) {
      if (instant) rowsBox.classList.add('instant');
      const { num } = outline(order);
      order.forEach((k, i) => {
        byKey[k].style.setProperty('--i', i);
        byKey[k].querySelector('.n').textContent = num[k];
      });
      if (instant) { void rowsBox.offsetHeight; rowsBox.classList.remove('instant'); }
    }
    // The app's marks: each moved issue gets its new number, the old one
    // struck through and "Moved here from SHOP-1 Checkout redesign"; each epic it left
    // says "2 issues moved to SHOP-5 Product catalog". Both are written in
    // parts so the CSS can shorten them to whole words in a narrow demo.
    function marks(on) {
      PICK.forEach(k => {
        const r = byKey[k], from = BEFORE.parent[k];
        r.classList.toggle('moved', on);
        r.querySelector('.o').textContent = on ? BEFORE.num[k] : '';
        r.querySelector('.mk').innerHTML = on ? '<span class="mv">Moved here from</span><span class="fr">From</span> ' + from + '<span class="nm"> ' + EPIC_NAME[from] + '</span>' : '';
      });
      Object.keys(EPIC_NAME).forEach(ep => {
        const n = PICK.filter(k => BEFORE.parent[k] === ep).length;
        const en = byKey[ep].querySelector('.en');
        en.innerHTML = on && n ? n + '<span class="w">' + (n === 1 ? ' issue' : ' issues') + '</span> moved<span class="out"> out</span><span class="to"> to</span><span class="key"> ' + DEST + '</span><span class="nm"> ' + EPIC_NAME[DEST] + '</span>' : '';
        en.classList.toggle('on', on && n > 0);
      });
    }
    const tick = (k, on) => { byKey[k].querySelector('.iod-cb').classList.toggle('on', on); byKey[k].classList.toggle('sel', on); };
    const lift = on => PICK.forEach(k => byKey[k].classList.toggle('lifted', on));
    function state(s) {
      draft.dataset.state = s;
      save.classList.toggle('off', s !== 'draft');
    }
    function say(text, saved) {
      status.classList.toggle('saved', !!saved);
      status.innerHTML = text ? (saved ? CHECK : '') + '<span>' + text + '</span>' : '';
    }
    function pos(el, dx, dy) {
      const a = d.getBoundingClientRect(), b = el.getBoundingClientRect();
      const k = grew();
      return [(b.left - a.left) / k + dx, (b.top - a.top) / k + dy];
    }
    function cursorAt(x, y) {
      cursor.classList.add('on');
      cursor.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      // Keep the dragged card inside the demo when it is narrow.
      const gx = Math.min(x + 14, d.clientWidth - ghost.offsetWidth - 6);
      ghost.style.transform = 'translate(' + gx + 'px,' + (y + 8) + 'px)';
    }
    const cursorTo = (el, dx, dy) => cursorAt(...pos(el, dx, dy));
    function tap() { cursor.classList.add('tap'); setTimeout(() => cursor.classList.remove('tap'), 140); }
    function reset() {
      save.classList.remove('pressed');
      // A replay can interrupt a run mid-sweep or mid-drag: clear its ticks,
      // lifted rows and held cursor too.
      cursor.classList.remove('on', 'down', 'sweep', 'tap'); ghost.classList.remove('on'); drop.classList.remove('on');
      START.forEach(k => tick(k, false)); lift(false);
    }

    // The ready-to-save frame: moved, every change marked, the draft open.
    function settle() {
      reset();
      place(END, true);
      marks(true);
      state('draft');
      say(N + ' changes, not saved yet.');
    }

    function play() {
      clr();
      reset();
      if (reduce) { settle(); return; }
      // Back to the space as it is in Jira.
      rowsBox.classList.add('fade');
      let t = 260;
      at(t, () => { marks(false); place(START, true); state('none'); say(''); rowsBox.classList.remove('fade'); });

      // 1. Press the first issue and drag down in one motion. Every issue the
      //    pointer passes is ticked and lights up, across the epic boundary.
      const first = PICK[0], last = PICK[N - 1];
      const i0 = START.indexOf(first), i1 = START.indexOf(last);
      const SWEEP = 950;
      t += 700;
      at(t, () => cursorTo(byKey[first].querySelector('.t'), 30, 6));
      t += 600;
      at(t, () => { cursor.classList.add('down'); tick(first, true); });
      t += 150;
      at(t, () => { cursor.classList.add('sweep'); cursorTo(byKey[last].querySelector('.t'), 30, 6); });
      PICK.slice(1).forEach(k => {
        const f = (START.indexOf(k) - i0 - 0.2) / (i1 - i0);
        at(t + Math.round(SWEEP * f), () => tick(k, true));
      });
      t += SWEEP + 100;
      at(t, () => { cursor.classList.remove('down', 'sweep'); say(N + ' selected'); });

      // 2. Press a ticked issue and drag: all three lift and follow the
      //    pointer down into Product catalog, after Bulk price update.
      t += 650;
      at(t, () => {
        tap(); lift(true);
        ghost.style.transition = 'none';
        cursorTo(byKey[last].querySelector('.t'), 30, 6);
        void ghost.offsetHeight; ghost.style.transition = '';
        ghost.classList.add('on');
      });
      const target = START[START.length - 1]; // Bulk price update, the last row
      t += 260;
      at(t, () => cursorTo(byKey[target].querySelector('.t'), 60, rh() - 6));
      t += 480;
      at(t, () => { drop.style.top = (START.length * rh() - 2) + 'px'; drop.classList.add('on'); });
      t += 560;

      // 3. Drop: they land at 3.2–3.4, and the draft counts them.
      at(t, () => {
        ghost.classList.remove('on'); drop.classList.remove('on'); lift(false);
        PICK.forEach(k => tick(k, false));
        place(END); state('draft'); say('');
      });
      t += 820;
      at(t, () => { marks(true); say(N + ' changes, not saved yet.'); });

      // 4. Save changes.
      t += 1900;
      at(t, () => cursorTo(save, 30, 10));
      t += 520;
      at(t, () => { tap(); save.classList.add('pressed'); });
      t += 170;
      at(t, () => { save.classList.remove('pressed'); cursor.classList.remove('on'); state('saving'); say(''); });
      t += 1300;

      // 5. Saved: the moves are Jira's now, so the marks go.
      at(t, () => { state('none'); marks(false); say('Saved ' + N + ' changes. Boards and backlogs show this order too.', true); });
      at(t + 3600, play);
    }

    save.addEventListener('click', play);
    settle();
    if (!reduce) at(2600, play); // a replay click before then cancels it
  })();

  function toggleFaq(btn) {
    const answer = btn.nextElementSibling;
    const isOpen = answer.style.display === 'block';
    answer.style.display = isOpen ? 'none' : 'block';
    btn.querySelector('.faq-chevron').style.transform = isOpen ? '' : 'rotate(-180deg)';
    btn.setAttribute('aria-expanded', !isOpen);
  }

  // ── Pricing Calculator ──
  const calcState = {
    io: { licenseType: 'standard', billingCycle: 'monthly' }
  };

  // Graduated bands, monthly USD per user — the shared DataPingo discount curve
  // at $0.50 (pricing-issue-order.csv, 2026-10-28; Jira's 21 bands to 100,000).
  // Must stay in step with the pricing entered on the Marketplace listing, or the
  // site and the listing quote different numbers.
  // Check: 11 users → $5.50, 250 → $108.50, 1,000 → $258.50 a month.
  const PRICING_TIERS = {
    io: {
      standard: [
        { min:1,     max:100,    price:0.50 },
        { min:101,   max:250,    price:0.39 },
        { min:251,   max:1000,   price:0.20 },
        { min:1001,  max:2500,   price:0.14 },
        { min:2501,  max:5000,   price:0.09 },
        { min:5001,  max:10000,  price:0.04 },
        { min:10001, max:30000,  price:0.03 },
        { min:30001, max:100000, price:0.02 }
      ],
      multiInstance: [
        { min:1,     max:100,    price:0.54 },
        { min:101,   max:250,    price:0.42 },
        { min:251,   max:1000,   price:0.22 },
        { min:1001,  max:2500,   price:0.15 },
        { min:2501,  max:5000,   price:0.10 },
        { min:5001,  max:10000,  price:0.05 },
        { min:10001, max:30000,  price:0.04 },
        { min:30001, max:100000, price:0.03 }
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

    const mktLink = 'https://marketplace.atlassian.com/apps/101065922';

    if (!userCount || userCount < 1) {
      bodyEl.innerHTML = '<div class="calc-empty"><p>Adjust the slider to see<br>your live cost estimate.</p></div>';
      return;
    }

    // Teams of 10 or fewer are free. Above 10, every user is billed —
    // graduated across bands from user 1, each band at its own rate.
    const FREE_LIMIT = 10;
    const isFree = userCount <= FREE_LIMIT;
    let monthlyTotal = 0;
    if (!isFree) {
      let lower = 0;
      for (const t of tiers) {
        if (userCount <= lower) break;
        monthlyTotal += (Math.min(userCount, t.max) - lower) * t.price;
        lower = t.max;
      }
    }
    const isAnnual = billingCycle === 'annual' || licenseType === 'multiInstance';
    const titleEl = document.querySelector('#' + productId + '-calc-panel .calc-panel-title');
    if (titleEl) titleEl.textContent = isAnnual ? 'Annual Estimate' : 'Monthly Estimate';
    // Annual is sold in user tiers (the listing's 10, 15, 25, 50, 100, 200 … users),
    // each priced at 10× the monthly cost of the tier's top count — so 11 users pay
    // the 15-user price ($75). The formula matches every annual tier on the live listings.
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
      html += `<div class="calc-line-item"><span class="calc-line-label">App cost</span><span class="calc-line-val acc">Free</span></div>`;
      html += `<hr class="calc-divider">`;
      html += `<div class="calc-total-row"><span class="calc-total-label">Total</span><span class="calc-total-price acc">$0.00</span></div>`;
      html += `<p class="calc-total-period">${period}</p>`;
    } else {
      html += `<div class="calc-line-item"><span class="calc-line-label">Users</span><span class="calc-line-val">${userCount.toLocaleString()}</span></div>`;
      html += `<div class="calc-line-item"><span class="calc-line-label">Avg per user</span><span class="calc-line-val">${fmtUSD(avgPerUser)}/mo</span></div>`;
      if (isAnnual && billedUsers !== userCount) html += `<div class="calc-line-item"><span class="calc-line-label">Annual tier</span><span class="calc-line-val">${billedUsers.toLocaleString()} users</span></div>`;
      // No saving line for multi-instance: it has no monthly plan to compare against.
      if (isAnnual && licenseType !== 'multiInstance' && annualSaving > 0.005) html += `<div class="calc-line-item"><span class="calc-line-label">Annual saving</span><span class="calc-line-val acc">${fmtUSD(annualSaving)} off</span></div>`;
      html += `<hr class="calc-divider">`;
      html += `<div class="calc-total-row"><span class="calc-total-label">Total</span><span class="calc-total-price">${fmtUSD(finalTotal)}</span></div>`;
      html += `<p class="calc-total-period">${period} &bull; ${fmtUSD(avgPerUser)} per user a month (average)</p>`;
    }
    html += `<a href="${mktLink}" target="_blank" rel="noopener" class="calc-cta-btn">Start free trial &rarr;</a>`;
    bodyEl.innerHTML = html;
  }

  /* The users control is logarithmic: the range input carries a POSITION
     (0-1000), never a user count (see bulk-page-cloner.html). */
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

  document.querySelectorAll('[data-calc-id]').forEach(card => {
    const id = card.dataset.calcId;
    if (document.getElementById(id + '-user-count')) recalcPricing(id);
  });

  // ── Interactive How It Works ── tab-driven only, no autoplay.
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

  // ── Lightbox ── (same component as bulk-page-cloner.html)
  (function() {
    const lb = document.getElementById('hiw-lightbox');
    const lbImg = document.getElementById('hiw-lightbox-img');
    const lbFig = document.getElementById('hiw-lightbox-fig');
    const lbClose = document.getElementById('hiw-lightbox-close');

    function openLb() {
      if (lb.classList.contains('open')) return;
      lb.classList.add('open');
      lb.classList.toggle('can-zoom', !lbImg.hidden);
      lb.classList.remove('zoomed');
      lbFig.scrollLeft = 0;
      window.__scrollLock.on();
      lbClose.focus();
    }
    // A tap opens the overlay; a drag must not.
    function tapOnly(el, fn) {
      let sx = null, sy = null;
      el.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; }, { passive: true });
      el.addEventListener('click', e => {
        const dragged = sx !== null && Math.hypot(e.clientX - sx, e.clientY - sy) > 10;
        sx = null;
        if (!dragged) fn(e);
      });
    }
    function showFigure(fig) {
      const vb = (fig.getAttribute('viewBox') || '0 0 920 413').trim().split(/\s+/);
      lbFig.style.setProperty('--fig-ar', (vb[2] || 920) + ' / ' + (vb[3] || 413));
      const clone = fig.cloneNode(true);
      clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      lbFig.replaceChildren(clone);
      lbFig.hidden = false;
      lbImg.hidden = true;
      lbImg.removeAttribute('src');
      lb.setAttribute('aria-label', fig.getAttribute('aria-label') || 'Figure fullscreen');
    }
    function showImage(img) {
      lbFig.hidden = true;
      lbFig.replaceChildren();
      lbImg.hidden = false;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.setAttribute('aria-label', img.alt || 'Screenshot fullscreen');
    }
    tapOnly(document.querySelector('.hiw-preview'), () => {
      const activeImg = document.querySelector('.hiw-panel.active img');
      if (!activeImg) return;
      showImage(activeImg);
      openLb();
    });
    document.querySelectorAll('.highlight-card-media.zoomable').forEach(media => {
      tapOnly(media, () => {
        const img = media.querySelector(':scope > img');
        if (!img) return;
        showImage(img);
        openLb();
      });
    });
    tapOnly(lbImg, () => {
      if (lb.classList.toggle('zoomed')) { lb.scrollLeft = 0; lb.scrollTop = 0; }
    });
    function closeLb() { lb.classList.remove('open', 'zoomed', 'can-zoom'); window.__scrollLock.off(); }
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
  })();
