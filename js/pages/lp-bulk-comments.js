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
  
