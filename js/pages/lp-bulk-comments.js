  // Hero demo — the app's own screens, looped. Opens on the ready-to-post frame,
  // then replays: write IT-88's reply and note, PROJ-101's comment and IT-89's
  // reply; Set status for all; Post; the confirmation; the results.
  (function() {
    const cd = document.getElementById('cd');
    if (!cd) return;
    const $ = (id) => cd.querySelector('#' + id);
    const cards = Array.from(cd.querySelectorAll('#cdList .cd-card'));
    const fields = cards.map(c => Array.from(c.querySelectorAll('.cd-f')));
    const dots = Array.from(cd.querySelectorAll('#cdStrip i'));
    const rows = Array.from(cd.querySelectorAll('#cdRows li'));
    const all = $('cdAll'), pick = $('cdPick'), go = $('cdGo');
    const stat = $('cdStat'), post = $('cdPost'), postLabel = $('cdPostLabel'), cursor = $('cdCursor');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Which cards the two Jira issues are: the one on screen and the one below it.
    const STORY = 1;

    let timers = [];
    const clr = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    function cursorTo(el, dx, dy) {
      const a = cd.getBoundingClientRect(), b = el.getBoundingClientRect();
      cursor.classList.add('on');
      cursor.style.transform = 'translate(' + (b.left - a.left + dx) + 'px,' + (b.top - a.top + dy) + 'px)';
    }
    function tap() { cursor.classList.add('tap'); setTimeout(() => cursor.classList.remove('tap'), 140); }
    function ready(i, on) { if (dots[i]) dots[i].classList.toggle('ready', on); if (cards[i]) cards[i].classList.toggle('ready', on); }
    function current(i) { dots.forEach((d, k) => d.classList.toggle('cur', k === i)); cards.forEach((c, k) => c.classList.toggle('act', k === i)); }
    // The app's own footer wording: only what is there, counted by kind.
    function foot(replies, notes, comments, moves) {
      const n = (c, one, many) => c ? [c + ' ' + (c === 1 ? one : many)] : [];
      stat.textContent = [].concat(n(replies, 'reply to a customer', 'replies to customers'), n(notes, 'internal note', 'internal notes'),
        n(comments, 'comment', 'comments'), n(moves, 'status change', 'status changes')).join(', ');
      const t = replies + notes + comments;
      postLabel.textContent = 'Post ' + t + (t === 1 ? ' comment' : ' comments');
    }
    function reset() {
      cd.classList.remove('is-done', 'ask', 'menu');
      all.classList.remove('on'); pick.classList.remove('hot'); post.classList.remove('pressed'); go.classList.remove('pressed');
      fields.flat().forEach(f => f.classList.remove('focus'));
      rows.forEach(r => r.classList.remove('in'));
      cursor.classList.remove('on');
    }

    function settle() {
      reset();
      fields.flat().forEach(f => { const t = f.querySelector('.cd-t'); t.textContent = t.dataset.c; });
      dots.forEach((d, i) => ready(i, true));
      cards[STORY].classList.add('moved');
      current(0);
      foot(3, 1, 2, 2);
    }

    function write(f, t) {
      const el = f.querySelector('.cd-t'), text = el.dataset.c;
      at(t, () => cursorTo(f, 96, 9));
      t += 340;
      at(t, () => { tap(); fields.flat().forEach(x => x.classList.remove('focus')); f.classList.add('focus'); });
      for (let c = 1; c <= text.length; c++) at(t + c * 14, () => { el.textContent = text.slice(0, c); });
      return t + text.length * 14 + 180;
    }

    function play() {
      clr(); reset();
      if (reduce) { settle(); return; }
      fields.flat().forEach(f => { f.querySelector('.cd-t').textContent = ''; });
      // The two below the fold are already written.
      dots.forEach((d, i) => ready(i, i >= cards.length));
      cards[STORY].classList.remove('moved');
      current(0);
      foot(1, 0, 1, 0);

      let t = 450;
      // IT-88: a reply, then the internal note.
      t = write(fields[0][0], t); at(t - 100, () => { ready(0, true); foot(2, 0, 1, 0); });
      t = write(fields[0][1], t); at(t - 100, () => foot(2, 1, 1, 0));
      t += 200;
      // PROJ-101: a comment.
      at(t + 340, () => current(1));
      t = write(fields[1][0], t); at(t - 100, () => { ready(1, true); foot(2, 1, 2, 0); });
      t += 200;
      // IT-89: a reply.
      at(t + 340, () => current(2));
      t = write(fields[2][0], t); at(t - 100, () => { ready(2, true); foot(3, 1, 2, 0); });
      t += 250;

      // One status for every issue that can take it.
      at(t, () => cursorTo(all, 40, 9));
      t += 520;
      at(t, () => { tap(); all.classList.add('on'); cd.classList.add('menu'); });
      t += 500;
      at(t, () => cursorTo(pick, 60, 7));
      t += 480;
      at(t, () => pick.classList.add('hot'));
      t += 380;
      at(t, () => { tap(); cd.classList.remove('menu'); all.classList.remove('on'); cards[STORY].classList.add('moved'); foot(3, 1, 2, 2); });
      t += 900;

      // Post, confirm who is emailed, then the results.
      at(t, () => cursorTo(post, 30, 12));
      t += 540;
      at(t, () => { tap(); post.classList.add('pressed'); });
      at(t + 160, () => { post.classList.remove('pressed'); cd.classList.add('ask'); });
      t += 1100;
      at(t, () => cursorTo(go, 40, 9));
      t += 900;
      at(t, () => { tap(); go.classList.add('pressed'); });
      t += 180;
      at(t, () => { cd.classList.remove('ask'); cursor.classList.remove('on'); cd.classList.add('is-done'); postLabel.textContent = 'Done'; });
      rows.forEach((r, k) => at(t + 250 + k * 140, () => r.classList.add('in')));
      at(t + 5200, play);
    }

    post.addEventListener('click', play);
    settle();
    if (!reduce) setTimeout(play, 2600);
  })();
  
