  // Collapsed jump menu. The button names whichever section you are in, so the
  // control doubles as a position indicator without occupying a full-width bar.
  (function () {
    const nav = document.querySelector('.prod-nav');
    if (!nav) return;
    const btn = document.getElementById('prodNavToggle');
    const list = document.getElementById('prodNavList');
    const label = document.getElementById('prodNavCurrent');
    const links = [...list.querySelectorAll('a')];
    const targets = links
      .map(a => ({ a, el: document.getElementById(a.getAttribute('href').slice(1)) }))
      .filter(t => t.el);

    let openedAt = 0;
    const close = () => { list.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    const open  = () => { list.classList.add('open');    btn.setAttribute('aria-expanded', 'true'); openedAt = window.scrollY; };

    btn.addEventListener('click', e => {
      e.stopPropagation();
      list.classList.contains('open') ? close() : open();
    });
    links.forEach(a => a.addEventListener('click', close));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && list.classList.contains('open')) { close(); btn.focus(); }
    });

    // The menu is position:fixed now, so it needs to be told when to appear.
    // Threshold: the first section reaching the menu's own resting place —
    // the same moment the sticky version used to slide into view.
    const firstSection = targets.length ? (targets[0].el.closest('section') || targets[0].el) : null;

    function spy() {
      if (firstSection) {
        const rest = parseFloat(getComputedStyle(nav).top) || 84;
        nav.classList.toggle('is-visible', firstSection.getBoundingClientRect().top <= rest + 8);
      }
      let current = null;
      for (const t of targets) {
        // 190 tracks the 176/178px scroll-margin: a section counts as current
        // once its heading reaches where an anchor jump parks it, so the label
        // matches the section you just jumped to rather than the one above it.
        if (t.el.getBoundingClientRect().top - 190 <= 0) current = t;
      }
      links.forEach(a => a.classList.toggle('active', current && a === current.a));
      label.textContent = current ? current.a.textContent : 'Jump to section';
    }
    /* An open menu used to stay parked over the middle of the screen while the
       page scrolled away underneath it. Closing on a 48px threshold rather than
       any scroll at all, so a momentum drift on iOS does not snap it shut the
       instant it opens. */
    window.addEventListener('scroll', () => {
      if (!list.classList.contains('open')) return;
      if (Math.abs(window.scrollY - openedAt) > 48) close();
    }, { passive: true });
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('resize', spy, { passive: true });
    spy();
  })();
  
