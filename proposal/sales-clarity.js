(() => {
  const onReady = (fn) => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', fn, { once: true })
    : fn();
  const text = (selector, value) => {
    const element = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (element) element.textContent = value;
    return element;
  };
  const html = (element, value) => { if (element) element.innerHTML = value; return element; };
  const packageCard = (name) => [...document.querySelectorAll('.package-card')]
    .find((card) => card.querySelector(':scope > span')?.textContent.trim() === name);

  const addSummary = (card, meaning, bestFor) => {
    if (!card || card.querySelector('.package-plain-summary')) return;
    const summary = document.createElement('div');
    summary.className = 'package-plain-summary';
    summary.innerHTML = `<p><strong>What it means:</strong> ${meaning}</p><p><strong>Best if:</strong> ${bestFor}</p>`;
    card.querySelector('.package-promise')?.after(summary);
  };

  const makeInfoButton = (term, description) => {
    const id = `crush-info-${term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
    const button = document.createElement('button');
    button.className = 'clarity-info'; button.type = 'button';
    button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', id);
    button.setAttribute('aria-label', `What does ${term} mean?`);
    button.textContent = 'What does this mean?';
    const popup = document.createElement('span');
    popup.className = 'clarity-popover'; popup.id = id; popup.setAttribute('role', 'tooltip');
    popup.hidden = true; popup.textContent = description; document.body.append(popup);
    let closeTimer;
    const place = () => {
      popup.hidden = false;
      popup.style.maxWidth = `${Math.min(340, window.innerWidth - 24)}px`;
      const control = button.getBoundingClientRect(), panel = popup.getBoundingClientRect(), gap = 10;
      popup.style.left = `${Math.max(12, Math.min(control.left, window.innerWidth - panel.width - 12))}px`;
      const preferredTop = control.bottom + gap + panel.height <= window.innerHeight - 12
        ? control.bottom + gap
        : control.top - panel.height - gap;
      popup.style.top = `${Math.max(12, Math.min(preferredTop, window.innerHeight - panel.height - 12))}px`;
    };
    const open = () => { clearTimeout(closeTimer); button.setAttribute('aria-expanded', 'true'); place(); };
    const close = () => { clearTimeout(closeTimer); button.setAttribute('aria-expanded', 'false'); popup.hidden = true; };
    // A tap can also generate focus and pointer events. Always opening here
    // keeps the first tap reliable; Escape or a click elsewhere closes it.
    button.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); open(); });
    button.addEventListener('focus', open); button.addEventListener('pointerenter', open);
    button.addEventListener('pointerleave', () => { closeTimer = setTimeout(close, 150); });
    button.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (!popup.hidden) place(); });
    document.addEventListener('click', (event) => { if (!button.contains(event.target) && !popup.contains(event.target)) close(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
    return button;
  };
  const appendTerm = (element, term, description) => {
    if (!element || element.querySelector('.clarity-info')) return;
    element.append(' ', makeInfoButton(term, description));
  };

  const renderStorybrandProposal = () => {
    text('.hero-sales-kicker', 'You have already built the hard part: a restaurant people want to return to.');
    text('.hero .lead', 'This proposal finishes the Crush website you have already seen, so guests can understand the experience, explore food and wine, reserve through OpenTable, and ask about private events without unnecessary friction. The only decision is how much day-to-day control you want after launch.');
    document.querySelector('.hero-ai-tease')?.remove();
    text('.system-network .node--ai strong', 'Staff dashboard');
    text('.system-network .node--ai small', 'Optional staff control');
    text('.system-infographic__tease', 'Need staff control after launch? The optional dashboard keeps routine restaurant updates in one protected place.');
    text('#transformation .section-lead', 'Crush already has the food, wine, room, staff, and reputation. The website should make those strengths easier for the right guest to understand, trust, and act on.');
    text('#success .section-lead', 'Keep OpenTable for availability and final booking. The Crush website makes the evening easier to understand before a guest reaches that familiar last step.');
    text('#events .section-lead', 'A private-event path should give you useful details from the start—not replace the process you already use to plan an event.');
    text('.package-logic .section-lead', 'Both choices give Crush the same finished guest website. The second choice adds a controlled place for staff to update the information that changes often.');
    text('#readiness .section-lead', 'If the direction makes sense, you can choose the finished website, add the dashboard, or simply use the concept as a roadmap. Nothing is committed by starting the conversation.');
    const faqItems = [...document.querySelectorAll('.faq-grid details')];
    const staffFaq = faqItems.find((item) => item.querySelector('summary')?.textContent.includes('Can staff update menus'));
    if (staffFaq) text(staffFaq.querySelector('p'), 'With Website launch, routine changes stay in the production workflow. With Website + dashboard, approved staff can update food, wine, events, hours, homepage information, and private-event details without touching the layout or code.');
    const launchFaq = faqItems.find((item) => item.querySelector('summary')?.textContent.includes('What happens after launch'));
    if (launchFaq) text(launchFaq.querySelector('p'), 'Both options include a defined launch handoff and focused post-launch correction window. Website + dashboard also includes staff training for the agreed editing tasks. Any longer-term care is discussed and approved separately.');
    html(document.querySelector('.package-logic .capability-grid'), '<article><span>Guest experience</span><h3>Make Crush easy to choose.</h3><p>Food, wine, private events, directions, and a clean handoff to OpenTable help guests take the next step.</p></article><article><span>Website launch</span><h3>Finish what you have seen.</h3><p>The $2,500 option turns the approved concept into the working Crush website, with testing, launch, and handoff.</p></article><article><span>Staff control</span><h3>Add it only if it will be used.</h3><p>The $3,500 option adds the dashboard for routine food, wine, event, hours, homepage, and private-event updates.</p></article>');

    document.querySelectorAll('.ai-story-tease,.ai-story-bridge,.mobile-signature-reminder,.signature-proof-transition,.signature-ai-demo,.package-desire-bridge').forEach((element) => element.remove());

    const packages = document.getElementById('packages');
    if (!packages) return;
    document.querySelectorAll('main > .selection-summary, main > .terms-note').forEach((element) => element.remove());
    packages.classList.add('storybrand-offer');
    packages.innerHTML = '<p class="eyebrow">Joe\'s production decision</p><h2 class="headline-lock"><span>Keep what people already love about Crush.</span> <em>Make the next step easier.</em></h2><p class="section-lead">The working concept, design direction, and guest journeys already exist. Joe’s investment begins with finishing, testing, and launching them—not restarting discovery from a blank page.</p><section class="storybrand-plan" aria-labelledby="storybrand-plan-title"><p class="eyebrow">The plan</p><h3 id="storybrand-plan-title">Three steps keep the work clear.</h3><div><article><span>01</span><strong>Protect what works.</strong><p>Keep Crush’s recognizable character, supplied photography, food and wine information, and familiar OpenTable booking path.</p></article><article><span>02</span><strong>Finish the guest experience.</strong><p>Complete the site guests use to explore Crush, reserve, find details, and ask about private events.</p></article><article><span>03</span><strong>Launch the right operating model.</strong><p>Choose the finished website alone, or add the dashboard if staff needs routine editing control.</p></article></div></section><section class="storybrand-no-change"><div><p class="eyebrow">The no-change option</p><h3>Keeping the current website is a legitimate decision.</h3><p>No artificial deadline. The tradeoff is simply that the clearer guest experience and staff workflow shown in this concept remain unrealized for now.</p></div><aside><span>$0 project investment</span><strong>Keep the current site.</strong></aside></section><section class="storybrand-options" aria-labelledby="storybrand-options-title"><p class="eyebrow">Two production choices</p><h3 id="storybrand-options-title">Choose the simplest option that gives Joe what he will actually use.</h3><p class="storybrand-options__intro"><strong>Recommended starting point: Website launch.</strong> The dashboard costs $1,000 more because it creates a practical editing system for the restaurant—not because the smaller website is incomplete.</p><div class="package-grid package-grid--two" role="radiogroup" aria-label="Choose a Crush production option"><article class="package-card featured is-selected" data-package="Website launch" data-price="$2,500" tabindex="0"><p class="package-recommendation">Recommended starting point</p><span>Option A · Finished guest website</span><strong>$2,500</strong><p class="package-identity">Website launch</p><h4>Launch the Crush experience Joe has already seen.</h4><p class="package-promise">Finish the approved website as a polished, working guest experience—without a custom dashboard, AI integration, or WordPress build.</p><ul class="package-scope"><li>Complete responsive Crush website</li><li>Food menu and wine-list experience</li><li>Private-event inquiry path with useful first questions</li><li>OpenTable handoff refined around Crush’s current setup</li><li>Supplied photography prepared for the site</li><li>Testing, launch, and practical handoff</li></ul><aside class="package-tradeoff"><strong>The tradeoff</strong><p>Routine structural or content changes after launch stay in the production workflow instead of being edited in a dashboard.</p></aside><button type="button">Choose website launch</button></article><article class="package-card" data-package="Website + dashboard" data-price="$3,500" tabindex="0"><span>Option B · Finished website + staff control</span><strong>$3,500</strong><p class="package-identity">Website + dashboard</p><h4>Give the team a controlled place to keep Crush current.</h4><p class="package-promise">Everything in Website launch, plus the purpose-built dashboard/CMS for the routine information Crush changes most often.</p><ul class="package-scope"><li>Food and wine editing</li><li>Events, wine dinners, and temporary notices</li><li>Hours and homepage updates</li><li>Private-event information and inquiry management</li><li>Analytics setup + action reporting</li><li>Staff training and controlled publishing rules</li><li>Dashboard testing and handoff</li></ul><aside class="package-tradeoff"><strong>The tradeoff</strong><p>The added $1,000 is worthwhile only if the team expects to use this editing control regularly. It does not include AI automation or a custom WordPress build.</p></aside><button type="button">Choose website + dashboard</button></article></div><section class="storybrand-compare" aria-labelledby="storybrand-compare-title"><p class="eyebrow">The difference in one minute</p><h4 id="storybrand-compare-title">What the extra $1,000 changes.</h4><dl><div><dt>Guest website</dt><dd>Finished Crush experience in both options.</dd></div><div><dt>OpenTable</dt><dd>Refined website handoff in both options; OpenTable remains the booking system.</dd></div><div><dt>Staff editing</dt><dd>Website launch uses the production workflow. Website + dashboard gives the team direct, controlled editing of routine restaurant information.</dd></div><div><dt>Not included</dt><dd>Neither option assumes AI integration, custom WordPress, new photography, or third-party software without Joe’s written approval.</dd></div></dl></section><aside class="storybrand-investment-note"><strong>The concept work is already done.</strong><p>The $2,500 or $3,500 investment covers the remaining production work, testing, launch, and—only in the larger option—the dashboard/CMS. Joe is not being billed retroactively for the concept, research, or design direction already created.</p></aside></section><section class="payment-milestones" aria-labelledby="payment-milestones-title"><div class="payment-milestones__intro"><p class="eyebrow">Payment milestones</p><h3 id="payment-milestones-title">Each payment follows a real project moment.</h3><p>The signed agreement names the exact dates, responsibilities, and launch conditions before work starts.</p></div><div class="payment-option-grid"><article><span>Website launch · $2,500</span><p><strong>$1,250</strong> to reserve and begin.</p><p><strong>$1,250</strong> before launch and final handoff.</p></article><article><span>Website + dashboard · $3,500</span><p><strong>$1,750</strong> to reserve and begin.</p><p><strong>$875</strong> when the dashboard is ready for Joe’s review.</p><p><strong>$875</strong> before launch and final handoff.</p></article></div></section><div class="selection-summary storybrand-selection" aria-live="polite"><span>Working selection</span><strong id="selection-name">Website launch · $2,500</strong><a href="#readiness" id="selection-contact">Discuss this option</a></div><p class="terms-note terms-note--clear"><strong>Working commercial terms</strong>Both options include two focused review rounds at agreed points. New pages, major changes in direction, third-party subscriptions, paid integrations, new photography, print, travel beyond local work, or other outside costs are discussed and approved before they are added. Pricing is valid for 30 days; the signed agreement confirms the final scope, ownership, access, dates, and launch details.</p>';

    [
      [':scope > .eyebrow', 'Your production decision'],
      [':scope > .section-lead', 'The working concept, design direction, and guest journeys already exist. Your investment begins with finishing, testing, and launching them—not restarting discovery from a blank page.'],
      ['#storybrand-options-title', 'Choose the simplest option that gives you what you will actually use.'],
      ['.package-grid--two article:first-child h4', 'Launch the Crush experience you have already seen.'],
      ['.package-grid--two article:nth-child(2) h4', 'Give your team a controlled place to keep Crush current.'],
      ['.storybrand-compare div:last-child dd', 'Neither option assumes AI integration, custom WordPress, new photography, or third-party software without your written approval.'],
      ['.storybrand-investment-note p', 'The $2,500 or $3,500 investment covers the remaining production work, testing, launch, and—only in the larger option—the dashboard/CMS. You are not being billed retroactively for the concept, research, or design direction already created.']
    ].forEach(([selector, value]) => text(packages.querySelector(selector), value));
    packages.querySelector('.package-recommendation')?.remove();
    packages.querySelectorAll('.package-tradeoff strong').forEach((label) => { label.textContent = 'After launch'; });
    html(packages.querySelector('.payment-option-grid article:nth-child(2) p:nth-of-type(2)'), '<strong>$875</strong> when the dashboard is ready for your review.');

    const select = document.getElementById('package-select');
    const subject = document.getElementById('conversation-subject');
    const outcome = document.getElementById('outcome-select');
    const notes = document.getElementById('conversation-notes');
    const draft = document.getElementById('email-draft');
    const selection = packages.querySelector('#selection-name');
    if (select) select.innerHTML = '<option value="Website launch" selected>Website launch · $2,500</option><option value="Website + dashboard">Website + dashboard · $3,500</option><option value="Not sure yet">Not sure yet</option>';
    const updateDraft = () => {
      if (!draft) return;
      const body = ['Hello Adam,', '', `The option closest to our needs: ${select?.value || 'Website launch'}`, `What matters most: ${outcome?.value || 'Not provided'}`, '', 'What I want you to know before we talk:', notes?.value.trim() || 'Not provided yet.', '', 'Please contact me to discuss the next step.'].join('\n');
      draft.href = `mailto:AdamThomasJanes@gmail.com?subject=${encodeURIComponent(subject?.value || 'Crush Wine Bar — production discussion')}&body=${encodeURIComponent(body)}`;
    };
    const choose = (card) => {
      const name = card.dataset.package;
      const price = card.dataset.price;
      packages.querySelectorAll('.package-card').forEach((item) => item.classList.toggle('is-selected', item === card));
      if (selection) selection.textContent = `${name} · ${price}`;
      if (select) select.value = name;
      if (subject) subject.value = `Crush Wine Bar — ${name} discussion`;
      updateDraft();
    };
    packages.querySelectorAll('.package-card').forEach((card) => {
      card.addEventListener('click', () => choose(card));
      card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(card); } });
      card.querySelector('button')?.addEventListener('click', (event) => { event.stopPropagation(); choose(card); });
    });
    select?.addEventListener('change', () => {
      const card = [...packages.querySelectorAll('.package-card')].find((item) => item.dataset.package === select.value);
      if (card) choose(card); else updateDraft();
    });
    [subject, outcome, notes].forEach((input) => input?.addEventListener('input', updateDraft));
    updateDraft();
  };

  onReady(() => {
    renderStorybrandProposal();
    return;
    text('.hero-sales-kicker', 'It could help the team keep Crush current and make the next step easier for guests.');
    text('.hero .lead', 'This is a plan for a better guest website and a practical way to keep menus, events, specials, reservations, and private-event information current. Staff enters confirmed facts; the site helps turn them into clear, guest-ready information.');
    text('.hero-ai-tease small', 'Later, you will see how confirmed event details can become a draft that staff reviews before anything is published.');
    text('.system-infographic__tease', 'Staff enters the facts. The Dashboard can prepare a draft. Staff reviews and approves it before guests see anything.');

    text('#success .section-lead', 'Crush can keep OpenTable for final availability and booking. The new website makes it easier for guests to understand the evening, choose a time, and reach that familiar booking step.');
    text('#success .capability-grid article:nth-child(2) p', 'Guests can choose party size, date, time, occasion, and notes while staying in the Crush experience. OpenTable can continue to handle final availability and confirmation.');
    text('#success .capability-grid article:nth-child(4) span', '04 · See what helps');
    text('#success .capability-grid article:nth-child(4) h3', 'See what brings guests in.');
    text('#success .capability-grid article:nth-child(4) p', 'See which pages or promotions helped a guest start a reservation or private-event inquiry.');
    text('.reservation-scenario h3', 'A guest sees a date-night post. The website gives them the details. OpenTable completes the booking.');
    text('.reservation-scenario p:last-child', 'The value is not another reservation system. It is a clearer path into the one Crush already uses. We will confirm what information can be collected and what can be passed along using Crush’s existing supported setup.');
    text('#events .capability-grid article:nth-child(2) span', '02 · Useful first details');
    text('#events .capability-grid article:nth-child(3) h3', 'Send the details where staff needs them.');
    text('#events .capability-grid article:nth-child(3) p', 'The inquiry can go to the process Crush already uses—an email, supported OpenTable Private Dining access, or another approved way for staff to follow up.');
    const events = document.getElementById('events');
    if (events && !document.querySelector('.private-event-preview')) {
      const preview = document.createElement('section');
      preview.className = 'section private-event-preview';
      preview.setAttribute('aria-labelledby', 'private-event-preview-title');
      preview.innerHTML = '<div class="private-event-preview__intro"><p class="eyebrow">A better first inquiry</p><h2 id="private-event-preview-title">A private-event inquiry should give staff a useful head start.</h2><p>A generic “I am interested” message creates another round of emails. The website can ask the few questions that help Crush respond well, while leaving the real follow-up process in the team’s hands.</p></div><div class="private-event-preview__comparison"><article><span>Generic message</span><h3>“Hi, I am interested in an event.”</h3><p>Staff still needs to ask about the date, group size, occasion, contact details, and what the guest has in mind.</p></article><article class="private-event-preview__lead"><span>Useful first inquiry</span><h3>Private dinner · Saturday, October 18</h3><dl><div><dt>Group</dt><dd>28 guests</dd></div><div><dt>Occasion</dt><dd>Anniversary dinner</dd></div><div><dt>Contact</dt><dd>Jordan Lee · email + phone</dd></div><div><dt>Notes</dt><dd>Interested in wine pairings and a semi-private room.</dd></div></dl><p><strong>Result:</strong> Crush has enough context to make the first reply helpful.</p></article></div><aside><strong>Crush stays in control.</strong><p>The form does not promise availability or replace the system Crush already uses. It simply gives staff a clearer starting point for the conversation.</p></aside></section>';
      events.after(preview);
    }

    const foundation = packageCard('Foundation'), growth = packageCard('Growth'), signature = packageCard('Signature');
    addSummary(foundation, 'You get the full new Crush website and the essential tools needed to run it.', 'you mainly want a professional website that represents Crush properly and is easy to keep current.');
    addSummary(growth, 'You get the website plus stronger tools for promoting events, private gatherings, seasonal changes, and what is new at Crush.', 'you want the website to actively support marketing after launch—not simply sit there.');
    addSummary(signature, 'You get everything above plus a staff Dashboard that makes recurring updates and promotions much faster to prepare.', 'you want staff to handle more routine communication themselves without designing or building anything.');

    text('.package-recommendation p', 'Growth is my recommendation because it includes the complete website plus the practical tools to promote wine dinners, live music, seasonal menus, specials, and private gatherings—and to see what is bringing people to Crush.');
    html(document.querySelector('.package-desire-bridge'), '<p><strong>Foundation</strong> gives Crush the complete new website.</p><p><strong>Growth</strong> adds ways to promote what is happening and see what is working.</p><p class="package-desire-bridge__signature"><strong>Signature</strong> adds a staff Dashboard that reduces repeated promotional work.</p>');
    html(document.querySelector('.mobile-package-frame'), '<span><b>Foundation</b><em>Complete website</em></span><span class="is-recommended"><b>Growth</b><em>Website + promotion tools · Recommended</em></span><span class="is-signature"><b>Signature</b><em>Website + staff Dashboard</em></span>');
    html(document.querySelector('.package-logic .capability-grid'), '<article><span>Foundation</span><h3>The complete website.</h3><p>Guests can explore food and wine, reserve through OpenTable, ask about gatherings, and find what they need. Staff can update routine content without changing the design.</p></article><article><span>Growth</span><h3>Help people see what is new.</h3><p>Add stronger ways to promote dinners, music, seasonal menus, specials, private events, and Crush in Google—then see which efforts bring people to the site.</p></article><article><span>Signature</span><h3>Save staff time on repeat work.</h3><p>Give staff one protected Dashboard for regular updates. They enter facts, review a prepared draft, approve it, and publish only when it is ready.</p></article>');

    const packageSection = document.getElementById('packages');
    const packageGrid = packageSection?.querySelector('.package-grid');
    if (packageSection && !packageSection.querySelector('.owner-summary')) {
      const summary = document.createElement('aside');
      summary.className = 'owner-summary';
      summary.setAttribute('aria-label', 'A quick way to understand the package options');
      summary.innerHTML = '<p class="eyebrow">The 30-second version</p><h3>Three choices. Three different kinds of help.</h3><div><p><strong>Foundation</strong><span>A complete new Crush website.</span></p><p><strong>Growth</strong><span>The website, plus better ways to promote what is happening and see what is working.</span></p><p><strong>Signature</strong><span>Everything above, plus a staff Dashboard that saves time on repeated updates.</span></p></div>';
      packageSection.querySelector('.package-choice-guidance')?.after(summary);
    }
    if (packageGrid && !packageSection.querySelector('.package-scenario-guide')) {
      const guide = document.createElement('section');
      guide.className = 'package-scenario-guide';
      guide.setAttribute('aria-labelledby', 'package-scenario-title');
      guide.innerHTML = '<p class="eyebrow">Which one sounds like Crush?</p><h3 id="package-scenario-title">Start with the situation, not the feature list.</h3><div><a href="#packages" data-package-scenario="Foundation"><strong>“We need a website that finally feels like Crush.”</strong><span>Foundation</span></a><a href="#packages" data-package-scenario="Growth"><strong>“We have events, specials, and gatherings to promote.”</strong><span>Growth · Recommended</span></a><a href="#packages" data-package-scenario="Signature"><strong>“We are tired of typing the same details in several places.”</strong><span>Signature</span></a></div>';
      packageGrid.after(guide);
      guide.querySelectorAll('[data-package-scenario]').forEach((link) => link.addEventListener('click', () => {
        const card = packageCard(link.dataset.packageScenario);
        card?.click();
        card?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      }));
    }

    if (foundation) {
      text(foundation.querySelector('.package-identity'), 'The complete website');
      text(foundation.querySelector('.package-promise'), 'A complete professional Crush website: food and wine, reservations, private-event inquiries, supplied photography, Google setup, staff editing, testing, launch, and support.');
      html(foundation.querySelector('.package-scope--highlights'), '<li>Website that works well on phones, tablets, and computers</li><li>Food and wine pages guests can actually explore</li><li>Private-event form that asks for useful details</li><li>Clear path into Crush’s existing OpenTable booking</li><li>Supplied photos prepared to look good and load quickly</li><li>Google and website-visitor basics set up</li><li>Staff can update menu items, hours, photos, event details, and selected page content</li>');
      html(foundation.querySelector('.package-details ol'), '<li>Complete Crush restaurant website</li><li>Works well on phones, tablets, and computers</li><li>Clear restaurant story and guest information</li><li>Food menu experience</li><li>Wine-list experience</li><li>Private-event inquiry form</li><li>Clear handoff to existing OpenTable reservations</li><li>Supplied photos prepared for the website</li><li>Photos sized to load quickly and display well</li><li>Accurate Crush information prepared for Google</li><li>Website visitor reporting: see how people find the site and what they do</li><li>Protected staff editing for routine content</li><li>Testing, launch, and 14 days of post-launch help</li>');
    }
    if (growth) {
      text(growth.querySelector('.package-identity'), 'Website + promotion tools');
      text(growth.querySelector('.package-promise'), 'Everything in Foundation, plus tools that help Crush promote what is happening, make private gatherings easier to ask about, and understand which outreach is bringing guests to the site.');
      html(growth.querySelector('.package-scope--highlights'), '<li>Everything included in Foundation</li><li>Prepare more approved photos and information for reuse</li><li>Stronger private-event materials and inquiry path</li><li>Give visitors and regulars an easy way to see what is new</li><li>Enter an event once and reuse the approved facts where guests need them</li><li>See whether visitors came from Google, social, email, or a promotion</li><li>Improve Crush information in Google Search and Maps</li>');
      html(growth.querySelector('.package-details ol'), '<li>Everything in Foundation</li><li>Prepare more supplied photos and information for future use</li><li>Organize approved restaurant information so it is easy to reuse</li><li>Stronger private-event inquiry path</li><li>Private-event guide and shareable materials</li><li>Helpful information for visitors deciding where to dine</li><li>A quick path for regulars to see what is new</li><li>Enter a recurring event once and reuse it on the site</li><li>Library of approved descriptions and details</li><li>Set notices and promotions to appear only while current</li><li>Reusable pages for seasonal offers, special dinners, or promotions</li><li>See whether visitors came from Google, social, email, or a promotion</li><li>Clearer reporting on the pages and actions people use</li><li>Improve the Crush information shown in Google Search and Maps</li><li>Help people find accurate Crush details when searching nearby</li><li>Link restaurant, food, and wine information together clearly</li><li>Make approved promotion details easy to reuse</li><li>More flexible routine updates without touching the design</li><li>Launch refinement based on early use</li><li>30 days of post-launch help</li>');
    }
    if (signature) {
      text(signature.querySelector('.package-identity'), 'Website + staff Dashboard');
      text(signature.querySelector('.package-promise'), 'Everything in Growth, plus one protected place where staff can manage recurring updates, prepare promotion drafts, schedule approved content, and keep old notices from lingering.');
      html(signature.querySelector('.package-scope--highlights'), '<li><strong>Promotion draft helper</strong> — staff enters confirmed facts; a draft is prepared for staff review</li><li><strong>Artwork choices</strong> — use supplied artwork, adapt an upload, or make something new only when approved</li><li><strong>Enter it once</strong> — reuse the same approved event details in the right places</li><li><strong>Set an end date</strong> — old promotions can disappear when they are over</li><li><strong>Reuse approved work</strong> — refresh a past promotion without starting over</li><li><strong>Crush staff Dashboard</strong> — one protected place for routine updates</li><li><strong>Analytics setup + action reporting</strong> — connect an approved analytics account and see which reservation and inquiry paths guests use</li><li>Staff training and 90 days of post-launch help</li>');
      html(signature.querySelector('.package-details ol'), '<li>Everything in Growth</li><li>Protected Crush staff Dashboard</li><li>One place to manage routine restaurant updates</li><li>Live-music and DJ updates</li><li>Wine-dinner updates</li><li>Menu update controls</li><li>Hours and notice controls</li><li>Promotion update controls</li><li>Draft helper for website copy, social copy, and approved visuals</li><li>Choose where approved information appears</li><li>Set when approved content appears</li><li>Set an end date so old content does not remain visible</li><li>Library of past approved content</li><li>Duplicate and refresh a past promotion</li><li>Analytics setup for key reservation and inquiry actions</li><li>Simple view of what guests use</li><li>See which promotions send people to the website</li><li>Manage recurring restaurant updates in one place</li><li>Staff controls designed around everyday restaurant tasks</li><li>Dashboard testing and improvements</li><li>Staff instructions and training</li><li>90 days of launch and post-launch help</li>');
      const callout = signature.querySelector('.package-feature-callout--ai');
      html(callout, '<span>Promotion draft helper</span><p>Staff enters the confirmed facts for an event, food or wine feature, or promotion. The tool prepares a draft. Staff reviews and approves it before anything is published.</p><small><b>Example:</b> confirmed music details → a draft staff can review before it goes live.</small>');
    }

    text('.staff-console .section-lead', 'Staff can update the restaurant information that changes often without touching the design or code. The Dashboard is a protected place for routine updates—not a tool for redesigning the website.');
    text('.staff-console__copy p:nth-of-type(1)', 'The layout, navigation, booking connection, and overall design stay protected. Staff chooses what information to update; the site keeps it looking like Crush.');
    text('.staff-console__copy p:nth-of-type(2)', 'Staff should not need to design a page—or resize a band poster—every time something new is happening. They can add approved artwork or a photo; the site places it in the existing design.');
    text('.staff-console__copy p:nth-of-type(3)', 'For a temporary notice, staff can choose when it appears and when it comes down. A holiday-hours note should not stay visible because someone forgot to remove it.');
    const staffConsole = document.querySelector('.staff-console');
    if (staffConsole && !document.querySelector('.normal-week')) {
      const week = document.createElement('section');
      week.className = 'normal-week';
      week.setAttribute('aria-labelledby', 'normal-week-title');
      week.innerHTML = '<div class="normal-week__intro"><p class="eyebrow">A normal week at Crush</p><h2 id="normal-week-title">A wine dinner should not create a week of repeat work.</h2><p>Imagine a confirmed special event. The point is not more technology. It is making sure staff spends less time retyping facts and more time running the restaurant.</p></div><div class="normal-week__comparison"><article><span>Without these tools</span><h3>Repeat the same information.</h3><ol><li>Write the event details in several places.</li><li>Make sure the date, price, and menu all match.</li><li>Remember to take the promotion down afterward.</li></ol></article><article><span>With Growth or Signature</span><h3>Enter the approved facts once.</h3><ol><li>Staff enters the confirmed date, time, price, menu, and artwork.</li><li>Growth makes that approved information easier to reuse where guests need it.</li><li>Signature can also prepare a draft; staff reviews and approves it before publishing.</li></ol></article></div><aside><strong>What does not change?</strong><p>OpenTable can remain the booking tool. Staff decides what is correct. The Crush design stays protected. Nothing is published automatically without approval.</p></aside></section>';
      staffConsole.after(week);
    }
    text('.ai-story-tease p', 'Staff can enter confirmed facts once. The tool can prepare a first draft of a website promotion, supporting copy, and an approved visual for staff to review.');
    text('.ai-story-bridge p:last-child', 'This is optional. The value is less repeated work: staff enters facts, reviews a draft, approves it, and then decides whether to publish.');
    text('.signature-ai-demo__intro .eyebrow', 'Signature · Crush staff Dashboard');
    text('.signature-ai-demo__intro > p:last-child', 'The guest-facing design stays protected. Staff enters a short brief, reuses approved content and artwork, reviews the draft, and approves it before anything becomes public.');
    html(document.querySelector('.signature-ai-demo__workflow'), '<article><span>01</span><strong>Staff enters the facts</strong><p>Date, time, price, approved wording, and artwork.</p></article><article><span>02</span><strong>A draft is prepared</strong><p>The tool helps only where staff asks it to help.</p></article><article><span>03</span><strong>Staff reviews it</strong><p>Staff checks dates, prices, wording, artwork, and where it will appear.</p></article><article><span>04</span><strong>Staff approves publication</strong><p>Nothing goes public until a person at Crush says it is ready.</p></article>');
    text('.signature-ai-demo__control strong', 'Use supplied artwork. Adapt an upload. Or create something new only when Crush approves it.');

    const renameModule = (match, title, description, value) => {
      const input = [...document.querySelectorAll('.module-card input')].find((item) => item.value === match);
      if (!input) return; if (value) input.value = value;
      const card = input.closest('.module-card'); text(card.querySelector('strong'), title); text(card.querySelector('small'), description);
    };
    renameModule('Expanded asset preparation + content organization', 'Prepare More Photos + Content for Reuse', 'We organize and prepare more approved photography and restaurant information so it is ready to use on the website and in future promotions.', 'Prepare More Photos + Content for Reuse');
    renameModule('Campaign landing-page toolkit', 'Pages for Special Promotions', 'Reusable pages for a seasonal offer, special dinner, private event, or other promotion. They make it easier to send people from a promotion to the right information on the Crush site.', 'Pages for Special Promotions');
    renameModule('Expanded staff publishing dashboard', 'More Staff Update Controls', 'Give approved employees a protected place to update promotions, events, featured content, photography, and seasonal website information without changing the design.', 'More Staff Update Controls');
    renameModule('AI Promotion Builder', 'Promotion Draft Helper', 'Staff enters confirmed facts. The tool prepares a website and social draft for staff review and approval before anything is published.', 'Promotion Draft Helper');
    renameModule('Website performance dashboard', 'See What Brings People to the Site', 'A simple view of how people find the website, which promotions sent them there, and which important actions they take.', 'See What Brings People to the Site');
    renameModule('Annual accessibility & website health review', 'Annual Website Checkup', 'Once a year, check that the site remains easy to use, works on phones, loads properly, and has no important broken links or form problems.', 'Annual Website Checkup');
    text('.builder-heading > p', 'Foundation is the complete website. Add only the extra support that will genuinely help Crush. The estimate updates as you choose.');
    text('.builder-module-guidance', 'Choose only the additions that will save staff time, help guests, or support a real promotion.');

    const terms = document.querySelector('.terms-note');
    if (terms) {
      terms.classList.add('terms-note--clear');
      terms.innerHTML = '<strong>Working commercial terms</strong><dl><div><dt>Payment</dt><dd>50% reserves the project, 25% follows approval of the main creative direction, and 25% is due before launch and final-file delivery.</dd></div><div><dt>Revisions</dt><dd>Each package includes two focused rounds of feedback at agreed review points. A round is one consolidated set of feedback, not unlimited changes.</dd></div><div><dt>Support after launch</dt><dd>Foundation includes 14 days, Growth includes 30 days, and Signature includes 90 days for corrections, questions, training reinforcement, and small agreed adjustments.</dd></div><div><dt>Outside costs and travel</dt><dd>Hosting, subscriptions, printing, advertising, outside vendors, and travel beyond 25 miles are separate and approved before they are added.</dd></div><div><dt>Final scope</dt><dd>New pages, major direction changes, new features, and substantial new content are discussed and priced before work begins.</dd></div><div><dt>Pricing validity</dt><dd>Pricing is valid for 30 days. The signed agreement confirms scope, dates, ownership, usage rights, and final details.</dd></div></dl>';
      if (!document.querySelector('.payment-milestones')) {
        const milestones = document.createElement('section');
        milestones.className = 'payment-milestones';
        milestones.setAttribute('aria-labelledby', 'payment-milestones-title');
        milestones.innerHTML = '<div class="payment-milestones__intro"><p class="eyebrow">Payment milestones</p><h2 id="payment-milestones-title">Each payment follows a real project moment.</h2><p>The exact dates appear in the signed agreement. These milestones make the working rhythm clear before the project begins.</p></div><ol><li><span>01</span><strong>Reserve the project <b>50%</b></strong><p>Confirms the project and secures the working time to begin.</p></li><li><span>02</span><strong>Approve the direction <b>25%</b></strong><p>Due once the main creative direction has been reviewed and approved for production.</p></li><li><span>03</span><strong>Ready to launch <b>25%</b></strong><p>Due before launch and final-file delivery.</p></li></ol>';
        terms.after(milestones);
      }
    }
    appendTerm(growth?.querySelector('.package-scope--highlights li:nth-child(7)'), 'Google Business Profile', 'The Crush information people see in Google Search and Maps: hours, photos, links, and restaurant details.');
    appendTerm(growth?.querySelector('.package-scope--highlights li:nth-child(6)'), 'Source tracking', 'Shows whether a visitor came from Google, Facebook, Instagram, email, or a specific promotion.');
    appendTerm(foundation?.querySelector('.package-scope--highlights li:nth-child(6)'), 'Website analytics', 'Shows how people find the website and what they do after arriving, such as viewing the menu, getting directions, or starting a reservation.');
    appendTerm(signature?.querySelector('.package-scope--highlights li:nth-child(3)'), 'Enter it once', 'Enter something once—such as a wine dinner—and reuse the same approved information where guests need to see it.');
    appendTerm(signature?.querySelector('.package-scope--highlights li:nth-child(4)'), 'Automatic expiration', 'Lets an event or promotion disappear after its end date so old information does not stay visible.');
    appendTerm(signature?.querySelector('.package-scope--highlights li:nth-child(6)'), 'Staff Dashboard', 'A protected place for staff to update routine restaurant information without touching the website design or code.');

    const faq = document.querySelector('.faq-grid');
    const staffFaq = [...faq?.querySelectorAll('details') || []].find((item) => item.querySelector('summary')?.textContent.includes('Can staff update menus'));
    if (staffFaq) text(staffFaq.querySelector('p'), 'Yes. Depending on the package, approved staff can update menu items, wine details, hours, photos, event details, special announcements, and selected page content. They do not change the design, layout, or code.');
    const searchFaq = [...faq?.querySelectorAll('details') || []].find((item) => item.querySelector('summary')?.textContent.includes('Google and search'));
    if (searchFaq) text(searchFaq.querySelector('p'), 'Yes. The site can make it easier for people to find accurate Crush information in Google Search and Maps: a useful mobile site, clear restaurant details, helpful pages, and accurate hours, links, and photos. No one can honestly promise a specific Google ranking.');
  });
})();
