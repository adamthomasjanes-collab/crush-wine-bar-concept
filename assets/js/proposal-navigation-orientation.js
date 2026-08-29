(() => {
  'use strict';

  const nav = document.querySelector('.pm-nav');
  const current = nav?.querySelector('.pm-nav__section strong');
  const links = [...document.querySelectorAll('.pm-nav [data-section-link]')];

  if (!nav || !current || !links.length) return;

  const stops = links
    .map(link => ({
      link,
      target: document.querySelector(link.getAttribute('href'))
    }))
    .filter(item => item.target);

  if (!stops.length) return;

  let frame = 0;

  const update = () => {
    frame = 0;
    const marker = nav.getBoundingClientRect().height + 40;
    let active = stops[0];

    for (const stop of stops) {
      if (stop.target.getBoundingClientRect().top <= marker) active = stop;
    }

    stops.forEach(stop => {
      if (stop === active) stop.link.setAttribute('aria-current', 'location');
      else stop.link.removeAttribute('aria-current');
    });

    current.textContent =
      active.link.dataset.label ||
      active.link.textContent.replace(/^\s*\d+\s*/, '').trim();
  };

  const requestUpdate = () => {
    if (frame) return;
    frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('pageshow', requestUpdate);
})();
