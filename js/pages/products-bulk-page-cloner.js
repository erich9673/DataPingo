  // Hero demo — the app's four steps, looped, one screen each:
  // search and select a page → name the copies → set the location → done.
  (function() {
    const bd = document.getElementById('bd');
    if (!bd) return;
    const $ = s => bd.querySelector(s), $$ = s => Array.from(bd.querySelectorAll(s));
    const steps = $$('.bd-step'), screens = $$('.bd-screen'), cursor = $('#bpcCursor');
    const search = $('#bdSearch'), query = $('#bdQuery'), pages = $$('#bdPages li'), target = $('#bdTarget');
    const fields = $$('#bdTitles .f'), texts = $$('#bdTitles .t'), next = $('#bdNext');
    const NAMES = texts.map(t => t.textContent);
    const rows = $$('#bdTitles li'), slider = $('#bdSlider'), knob = slider.querySelector('i');
    const DEFAULT = 3, TOTAL = NAMES.length; // the app opens at 3 copies
    const space = $('#bdSpace'), org = $('#bdOrg'), parent = $('#bdParent');
    const spaceVal = space.querySelector('.v'), parentVal = parent.querySelector('.v');
    const spaceItem = space.querySelector('li'), parentItem = parent.querySelector('li');
    const SPACE = spaceVal.textContent, PARENT = parentVal.textContent;
    const create = $('#bpcCreate'), createLabel = $('#bdBtn'), again = $('#bpcAgain'), links = $$('#bdLinks li');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Page names in parts, so a narrow demo drops whole words instead of cutting
    // the month off: "Monthly Performance Report - August 2026" can read
    // "Monthly Report - Aug 2026". The CSS decides which parts show.
    function label(name, len) {
      let left = len === undefined ? name.length : len;
      return name.split(/(Performance |Channel )|( - [A-Z][a-z]{2})([a-z]+)/).map((part, i) => {
        const text = (part || '').slice(0, left), cls = { 1: 'wd', 3: 'mo' }[i % 4];
        left -= text.length;
        return text && cls ? '<span class="' + cls + '">' + text + '</span>' : text;
      }).join('');
    }
    pages.concat(links).map(li => li.querySelector('em')).concat(parentItem)
      .forEach(el => { el.innerHTML = label(el.textContent); });

    let timers = [];
    const clr = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    // Show screen n; steps before it are done, n is in progress.
    function show(n) {
      screens.forEach((s, i) => s.classList.toggle('on', i === n));
      steps.forEach((s, i) => { s.classList.toggle('done', i < n); s.classList.toggle('on', i === n); });
    }
    const named = (k, n) => $$('.js-named').forEach(e => { e.textContent = k < n ? k + ' of ' + n + ' named' : n + ' copies, named'; });
    // Slider, counter and the number of title rows move together (range 1–25).
    function count(n) {
      $$('.js-count').forEach(e => { e.textContent = n; });
      slider.style.setProperty('--pos', (n - 1) / 24 * 100 + '%');
      rows.forEach((r, i) => r.classList.toggle('hid', i >= n));
    }
    const dest = v => $$('.js-dest').forEach(e => { e.textContent = v; });
    // Large screens enlarge the demo with CSS zoom (product-page.css). Positions are
    // measured on screen but set inside the demo, so divide by how much it grew.
    const grew = () => (bd.getBoundingClientRect().width / bd.offsetWidth) || 1;
    function cursorTo(el, fx, dy) {
      const k = grew();
      const a = bd.getBoundingClientRect(), b = el.getBoundingClientRect();
      cursor.classList.add('on');
      cursor.style.transform = 'translate(' + ((b.left - a.left + b.width * fx) / k) + 'px,' + ((b.top - a.top) / k + dy) + 'px)';
    }
    function tap() { cursor.classList.add('tap'); setTimeout(() => cursor.classList.remove('tap'), 140); }
    function press(el) { tap(); el.classList.add('pressed'); setTimeout(() => el.classList.remove('pressed'), 150); }

    // The filled-in Location screen: what the demo rests on without motion.
    function settle() {
      texts.forEach((t, i) => { t.innerHTML = label(NAMES[i]); });
      count(TOTAL); named(TOTAL, TOTAL);
      spaceVal.textContent = SPACE; parentVal.innerHTML = label(PARENT);
      org.classList.remove('hide');
      dest(SPACE + ' › ' + PARENT);
      next.classList.remove('off'); create.classList.remove('off');
      createLabel.textContent = 'Create 8 pages';
      cursor.classList.remove('on');
      show(2);
    }

    // Back to an untouched app, on the Source screen.
    function reset() {
      query.textContent = '';
      pages.forEach(p => p.classList.remove('out', 'sel'));
      texts.forEach(t => { t.textContent = ''; });
      [search, space, parent].concat(fields).forEach(el => el.classList.remove('focus', 'open'));
      [spaceItem, parentItem].forEach(li => li.classList.remove('hover'));
      count(DEFAULT); named(0, DEFAULT);
      spaceVal.textContent = ''; parentVal.textContent = '';
      org.classList.add('hide');
      dest('—');
      next.classList.add('off'); create.classList.add('off');
      createLabel.textContent = 'Create 8 pages';
      links.forEach(l => l.classList.remove('in'));
      cursor.classList.remove('on');
      show(0);
    }

    function play() {
      clr();
      if (reduce) { settle(); links.forEach(l => l.classList.add('in')); return; }
      reset();
      let t = 300;
      const PACE = 1.27; // one loop is about 16 seconds
      const step = (ms, fn) => { t += ms * PACE; at(t, fn); };

      // 1. Source: search, then Select.
      step(0, () => cursorTo(search, 0.3, 14));
      step(330, () => { tap(); search.classList.add('focus'); });
      const Q = 'report';
      for (let c = 1; c <= Q.length; c++) step(50, () => { query.textContent = Q.slice(0, c); });
      step(120, () => pages.forEach(p => { if (!p.dataset.q) p.classList.add('out'); }));
      step(300, () => cursorTo(target.querySelector('.sel-btn'), 0.6, 8));
      step(350, () => { tap(); target.classList.add('sel'); });
      step(250, () => show(1));

      // 2. Copies: drag the slider to 8, title every copy, Continue.
      step(300, () => cursorTo(knob, 0.5, 5));
      step(350, () => tap());
      for (let n = DEFAULT + 1; n <= TOTAL; n++) step(80, () => { count(n); named(0, n); cursorTo(knob, 0.5, 5); });
      step(250, () => cursorTo(fields[0], 0.45, 9));
      step(330, () => { tap(); fields[0].classList.add('focus'); });
      for (let c = 4; c < NAMES[0].length + 4; c += 4) step(30, () => { texts[0].innerHTML = label(NAMES[0], c); });
      step(0, () => named(1, TOTAL));
      NAMES.slice(1).forEach((name, i) => step(110, () => {
        fields.forEach(f => f.classList.remove('focus')); fields[i + 1].classList.add('focus');
        texts[i + 1].innerHTML = label(name); named(i + 2, TOTAL);
      }));
      step(150, () => { fields.forEach(f => f.classList.remove('focus')); next.classList.remove('off'); });
      step(150, () => cursorTo(next, 0.55, 14));
      step(350, () => press(next));
      step(180, () => show(2));

      // 3. Location: space, then where in it, then the parent page.
      step(350, () => cursorTo(space, 0.4, 14));
      step(330, () => { tap(); space.classList.add('focus', 'open'); });
      step(250, () => { cursorTo(spaceItem, 0.3, 10); spaceItem.classList.add('hover'); });
      step(320, () => {
        tap(); space.classList.remove('focus', 'open'); spaceVal.textContent = SPACE;
        org.classList.remove('hide'); dest(SPACE);
      });
      step(700, () => cursorTo(parent, 0.4, 14));
      step(330, () => { tap(); parent.classList.add('focus', 'open'); });
      step(250, () => { cursorTo(parentItem, 0.4, 10); parentItem.classList.add('hover'); });
      step(320, () => {
        tap(); parent.classList.remove('focus', 'open'); parentVal.innerHTML = label(PARENT);
        dest(SPACE + ' › ' + PARENT); create.classList.remove('off');
      });
      step(300, () => cursorTo(create, 0.55, 14));
      step(380, () => { press(create); createLabel.textContent = 'Creating…'; create.classList.add('off'); });

      // 4. Done: a link for every copy.
      step(600, () => { cursor.classList.remove('on'); show(3); });
      links.forEach(l => step(60, () => l.classList.add('in')));
      step(2600, play);
    }

    create.addEventListener('click', play);
    again.addEventListener('click', play);
    settle();
    if (reduce) play(); else { settle(); play(); }
  })();


  function toggleFaq(btn) {
    const answer = btn.nextElementSibling;
    const chevron = btn.querySelector('.faq-chevron');
    const isOpen = answer.style.display === 'block';
    answer.style.display = isOpen ? 'none' : 'block';
    chevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
    btn.setAttribute('aria-expanded', !isOpen);
  }

  // ── Pricing Calculator ──
  const calcState = {
    bpc:     { licenseType: 'standard', billingCycle: 'monthly' }
  };

  // Graduated bands, monthly USD per user — must stay in step with the pricing CSV
  // uploaded to the Marketplace, or the site and the listing quote different numbers.
  const PRICING_TIERS = {
    bpc: {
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

    const mktLink = 'https://marketplace.atlassian.com/apps/2754913942';
    const accentColor = 'var(--pp-acc)';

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

  function toggleFaq(btn) {
    const answer = btn.nextElementSibling;
    const isOpen = answer.style.display === 'block';
    answer.style.display = isOpen ? 'none' : 'block';
    btn.querySelector('.faq-chevron').style.transform = isOpen ? '' : 'rotate(-180deg)';
    btn.setAttribute('aria-expanded', !isOpen);
  }


  /* The users control is logarithmic, and the range input carries a POSITION
     (0-1000), never a user count. A linear 1-250000 track would spend about
     99% of its travel above 1,000 users, squeezing the 11-250 band that most
     sites actually sit in into a few pixels. On a log scale that band gets
     roughly a third of the track and the ceiling is still reachable. Values
     snap to a round step for the magnitude, so the readout stays legible. */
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

  // Init on load
  document.querySelectorAll('[data-calc-id]').forEach(card => {
    const id = card.dataset.calcId;
    if (document.getElementById(id + '-user-count')) recalcPricing(id);
  });

  // ── Interactive How It Works ──
  // Tab-driven only. No autoplay: it looped forever, and the hover pause
  // that was meant to stop it does nothing on touch devices.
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

  // ── How It Works theme toggle (light/dark preview) ──
  function setHiwTheme(theme) {
    document.querySelectorAll('.hiw-panel img').forEach(img => {
      const next = img.getAttribute('data-' + theme);
      if (next) img.src = next;
    });
    document.querySelectorAll('.hiw-theme-btn').forEach(btn => {
      const active = btn.dataset.theme === theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });
  }

  // ── Lightbox ──
  (function() {
    const lb = document.getElementById('hiw-lightbox');
    const lbImg = document.getElementById('hiw-lightbox-img');
    const lbFig = document.getElementById('hiw-lightbox-fig');
    const lbClose = document.getElementById('hiw-lightbox-close');

    function openLb() {
      if (lb.classList.contains('open')) return;
      lb.classList.add('open');
      // Only a capture can go to actual size; a drawn figure is vector and has
      // no actual size to go to, so it must not advertise the tap.
      lb.classList.toggle('can-zoom', !lbImg.hidden || matchMedia('(max-width: 700px)').matches);
      lb.classList.remove('zoomed');
      lbFig.scrollLeft = 0;
      window.__scrollLock.on();
      lbClose.focus();
    }

    // Clone so the live figure keeps its place on the page. The steps are
    // captures and the highlight figures are drawn SVG, so the overlay has to
    // hold either — it used to hold only an <img>, which is why the highlight
    // figures could not be opened at all.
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
    function showFigure(fig) {
      const vb = (fig.getAttribute('viewBox') || '0 0 920 413').trim().split(/\s+/);
      // Steps and highlight figures are not drawn to the same shape, so take
      // each figure's own ratio rather than hard-coding one.
      lbFig.style.setProperty('--fig-ar', (vb[2] || 920) + ' / ' + (vb[3] || 413));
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

    function showImage(img) {
      lbFig.hidden = true;
      lbFig.replaceChildren();
      lbImg.hidden = false;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.setAttribute('aria-label', img.alt || 'Screenshot fullscreen');
    }

    // Walkthrough — one <img> per panel whose src the theme toggle swaps, so the
    // active panel already holds the correct theme's capture.
    tapOnly(document.querySelector('.hiw-preview'), () => {
      const activeImg = document.querySelector('.hiw-panel.active img');
      if (!activeImg) return;
      showImage(activeImg);
      openLb();
    });

    // The highlight figures carry the same detail as a step and were the only
    // ones with no way in — which bites hardest on a phone, where the card
    // stacks and the drawing renders about a third of the size it was made at.
    document.querySelectorAll('.highlight-card-media.zoomable').forEach(media => {
      tapOnly(media, () => {
        // Direct child only — the Expand chip carries an icon <svg> of its own,
        // and it comes first in the frame.
        const fig = media.querySelector(':scope > svg');
        if (!fig) return;
        showFigure(fig);
        openLb();
      });
    });

    // Fitted -> actual size, entering at the top-left. Centring the stage sounds
    // fairer but lands mid-capture, which on a 3360px-wide screenshot of an app
    // is the empty gutter between the titles on the left and the status badges
    // on the right — measured as a blank screen on a 375px viewport. These are
    // interfaces, and an interface reads from its top-left corner, so start
    // where the stepper and the first rows are and let the reader pan on.
    // Phones: the drawings are fitted to the screen, so a second tap enlarges them too.
    tapOnly(lbFig, () => {
      if (matchMedia('(max-width: 700px)').matches && lb.classList.toggle('zoomed')) { lb.scrollLeft = 0; lb.scrollTop = 0; }
    });
    tapOnly(lbImg, () => {
      if (lb.classList.toggle('zoomed')) { lb.scrollLeft = 0; lb.scrollTop = 0; }
    });
    function closeLb() { lb.classList.remove('open', 'zoomed', 'can-zoom'); scrollLock.off(); }
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
  })();
