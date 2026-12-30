  // Hero demo — the organizer, looped. Opens on the ready-to-save frame,
  // then replays: sweep to tick three pages → drag them into another page →
  // the Save bar (Discard / Save) → "Saving · Moving pages to Time off… k of 3" → Saved.
  (function () {
    const pd = document.getElementById('pd');
    if (!pd) return;
    const rowsBox = pd.querySelector('#pdRows');
    const rows = Array.from(rowsBox.children);
    const byName = Object.fromEntries(rows.map(r => [r.dataset.n, r]));
    const START = rows.map(r => r.dataset.n);
    // Ticked in one sweep (a run in the list), then dropped into Time off.
    const PICK = ['Holidays', 'Parental leave', 'Sick leave'];
    const INTO = 'Time off';
    const END = START.filter(n => !PICK.includes(n));
    const N = PICK.length, MOVES = N;
    const GRAB = PICK[N - 1];
    pd.querySelectorAll('.pd-moves').forEach(el => { el.textContent = MOVES; });

    const count = pd.querySelector('#pdCount'), sortLabel = pd.querySelector('#pdSortLabel');
    const bar = pd.querySelector('#pdBar'), save = pd.querySelector('#pdSave');
    const prog = pd.querySelector('#pdProg'), progText = pd.querySelector('#pdProgText');
    const cursor = pd.querySelector('#poCursor'), card = pd.querySelector('#pdCard');
    card.querySelector('.pd-ct').textContent = GRAB;
    card.querySelector('.pd-cmore').textContent = '+' + (N - 1) + ' more';
    card.querySelector('em').textContent = 'Move into “' + INTO + '”';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Large screens enlarge the demo with CSS zoom (product-page.css). Positions are
    // measured on screen but set inside the demo, so divide by how much it grew.
    const grew = () => (pd.getBoundingClientRect().width / pd.offsetWidth) || 1;
    const rh = () => byName[START[0]].getBoundingClientRect().height / grew() || 26;

    let timers = [];
    const clr = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    // Rows in `order` take their places; pages not in it have left the list.
    function place(order, instant) {
      if (instant) rowsBox.classList.add('instant');
      rows.forEach(r => r.classList.toggle('gone', !order.includes(r.dataset.n)));
      order.forEach((n, i) => byName[n].style.setProperty('--i', i));
      if (instant) { void rowsBox.offsetHeight; rowsBox.classList.remove('instant'); }
      head(0, order.length);
    }
    function head(selected, total) {
      count.textContent = selected ? selected + ' selected' : total + ' pages';
      sortLabel.textContent = selected > 1 ? 'Sort ' + selected + ' selected' : 'Sort all';
    }
    const tick = (n, on) => { byName[n].querySelector('.pd-cb').classList.toggle('on', on); byName[n].classList.toggle('sel', on); };
    const lift = on => PICK.forEach(n => byName[n].classList.toggle('lifted', on));
    // The Save bar: 'dirty', 'saving', 'saved', or empty (nothing to say).
    function panel(state) { bar.dataset.state = state || ''; }
    function progress(k) {
      prog.style.width = (k / MOVES * 100) + '%';
      progText.textContent = 'Moving pages to ' + INTO + '… ' + k + ' of ' + MOVES;
    }
    function cursorAt(x, y) {
      cursor.classList.add('on');
      cursor.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      // The card stays inside the demo, however narrow it is.
      const cx = Math.min(x + 14, pd.clientWidth - card.offsetWidth - 6);
      card.style.transform = 'translate(' + cx + 'px,' + (y + 10) + 'px)';
    }
    function cursorTo(el, dx, dy) {
      const a = pd.getBoundingClientRect(), b = el.getBoundingClientRect();
      const k = grew();
      cursorAt((b.left - a.left) / k + dx, (b.top - a.top) / k + dy);
    }
    function tap() { cursor.classList.add('tap'); setTimeout(() => cursor.classList.remove('tap'), 140); }
    function reset() {
      save.classList.remove('pressed');
      // A replay can interrupt a run mid-sweep or mid-drag: clear it all.
      cursor.classList.remove('on', 'down', 'sweep', 'tap');
      card.classList.remove('on', 'into');
      rows.forEach(r => r.classList.remove('sel', 'lifted', 'into', 'landed'));
      rows.forEach(r => r.querySelector('.pd-cb').classList.remove('on'));
    }

    // The ready-to-save frame: the pages moved out, the Save bar showing.
    function settle() {
      reset();
      place(END, true);
      panel('dirty');
    }

    function play() {
      clr();
      reset();
      if (reduce) { settle(); return; }
      // Back to the list as it is: fade, reset, fade in.
      rowsBox.classList.add('fade');
      panel(null);
      let t = 260;
      at(t, () => { place(START, true); rowsBox.classList.remove('fade'); });

      // 1. Press a page that isn't ticked and drag down: every page passed is
      //    ticked, the way you select cells in a spreadsheet.
      const i0 = START.indexOf(PICK[0]), i1 = START.indexOf(GRAB);
      const SWEEP = 950;
      t += 700;
      at(t, () => cursorTo(byName[PICK[0]].querySelector('.t'), 30, 5));
      t += 600;
      at(t, () => { cursor.classList.add('down'); tick(PICK[0], true); head(1); });
      t += 150;
      at(t, () => { cursor.classList.add('sweep'); cursorTo(byName[GRAB].querySelector('.t'), 30, 5); });
      PICK.slice(1).forEach((n, j) => {
        const f = (START.indexOf(n) - i0 - 0.2) / (i1 - i0);
        at(t + Math.round(SWEEP * f), () => { tick(n, true); head(j + 2); });
      });
      t += SWEEP + 100;
      at(t, () => cursor.classList.remove('down', 'sweep'));

      // 2. Press a ticked page and drag: all three come along, onto the
      //    middle of Time off, which takes them in as its child pages.
      t += 650;
      at(t, () => {
        tap(); lift(true);
        card.style.transition = 'none';
        cursorTo(byName[GRAB].querySelector('.t'), 30, 5);
        void card.offsetHeight; card.style.transition = '';
        card.classList.add('on');
      });
      t += 260;
      at(t, () => cursorTo(byName[INTO].querySelector('.t'), 26, rh() / 2 - 4));
      t += 520;
      at(t, () => { byName[INTO].classList.add('into'); card.classList.add('into'); });
      t += 650;

      // 3. Drop: the pages leave Policies, and the Save bar lists the move.
      at(t, () => {
        card.classList.remove('on', 'into'); byName[INTO].classList.remove('into'); lift(false);
        PICK.forEach(n => tick(n, false));
        place(END); panel('dirty');
        byName[INTO].classList.add('landed');
      });

      // 4. Save — each move ticks the progress on.
      t += 2300;
      at(t, () => cursorTo(save, 40, 10));
      t += 520;
      at(t, () => { tap(); save.classList.add('pressed'); });
      t += 170;
      at(t, () => { save.classList.remove('pressed'); cursor.classList.remove('on'); byName[INTO].classList.remove('landed'); progress(0); panel('saving'); });
      for (let k = 1; k <= MOVES; k++) at(t + k * 450, () => progress(k));
      t += MOVES * 450 + 500;

      // 5. Saved.
      at(t, () => panel('saved'));
      at(t + 3400, play);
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
    po: { licenseType: 'standard', billingCycle: 'monthly' }
  };

  // Graduated bands, monthly USD per user — the same ladder as Bulk Page Cloner
  // (set 2026-10-20: $0.70, same tiers as BPC).
  // Must stay in step with the pricing entered on the Marketplace listing, or the
  // site and the listing quote different numbers.
  // Check: 11 users → $7.70, 500 → $222.50, 1,000 → $362.50 a month.
  const PRICING_TIERS = {
    po: {
      standard: [
        { min:1,    max:100,   price:0.70 },
        { min:101,  max:250,   price:0.55 },
        { min:251,  max:1000,  price:0.28 },
        { min:1001, max:2500,  price:0.20 },
        { min:2501, max:5000,  price:0.13 },
        { min:5001, max:10000, price:0.05 },
        { min:10001,max:30000, price:0.04 },
        { min:30001,max:250000,price:0.03 }
      ],
      multiInstance: [
        { min:1,    max:100,   price:0.75 },
        { min:101,  max:250,   price:0.59 },
        { min:251,  max:1000,  price:0.30 },
        { min:1001, max:2500,  price:0.21 },
        { min:2501, max:5000,  price:0.14 },
        { min:5001, max:10000, price:0.06 },
        { min:10001,max:30000, price:0.05 },
        { min:30001,max:250000,price:0.04 }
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
      if (hint) hint.textContent = multi ? 'For multiple Atlassian instances; billed annually' : 'Best for a single Confluence instance';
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

    const mktLink = 'https://marketplace.atlassian.com/apps/1059993353';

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
    // the 15-user price ($105). The formula matches every annual tier on the live listings.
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
  const CALC_CEILING = 250000;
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
      lb.classList.toggle('can-zoom', !lbImg.hidden || matchMedia('(max-width: 700px)').matches);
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
        const fig = media.querySelector(':scope > svg');
        if (!fig) return;
        showFigure(fig);
        openLb();
      });
    });
    // Phones: the drawings are fitted to the screen, so a second tap enlarges them too.
    tapOnly(lbFig, () => {
      if (matchMedia('(max-width: 700px)').matches && lb.classList.toggle('zoomed')) { lb.scrollLeft = 0; lb.scrollTop = 0; }
    });
    tapOnly(lbImg, () => {
      if (lb.classList.toggle('zoomed')) { lb.scrollLeft = 0; lb.scrollTop = 0; }
    });
    function closeLb() { lb.classList.remove('open', 'zoomed', 'can-zoom'); window.__scrollLock.off(); }
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
  })();
