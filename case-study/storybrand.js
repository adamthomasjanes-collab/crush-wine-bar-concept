(() => {
  const onReady = (fn) => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', fn, { once: true })
    : fn();

  onReady(() => {
    // The StoryBrand frame is an opening statement, not a numbered research
    // chapter. Keep the numbered narrative reserved for the visible nav.
    document.querySelector('.case-storybrand-frame .case-num')?.remove();

    const sections = [...document.querySelectorAll('.case-section')];
    const legacyOfferSections = sections.filter((section) => {
      const heading = section.querySelector('h2')?.textContent.trim();
      return heading === 'The middle option became the recommendation for a reason.'
        || heading === 'The offer had to survive delivery—not just look convincing.'
        || heading === 'The packages should add leverage—not withhold quality.';
    });
    if (!legacyOfferSections.length || document.querySelector('.case-production-choice')) return;

    const choice = document.createElement('section');
    choice.className = 'case-section alt case-production-choice';
    choice.innerHTML = '<div class="case-grid"><div><p class="eyebrow burgundy">Your production decision</p></div><div><h2>Two ways you can put the concept to work.</h2><p>Both choices deliver the finished Crush guest website. The choice is whether you want direct, controlled editing of the restaurant information that changes most often.</p><div class="case-cards case-cards--two"><article class="case-card"><span class="eyebrow burgundy">Recommended starting point · $2,500</span><h3>Finished guest website</h3><p>Launch the responsive Crush website, food and wine experiences, private-event path, supplied imagery, and refined handoff to the OpenTable booking process. This is a complete guest-facing website, not a reduced version.</p></article><article class="case-card"><span class="eyebrow burgundy">Optional operating model · $3,500</span><h3>Finished website + dashboard</h3><p>Add the controlled dashboard/CMS for routine food, wine, events, hours, homepage, and private-event updates. The additional investment gives your team control after launch—not a different level of guest design.</p></article></div><aside class="case-proof-note"><strong>The concept work is already complete.</strong> Your production investment begins with finishing, testing, launching, and—only in the larger choice—building the staff dashboard. The research and design direction are not billed retroactively.</aside></div></div>';
    document.getElementById('disclosure')?.before(choice);
    legacyOfferSections.forEach((section) => section.remove());

    // The navigation deliberately ends with Project context. The later Phase
    // notes are useful working history, but repeat the argument and turn the
    // client-facing case study into an unedited project log.
    let trailing = document.getElementById('disclosure')?.nextElementSibling;
    while (trailing) {
      const next = trailing.nextElementSibling;
      if (trailing.matches('.case-section, .case-system-proof')) trailing.remove();
      trailing = next;
    }
    document.querySelectorAll('.case-system-proof').forEach((section) => section.remove());
  });
})();
