import { applyInAppTextCorrection } from './in-app-text.js';

const query = new URLSearchParams(location.search);
const diagnostic = query.get('qa') === 'type';
if (!(diagnostic && query.get('text') === 'original')) applyInAppTextCorrection();

if (document.documentElement.dataset.inAppText === 'design') {
  const footer = document.querySelector('footer');
  if (footer) {
    const link = document.createElement('a');
    link.href = '?text=device' + location.hash;
    link.textContent = 'Use device text size';
    footer.append(link);
  }
}

if (diagnostic) {
  const probe = document.createElement('script');
  probe.src = new URL('./type-probe.js', import.meta.url).href;
  probe.dataset.qaTargets = 'main h1; #first-pour .first-pour__details p, .menu-intro__copy p, .dinner-details .demo-note; .crush-nav__dock; #booking; .menu-items article strong; main img';
  probe.dataset.qaRootFlags = 'data-in-app-text; data-in-app-text-method';
  probe.dataset.qaCssVars = '--in-app-original-scale';
  document.head.append(probe);
}
