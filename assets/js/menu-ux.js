(() => {
  const sections = [...document.querySelectorAll('.menu-specials[id]:not([hidden]), .menu-list > .menu-section')];
  const rail = document.querySelector('.menu-jump--compact');
  const navLinks = [...document.querySelectorAll('.menu-jump--compact a, .menu-index a')];
  if (!sections.length || !rail) return;

  const header = document.getElementById('siteHeader');
  const compactLinks = [...rail.querySelectorAll('a')];
  const toggle = rail.querySelector('.menu-jump__toggle');
  const panel = rail.querySelector('.menu-jump__panel');
  const currentLabel = rail.querySelector('.menu-jump__current strong');
  const categorySelect = rail.querySelector('.menu-jump__select select');
  const compactCategoryLabels = window.matchMedia('(max-width: 640px)');
  let ticking = false;
  let hashSelectionUntil = 0;

  const closeMenu = ({ restoreFocus = false } = {}) => {
    if (!toggle) return;
    rail.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) toggle.focus();
  };

  toggle?.addEventListener('click', () => {
    const open = !rail.classList.contains('is-open');
    rail.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && rail.classList.contains('is-open')) closeMenu({ restoreFocus: true });
  });

  document.addEventListener('click', event => {
    if (rail.classList.contains('is-open') && !rail.contains(event.target)) closeMenu();
  });

  const offset = () => (header?.getBoundingClientRect().height || 70) + rail.getBoundingClientRect().height + 18;

  const setCurrent = (section) => {
    if (!section) return;
    navLinks.forEach(link => {
      const active = link.hash === `#${section.id}`;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const current = compactLinks.find(link => link.hash === `#${section.id}`);
    if (current && currentLabel) currentLabel.textContent = current.textContent.trim();
    if (categorySelect) categorySelect.value = `#${section.id}`;
  };

  const syncCategoryLabels = () => {
    if (!categorySelect) return;
    for (const option of categorySelect.options) {
      option.textContent = compactCategoryLabels.matches
        ? option.dataset.compactLabel || option.textContent
        : option.dataset.fullLabel || option.textContent;
    }
  };

  const currentFromScroll = () => {
    if (performance.now() < hashSelectionUntil) return;
    const readingLine = offset() + 8;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= readingLine) current = section;
      else break;
    }
    setCurrent(current);
  };

  const sync = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      currentFromScroll();
      ticking = false;
    });
  };

  navLinks.forEach(link => link.addEventListener('click', event => {
    const target = document.querySelector(link.hash);
    if (!target?.matches('.menu-specials[id], .menu-list > .menu-section')) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - offset();
    window.scrollTo({top: Math.max(0, top), behavior: 'smooth'});
    history.replaceState(null, '', link.hash);
    setCurrent(target);
    if (panel?.contains(link)) closeMenu();
  }));

  categorySelect?.addEventListener('change', () => {
    const target = document.querySelector(categorySelect.value);
    if (!target?.matches('.menu-specials[id], .menu-list > .menu-section')) return;
    const top = target.getBoundingClientRect().top + window.scrollY - offset();
    window.scrollTo({top: Math.max(0, top), behavior: 'smooth'});
    history.replaceState(null, '', categorySelect.value);
    setCurrent(target);
  });

  window.addEventListener('scroll', sync, {passive:true});
  window.addEventListener('resize', sync, {passive:true});
  compactCategoryLabels.addEventListener('change', syncCategoryLabels);
  syncCategoryLabels();

  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target?.matches('.menu-specials[id], .menu-list > .menu-section')) {
      hashSelectionUntil = performance.now() + 1200;
      setCurrent(target);
      requestAnimationFrame(() => {
        const top = target.getBoundingClientRect().top + window.scrollY - offset();
        window.scrollTo({top: Math.max(0, top), behavior: 'auto'});
        setCurrent(target);
      });
    } else {
      currentFromScroll();
    }
  } else {
    currentFromScroll();
  }
})();
