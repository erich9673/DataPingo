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
    function cursorTo(el, fx, dy) {
      const a = bd.getBoundingClientRect(), b = el.getBoundingClientRect();
      cursor.classList.add('on');
      cursor.style.transform = 'translate(' + (b.left - a.left + b.width * fx) + 'px,' + (b.top - a.top + dy) + 'px)';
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
    if (reduce) play(); else { settle(); play(); }
  })();
  
