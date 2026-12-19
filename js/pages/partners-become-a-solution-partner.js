  // ── Interactive tier comparison ──
  function setTier(tier, scroll) {
    document.querySelectorAll('.compare-table [data-col]').forEach(el => el.classList.toggle('col-active', el.dataset.col === tier));
    document.querySelectorAll('.compare-table thead th.tier-th').forEach(th => th.setAttribute('aria-pressed', th.dataset.col === tier));
    document.querySelectorAll('.tier-card[data-tier]').forEach(c => {
      const on = c.dataset.tier === tier;
      c.classList.toggle('selected', on);
      c.setAttribute('aria-pressed', on);
    });
    if (scroll) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const el = document.querySelector('.compare-scroll');
      if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }
  }
  function tierKey(e, tier) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); setTier(tier, true); }
  }
  // default: highlight the Strategic column
  setTier('strategic');
