  // Collapsed jump menu (same as the other product pages): the button names the
  // section you are in.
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

    const firstSection = targets.length ? (targets[0].el.closest('section') || targets[0].el) : null;
    function spy() {
      if (firstSection) {
        const rest = parseFloat(getComputedStyle(nav).top) || 84;
        nav.classList.toggle('is-visible', firstSection.getBoundingClientRect().top <= rest + 8);
      }
      let current = null;
      for (const t of targets) {
        if (t.el.getBoundingClientRect().top - 190 <= 0) current = t;
      }
      links.forEach(a => a.classList.toggle('active', current && a === current.a));
      label.textContent = current ? current.a.textContent : 'Jump to section';
    }
    window.addEventListener('scroll', () => {
      if (!list.classList.contains('open')) return;
      if (Math.abs(window.scrollY - openedAt) > 48) close();
    }, { passive: true });
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('resize', spy, { passive: true });
    spy();
  })();
