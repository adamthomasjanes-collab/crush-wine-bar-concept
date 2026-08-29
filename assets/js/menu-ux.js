(() => {
  const sections = [...document.querySelectorAll('.menu-specials[id], .menu-list > .menu-section')];
  const rail = document.querySelector('.menu-jump--compact');
  const navLinks = [...document.querySelectorAll('.menu-jump--compact a, .menu-index a')];
  if (!sections.length || !rail) return;

  const header = document.getElementById('siteHeader');
  const compactLinks = [...rail.querySelectorAll('a')];
  let ticking = false;

  const offset = () => (header?.getBoundingClientRect().height || 70) + rail.getBoundingClientRect().height + 18;

  const setCurrent = (section) => {
    if (!section) return;
    navLinks.forEach(link => {
      const active = link.hash === `#${section.id}`;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    // Keep the current item visible in the horizontal rail on smaller screens.
    const current = compactLinks.find(link => link.hash === `#${section.id}`);
    if (current && rail.scrollWidth > rail.clientWidth) {
      const left = current.offsetLeft - (rail.clientWidth - current.offsetWidth) / 2;
      rail.scrollTo({left: Math.max(0, left), behavior: 'smooth'});
    }
  };

  const currentFromScroll = () => {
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
  }));

  window.addEventListener('scroll', sync, {passive:true});
  window.addEventListener('resize', sync, {passive:true});

  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target?.matches('.menu-specials[id], .menu-list > .menu-section')) {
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
