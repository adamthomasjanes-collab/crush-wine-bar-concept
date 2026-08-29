(() => {
  // The shared proposal navigation is initialized before this file and can
  // reorder its header. Keep the skip link first in the final live DOM.
  const skipLink = document.querySelector('.skip-link');
  if (skipLink) document.body.prepend(skipLink);

  const launchNote = document.querySelector('.timeline aside[class*="final"]');
  if (launchNote) launchNote.className = 'handoff-note';


  const heroCaption = document.querySelector('.hero figcaption');
  if (heroCaption) heroCaption.innerHTML = 'Wine, cocktails,<br>and dinner.<br>One connected story.';

  // The Proposal should preview the staff experience, then let the real
  // Dashboard do the demonstrating. A static capture is clearer than a
  // cramped non-functional mini interface on narrow presentation screens.
  const dashboardDemo = document.querySelector('.dashboard-demo');
  if (dashboardDemo) {
    const dashboardPreview = document.createElement('a');
    dashboardPreview.className = 'dashboard-preview';
    dashboardPreview.href = '../dashboard/';
    dashboardPreview.setAttribute('aria-label', 'Open the Crush Dashboard concept');
    dashboardPreview.innerHTML = '<img src="../assets/images/crush-dashboard-preview.png" alt="Preview of the Crush Dashboard overview showing staff content, menu, wine, hours, and private-event controls"><span>Open the working dashboard <b aria-hidden="true">→</b></span>';
    dashboardDemo.replaceWith(dashboardPreview);
  }
const ongoingCare = [...document.querySelectorAll('.module-card')].find((card) => card.querySelector('input')?.value === 'Three months of ongoing website care');
  const annualReview = [...document.querySelectorAll('.module-card')].find((card) => card.querySelector('input')?.value.includes('Annual accessibility'));
  if (annualReview) {
    const input = annualReview.querySelector('input');
    input.value = 'Annual accessibility & website health review';
    annualReview.querySelector('small').textContent = 'An annual check of accessibility, speed, forms, broken links, mobile behavior, and the technical issues most worth fixing.';
  }
  const capabilityCards = [...document.querySelectorAll('.approach .capability-grid article')];
  if (capabilityCards[0]) {
    capabilityCards[0].querySelector('p').textContent = 'Use strong photography and pacing so the site feels like Crush before it starts asking for clicks.';
  }
  if (capabilityCards[2]) capabilityCards[2].querySelector('span').textContent = '03 · Next step';
  if (capabilityCards[3]) {
    capabilityCards[3].querySelector('p').textContent = 'Put routine information in sensible places and leave Crush with clear instructions and control after launch.';
  }
  const weekTwo = document.querySelector('.timeline-grid article:nth-child(2) p');
  if (weekTwo) weekTwo.textContent = 'Approve the final look, how the information is organized, the available high-resolution image library, and the main ways guests will reserve, call, view the menu, or ask about an event.';
  const standingCards = [...document.querySelectorAll('.standing-grid article p')];
  if (standingCards[1]) standingCards[1].textContent = 'Private-event inquiries still arrive without the useful details Crush needs to respond well.';
  if (standingCards[2]) standingCards[2].textContent = 'Guests can still find the menu, phone number, directions, and reservations—but they have to piece those next steps together themselves.';
  const addImageBreak = (afterId, className, copy) => {
    const section = document.getElementById(afterId);
    if (!section || document.querySelector(`.${className}`)) return;
    const figure = document.createElement('figure');
    figure.className = `proposal-image-break ${className}`;
    figure.setAttribute('aria-label', 'Crush Wine Bar atmosphere');
    figure.innerHTML = `<p>${copy}</p>`;
    section.after(figure);
  };
  addImageBreak('transformation', 'proposal-image-break--bar', 'The room,<br>the wine,<br><em>the evening.</em>');
  addImageBreak('benefits', 'proposal-image-break--table', 'A clearer digital experience should still feel<br><em>like&nbsp;Crush.</em>');

  // A compact owner-facing identity moment: show the finished, usable system
  // before the proposal moves from the work itself into investment.
  const packagesSection = document.getElementById('packages');
  if (packagesSection && !document.querySelector('.identity-refinement')) {
    const identityRefinement = document.createElement('section');
    identityRefinement.className = 'section identity-refinement';
    identityRefinement.id = 'identity-refinement';
    identityRefinement.setAttribute('aria-labelledby', 'identity-refinement-title');
    identityRefinement.innerHTML = `
      <div class="identity-refinement__intro">
        <p class="eyebrow">Proposed identity refinement</p>
        <h2 id="identity-refinement-title"><span class="identity-refinement__title-line">Recognizable as <span>Crush.</span></span><em><span>More useful</span> <span>everywhere.</span></em></h2>
        <p>The familiar circular mark stays recognizable while gaining the clarity and flexibility a working hospitality system needs. This proposed refinement can carry consistently across the website, menus, wine lists, event materials, social graphics, signage, and future printed pieces.</p>
        <p class="identity-refinement__print-note">The same system gives managed print production a clear visual starting point when an approved piece moves from screen to table.</p>
      </div>
      <div class="identity-refinement__system" data-logo-browser>
        <figure class="identity-refinement__primary">
          <figcaption><span data-logo-kicker>Selected direction</span><strong data-logo-title>Selected SVG</strong><small data-logo-note>The refined direction used throughout this concept.</small></figcaption>
          <img data-logo-stage src="../assets/crush-logo-header.svg" alt="Selected Crush Wine Bar concept logo">
        </figure>
        <div class="identity-refinement__controls" aria-label="Logo exploration controls">
          <button type="button" data-logo-prev aria-label="Previous logo exploration">← Previous</button>
          <p><span data-logo-position>2</span> / 9</p>
          <button type="button" data-logo-next aria-label="Next logo exploration">Next →</button>
        </div>
        <div class="identity-refinement__logo-nav" role="list" aria-label="Choose a logo exploration">
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/crush-logo-before.webp" data-title="Earlier mark" data-kicker="Reference" data-note="The recognizable mark Crush already uses." aria-label="Show earlier Crush mark"><img src="../assets/images/crush-logo-before.webp" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/crush-logo-header.svg" data-title="Selected SVG" data-kicker="Selected direction" data-note="The refined direction used throughout this concept." aria-label="Show selected Crush concept logo" aria-current="true"><img src="../assets/crush-logo-header.svg" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -.png" data-title="Exploration 01" data-kicker="Identity exploration" data-note="An early direction considered during the logo study." aria-label="Show logo exploration 1"><img src="../assets/images/CRUSH WINE BAR LOGO -.png" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -2.png" data-title="Exploration 02" data-kicker="Identity exploration" data-note="A supporting variation considered during refinement." aria-label="Show logo exploration 2"><img src="../assets/images/CRUSH WINE BAR LOGO -2.png" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -3.png" data-title="Exploration 03" data-kicker="Identity exploration" data-note="A supporting variation considered during refinement." aria-label="Show logo exploration 3"><img src="../assets/images/CRUSH WINE BAR LOGO -3.png" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -4.png" data-title="Exploration 04" data-kicker="Identity exploration" data-note="A supporting variation considered during refinement." aria-label="Show logo exploration 4"><img src="../assets/images/CRUSH WINE BAR LOGO -4.png" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -5.png" data-title="Exploration 05" data-kicker="Identity exploration" data-note="A supporting variation considered during refinement." aria-label="Show logo exploration 5"><img src="../assets/images/CRUSH WINE BAR LOGO -5.png" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -6.png" data-title="Exploration 06" data-kicker="Identity exploration" data-note="A supporting variation tested on a lighter presentation." aria-label="Show logo exploration 6"><img src="../assets/images/CRUSH WINE BAR LOGO -6.png" alt=""></button>
          <button type="button" role="listitem" data-logo-choice data-src="../assets/images/CRUSH WINE BAR LOGO -7.png" data-title="Exploration 07" data-kicker="Identity exploration" data-note="A supporting variation tested on a darker presentation." aria-label="Show logo exploration 7"><img src="../assets/images/CRUSH WINE BAR LOGO -7.png" alt=""></button>
        </div>
      </div>`;
    packagesSection.before(identityRefinement);
  }

  const logoBrowser = document.querySelector('[data-logo-browser]');
  if (logoBrowser && !logoBrowser.dataset.ready) {
    logoBrowser.dataset.ready = 'true';
    const stage = logoBrowser.querySelector('[data-logo-stage]');
    const title = logoBrowser.querySelector('[data-logo-title]');
    const kicker = logoBrowser.querySelector('[data-logo-kicker]');
    const note = logoBrowser.querySelector('[data-logo-note]');
    const position = logoBrowser.querySelector('[data-logo-position]');
    const choices = [...logoBrowser.querySelectorAll('[data-logo-choice]')];
    let active = Math.max(0, choices.findIndex(button => button.getAttribute('aria-current') === 'true'));
    const showLogo = index => {
      active = (index + choices.length) % choices.length;
      const choice = choices[active];
      choices.forEach((button, i) => {
        if (i === active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      stage.src = choice.dataset.src;
      stage.alt = `${choice.dataset.title} — Crush Wine Bar logo study`;
      title.textContent = choice.dataset.title;
      kicker.textContent = choice.dataset.kicker;
      note.textContent = choice.dataset.note;
      position.textContent = String(active + 1);
    };
    choices.forEach((button, index) => button.addEventListener('click', () => showLogo(index)));
    logoBrowser.querySelector('[data-logo-prev]')?.addEventListener('click', () => showLogo(active - 1));
    logoBrowser.querySelector('[data-logo-next]')?.addEventListener('click', () => showLogo(active + 1));
    showLogo(active);
  }

  // The package area should make the first yes feel safe, specific, and
  // contained. These additions clarify included launch completion work without
  // presenting Growth, Signature, or future care as free Foundation scope.
  if (packagesSection && !packagesSection.querySelector('.package-reassurance')) {
    const packageLead = packagesSection.querySelector('.section-lead');
    const packageGrid = packagesSection.querySelector('.package-grid');
    const terms = packagesSection.querySelector('.crush-terms');
    const reassurance = document.createElement('aside');
    reassurance.className = 'package-reassurance';
    reassurance.innerHTML = '<strong>This is a working foundation, not an open-ended commitment.</strong><p>Scope, responsibilities, approvals, outside costs, and any later work are confirmed in writing before they begin. The first launch is designed to give Crush a useful system without requiring an unnecessary reinvention.</p>';
    packageLead?.after(reassurance);

    const extras = document.createElement('aside');
    extras.className = 'foundation-launch-extras';
    extras.innerHTML = `
      <p class="eyebrow">A few extras, on me</p>
      <h3>The little things that make launch easier.</h3>
      <div class="foundation-launch-extras__grid">
        <p><strong>Ready for guests</strong>QR codes for the menu, reservations, and private events. Three Crush-branded launch graphics, plus the small details that make shared links, browser tabs, and saved shortcuts look finished.</p>
        <p><strong>Ready for the team</strong>A simple staff cheat sheet, an easy-to-change <em>Tonight at Crush</em> message, and I’ll personally help set up the first special reservation night so nobody has to figure it out alone.</p>
        <p><strong>And I’ll stick around</strong>I’ll handle launch fixes and small agreed adjustments for 14 days. Then we’ll check in at 30 days, look at what guests are actually using, and I’ll make one small seasonal or homepage refresh.</p>
      </div>
      <p class="foundation-launch-extras__boundary">All included with Foundation. No extra charge.</p>`;
    if (packageGrid && terms) packageGrid.after(extras); else terms?.before(extras);
  }

  const eventsSection = document.getElementById('events');
  if (eventsSection && !eventsSection.querySelector('.private-event-value')) {
    const eventValue = document.createElement('aside');
    eventValue.className = 'private-event-value';
    eventValue.innerHTML = '<p class="eyebrow">A clearer first response</p><strong>Private events should begin with useful details, not a generic contact message.</strong><p>Date, approximate guest count, event type, contact information, and notes create a calmer first handoff for both the guest and the Crush team.</p>';
    eventsSection.querySelector('.section-lead')?.after(eventValue);
  }
const operationsSection = document.getElementById('success');
  if (operationsSection && !operationsSection.querySelector('.operations-launch-note')) {
    const launchNote = document.createElement('aside');
    launchNote.className = 'operations-launch-note';
    launchNote.innerHTML = '<strong>The website should quietly do work for Crush.</strong><p>One familiar Settings sheet can control an optional <em>Tonight at Crush</em> message without editing website code. It can also define one special reservation night with its own date, booking window, seating times, capacity, final seating, and manual close—without changing the normal reservation rules.</p><p class="operations-launch-note__scope">This is an included first setup, not a multi-event scheduling platform. The direct reservation module, Sheets and Calendar workflow, confirmation and reminder emails, a cancellation link, and the larger-party route are part of the working concept; the settings workflow is ready to deploy with the same system.</p>';
    operationsSection.querySelector('.operations-flow')?.after(launchNote);
  }

  const transformation = document.getElementById('transformation');
  if (transformation && !transformation.querySelector('.crush-does-not-need-reinvention')) {
    const statement = document.createElement('p');
    statement.className = 'crush-does-not-need-reinvention';
    statement.textContent = 'Crush does not need to be reinvented. The work is to make its existing food, wine, Kitchenbar, private gatherings, and room easier to understand, choose, and return to.';
    transformation.querySelector('.section-lead')?.after(statement);
  }

  const scopeSection = document.getElementById('scope');
  if (scopeSection && !scopeSection.querySelector('.launch-reassurance')) {
    const reassurance = document.createElement('aside');
    reassurance.className = 'launch-reassurance';
    reassurance.innerHTML = '<strong>Launch should feel supervised, not abrupt.</strong><p>Before launch, the important guest paths are tested together. The included 14-day window is for launch corrections and approved small adjustments. The separate 30-day check-in confirms that the first real-world signals and one defined refresh are reviewed after the site is in use.</p>';
    scopeSection.querySelector('.scope-promise')?.after(reassurance);
  }

  // Optional future work and the cost-of-inaction proof remain available, but
  // no longer interrupt the route from package choice to the next step.
  const makeReferenceDisclosure = (section, className, label, description) => {
    if (!section || section.querySelector(`:scope > details.${className}`)) return;
    section.classList.add('section--reference');
    const details = document.createElement('details');
    details.className = className;
    const summary = document.createElement('summary');
    summary.innerHTML = `<span>${label}</span><strong>${description}</strong>`;
    const content = document.createElement('div');
    content.className = `${className}__content`;
    [...section.childNodes].forEach(node => content.append(node));
    details.append(summary, content);
    section.append(details);
  };
  const futureSection = document.getElementById('future-options');
  const whyAdamSection = document.getElementById('why-adam');
  const faqSection = document.getElementById('faq');
  if (futureSection && faqSection && futureSection.compareDocumentPosition(faqSection) & Node.DOCUMENT_POSITION_FOLLOWING) {
    faqSection.after(futureSection);
  }
  makeReferenceDisclosure(futureSection, 'proposal-reference-disclosure', 'Future options +', 'Available later, when they help.');
  makeReferenceDisclosure(document.getElementById('standing-still'), 'proposal-reference-disclosure', 'If nothing changes +', 'The opportunity is already clear.');

  // Identity proof is valuable reference material, not a prerequisite for
  // understanding the investment. Keep it beside the existing optional
  // behind-the-concept route after the commercial decision.
  const identitySection = document.getElementById('identity-refinement');
  const behindConcept = document.querySelector('.behind-link');
  if (identitySection && behindConcept && !identitySection.closest('.identity-reference-disclosure')) {
    const details = document.createElement('details');
    details.className = 'identity-reference-disclosure';
    details.innerHTML = '<summary><span>Visual direction studies +</span><strong>See the thinking behind the refined Crush identity.</strong></summary>';
    details.append(identitySection);
    behindConcept.after(details);
  }

  // Confidence content follows the commercial chapter, after its essential
  // boundaries, rather than competing with packages or operational proof.
  document.getElementById('service-model')?.classList.add('section--supporting');
  document.getElementById('benefits')?.classList.add('section--supporting');
  eventsSection?.classList.add('section--supporting');
  whyAdamSection?.classList.add('section--confidence');
  faqSection?.classList.add('section--reference');
  document.getElementById('package-builder')?.classList.add('package-builder--secondary');

  // Printed-material design and production are now handled in the single combined section in the HTML.
  const $ = selector => document.querySelector(selector);
  const proposalLinks = document.querySelector('.pm-nav__links[aria-label="Proposal sections"]');
  if (proposalLinks) {
    const addLink = (number, label, href) => {
      if (!proposalLinks.querySelector(`[href="${href}"]`)) {
        const link = document.createElement('a');
        link.href = href; link.dataset.sectionLink = ''; link.dataset.label = label;
        link.innerHTML = `<span>${number}</span>${label}`;
        proposalLinks.append(link);
      }
    };
    // Success is already present in the shortened owner navigation.
    // Cost-of-inaction stays available in-page but is intentionally omitted from the short decision navigation.
  }
  const cards = [...document.querySelectorAll('.package-card')];
  const packageGrid = document.querySelector('.package-grid');
  const packagePrices = {Foundation:'$4,500',Growth:'$7,500',Signature:'$11,500'};
  const packageName = value => (value || '').split('·')[0].trim();
  const selectionControl = card => card.querySelector('.package-card__action');
  if (packageGrid) {
    packageGrid.setAttribute('role', 'radiogroup');
    packageGrid.setAttribute('aria-label', 'Choose a starting package');
  }
  cards.forEach((card,index) => {
    const button = card.querySelector('button');
    const name = packageName(card.querySelector('span')?.textContent);
    if (!button || !name) return;
    const control = document.createElement('span');
    control.className = 'package-card__action';
    control.dataset.package = name;
    control.dataset.price = packagePrices[name] || card.querySelector('strong')?.textContent.trim() || '';
    button.replaceWith(control);

    const nextStep = document.createElement('a');
    nextStep.className = 'package-card__next-step';
    nextStep.href = '#readiness';
    nextStep.innerHTML = '<span class="package-card__selected-label">Package selected</span><strong>Start a conversation <span aria-hidden="true">→</span></strong>';
    nextStep.setAttribute('aria-label', `Start a conversation about the ${name} package`);
    nextStep.addEventListener('click', event => {
      event.stopPropagation();
      choose(card);
      requestAnimationFrame(() => {
        document.getElementById('readiness')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
        setTimeout(() => subject?.focus({preventScroll:true}), 450);
      });
    });
    card.append(nextStep);

    const selected = index === 1;
    card.classList.toggle('is-selected', selected);
control.textContent = selected ? 'Selected' : `Select ${name.toLowerCase()}`;
  });
  const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
  const summary = $('#selection-name'), select = $('#package-select'), subject = $('#conversation-subject'), outcome = $('#outcome-select'), notes = $('#conversation-notes'), email = $('#email-draft'), custom = $('#custom-selection');
  const builder = $('#package-builder'), toggle = $('#builder-toggle'), base = $('#builder-base'), total = $('#builder-total'), advice = $('#builder-advice'), moduleGuidance = $('#builder-module-guidance');
  const modules = [...document.querySelectorAll('.module-card')];
  const selectedModules = new Set();
  function checked(){return modules.map(card=>card.querySelector('input')).filter(input=>input.checked&&!input.disabled)}
  function draft(){if(!email)return;const body=['Hello Adam,','',`The package closest to our needs: ${select?.value||'Foundation'}`,`Custom combination considered: ${custom?.value||'Foundation · $4,500'}`,`Our primary outcome: ${outcome?.value||''}`,'','What you should know before we talk:',notes?.value.trim()||'Not provided yet.','','Please contact us to discuss next steps.'].join('\n');email.href=`mailto:AdamThomasJanes@gmail.com?subject=${encodeURIComponent(subject?.value||'Crush Wine Bar — proposal discussion')}&body=${encodeURIComponent(body)}`}
  function update(){
    if(!base)return;
    const choice=base.selectedOptions[0], name=choice.value, price=Number(choice.dataset.price);
    for(const card of modules){
      const input=card.querySelector('input');
      const included=(card.dataset.included||'').split('|').includes(name);
      card.classList.toggle('is-included',included);
      card.hidden=included;
      input.disabled=included;
      if(included) input.checked=false; else input.checked=selectedModules.has(input.value);
      const val=input.dataset.priceMin?`Usually +${money(+input.dataset.priceMin)}–${money(+input.dataset.priceMax)}`:`+${money(+input.dataset.price)}`;
      card.querySelector('[data-module-price]').textContent=val;
    }
    if(moduleGuidance)moduleGuidance.textContent=name==='Foundation'?'Foundation can be expanded with guest-acquisition, event, campaign, or specialized production support.':name==='Growth'?'Growth already includes the primary acquisition, event, local-search, connected-content, and marketing-email modules. Add only campaign, care, or specialized production support that serves a real need.':'Signature already includes Crush’s primary website, guest-acquisition, event, reputation, campaign, and 90-day support system. Add only specialized production or additional ongoing support when it is useful.';
    const items=checked(),min=price+items.reduce((n,i)=>n+ +(i.dataset.priceMin||i.dataset.price||0),0),max=price+items.reduce((n,i)=>n+ +(i.dataset.priceMax||i.dataset.price||0),0),estimate=min===max?money(min):`${money(min)}–${money(max)}`;
    if(total)total.textContent=estimate;
    if(custom)custom.value=`${name} · estimated ${estimate} · ${items.length?items.map(i=>i.value).join('; '):'no optional modules selected'}`;
    if(advice)advice.textContent=items.some(i=>i.dataset.range)?'This estimate includes variable-scope work. Exact pricing is confirmed after approved systems, access, third-party costs, and deliverables are known.':name==='Foundation'?'Foundation provides the essential guest journey, strong use of supplied high-resolution imagery, a clear path into Crush’s existing OpenTable workflow, menu access, conversion paths, accessibility foundations, and owner handoff.':name==='Growth'?'Growth adds connected publishing, private-event sales support, local search, asset preparation, and coordinated launch communication.':'Signature adds the 90-day campaign, reputation, care, and optimization layer on top of Growth.';
    draft();
  }
  function choose(card){const control=selectionControl(card),pkg=control?.dataset.package||card.querySelector('span')?.textContent.trim(),price=control?.dataset.price||card.querySelector('strong')?.textContent.trim();if(!pkg)return;cards.forEach(item=>{const itemControl=selectionControl(item);const active=item===card;item.classList.toggle('is-selected',active);
if(itemControl)itemControl.textContent=active?'Selected':`Select ${itemControl.dataset.package?.toLowerCase()||'package'}`});if(summary)summary.textContent=`${pkg} · ${price}`;if(select)select.value=pkg;if(base)base.value=pkg;if(subject)subject.value=`Crush Wine Bar — ${pkg} discussion`;update()}
  cards.forEach(card=>{
    card.addEventListener('click',()=>choose(card));
    card.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();choose(card)}
    });
  });
  $('#selection-contact')?.addEventListener('click',()=>requestAnimationFrame(()=>subject?.focus({preventScroll:true})));
  toggle?.addEventListener('click',()=>{const open=builder.hidden;builder.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close Builder':'Build a Package';if(open)update()});
  base?.addEventListener('change',()=>{selectedModules.clear();modules.forEach(card=>{const input=card.querySelector('input');if(input)input.checked=false});update()});
  modules.forEach(card=>card.querySelector('input')?.addEventListener('change',event=>{const input=event.currentTarget;if(input.checked)selectedModules.add(input.value);else selectedModules.delete(input.value);update()}));
  select?.addEventListener('change',()=>{const card=cards.find(item=>(selectionControl(item)?.dataset.package||'')===select.value);if(card)choose(card);else draft()});
  [subject,outcome,notes].forEach(input=>input?.addEventListener('input',draft));
  $('#builder-contact')?.addEventListener('click',()=>requestAnimationFrame(()=>subject?.focus({preventScroll:true})));
  $('#print-proposal')?.addEventListener('click',()=>window.print());
  update();draft();

  const logoExplorer = document.querySelector('[data-logo-explorer]');
  if(logoExplorer){
    const logoTabs=[...logoExplorer.querySelectorAll('[role="tab"]')];
    const logoImage=logoExplorer.querySelector('#logo-explorer-image');
    const logoKicker=logoExplorer.querySelector('#logo-explorer-kicker');
    const logoTitle=logoExplorer.querySelector('#logo-explorer-title');
    const logoNote=logoExplorer.querySelector('#logo-explorer-note');
    let logoIndex=Math.max(0,logoTabs.findIndex(tab=>tab.classList.contains('is-active')));
    function showLogo(index,focus=false){
      logoIndex=(index+logoTabs.length)%logoTabs.length;
      logoTabs.forEach((tab,i)=>{
        const active=i===logoIndex;
        tab.classList.toggle('is-active',active);
        tab.setAttribute('aria-selected',String(active));
        tab.tabIndex=active?0:-1;
      });
      const tab=logoTabs[logoIndex];
      logoImage.src=tab.dataset.logoSrc;
      logoImage.alt=tab.dataset.logoAlt;
      logoKicker.textContent=tab.dataset.logoKicker;
      logoTitle.textContent=tab.dataset.logoTitle;
      logoNote.textContent=tab.dataset.logoNote;
      if(focus)tab.focus();
    }
    logoTabs.forEach((tab,i)=>{
      tab.addEventListener('click',()=>showLogo(i));
      tab.addEventListener('keydown',event=>{
        if(event.key==='ArrowRight'||event.key==='ArrowDown'){event.preventDefault();showLogo(i+1,true)}
        if(event.key==='ArrowLeft'||event.key==='ArrowUp'){event.preventDefault();showLogo(i-1,true)}
        if(event.key==='Home'){event.preventDefault();showLogo(0,true)}
        if(event.key==='End'){event.preventDefault();showLogo(logoTabs.length-1,true)}
      });
    });
    logoExplorer.querySelector('[data-logo-prev]')?.addEventListener('click',()=>showLogo(logoIndex-1));
    logoExplorer.querySelector('[data-logo-next]')?.addEventListener('click',()=>showLogo(logoIndex+1));
    showLogo(logoIndex);
  }

})();


