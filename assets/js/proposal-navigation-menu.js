(() => {
  'use strict';

  const nav = document.querySelector('.pm-nav');
  const button = nav?.querySelector('.pm-nav__toggle');
  const panel = nav?.querySelector('.pm-nav__panel');

  if (!nav || !button || !panel) return;

  const close = (restoreFocus = false) => {
    nav.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) button.focus();
  };

  button.addEventListener('click', event => {
    event.preventDefault();
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  const scrollToHashTarget = link => {
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#')) return false;

    const target = document.querySelector(href);
    if (!target) return false;

    close(false);

    // Resolve the destination after the dropdown has closed so the sticky
    // header height used for the offset is the actual resting height.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        // The dropdown panel animates closed, so nav.getBoundingClientRect().height
        // can still include the tall open panel for several frames. Use the resting
        // navigation bar's viewport bottom instead; that is the actual sticky offset
        // the destination must clear.
        const bar = nav.querySelector('.pm-nav__bar');
        const stickyBottom = Math.ceil(
          bar?.getBoundingClientRect().bottom ??
          nav.getBoundingClientRect().bottom
        );
        // #top is deliberately the body element. Its viewport rectangle does
        // not reliably represent document position after a page scroll, so it
        // needs an explicit zero destination rather than section-offset math.
        const desiredTop = href === '#top'
          ? 0
          : target.getBoundingClientRect().top +
            window.scrollY -
            stickyBottom -
            18;

        // Cancel any site-level smooth scroll already in flight. Explicit
        // instant behavior is needed here: changing CSS scroll-behavior after
        // a smooth scroll has begun does not interrupt that animation.
        window.scrollTo({ top: Math.max(0, desiredTop), behavior: 'instant' });

        if (window.location.hash !== href) {
          history.pushState(null, '', href);
        } else {
          history.replaceState(null, '', href);
        }

        // Keep keyboard/screen-reader destination semantics without forcing
        // another browser scroll.
        if (!target.hasAttribute('tabindex')) {
          target.setAttribute('tabindex', '-1');
          target.dataset.pmNavTemporaryTabindex = 'true';
        }
        target.focus({ preventScroll: true });
      });
    });

    return true;
  };

  panel.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', event => {
      if (scrollToHashTarget(link)) {
        event.preventDefault();
        return;
      }
      close(false);
    });
  });

  const pageTop = nav.querySelector('.pm-nav__page-top');
  pageTop?.addEventListener('click', event => {
    if (scrollToHashTarget(pageTop)) event.preventDefault();
  });

  document.addEventListener('pointerdown', event => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target)) {
      close(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      event.preventDefault();
      close(true);
    }
  });

  document.addEventListener('focusin', event => {
    document
      .querySelectorAll('[data-pm-nav-temporary-tabindex="true"]')
      .forEach(target => {
        if (target !== event.target) {
          target.removeAttribute('tabindex');
          delete target.dataset.pmNavTemporaryTabindex;
        }
      });
  });

  close(false);
})();
