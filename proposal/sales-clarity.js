(() => {
  const createFaq = (question, answer) => {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    const paragraph = document.createElement('p');
    summary.textContent = question;
    paragraph.textContent = answer;
    details.append(summary, paragraph);
    return details;
  };

  const findFaq = (items, phrase) => items.find((item) => item.querySelector('summary')?.textContent.includes(phrase));

  document.addEventListener('DOMContentLoaded', () => {
    const reservationNote = document.querySelector('.right-sized-note');
    const reservationTitle = reservationNote?.querySelector('strong');
    const reservationCopy = reservationNote?.querySelector('p');
    if (reservationTitle && reservationCopy) {
      reservationTitle.textContent = 'Right-sized for the restaurant today—not a replacement for a full marketplace platform.';
      reservationCopy.textContent = 'The built concept is a lightweight direct reservation solution, not a marketplace, floor-management, POS, waitlist, CRM, deposit, or table-assignment platform. Its architecture remains open to a larger approved provider if Crush’s needs grow.';
    }

    const faq = document.querySelector('.faq-grid');
    const items = faq ? [...faq.querySelectorAll('details')] : [];
    if (!faq || items.length < 5 || faq.dataset.salesClarityApplied) return;
    faq.dataset.salesClarityApplied = 'true';

    const staffUpdates = findFaq(items, 'Can staff update menus');
    if (staffUpdates) {
      staffUpdates.querySelector('p').textContent = 'Yes. As part of the final setup and training, I’ll show Crush where routine updates are made and how to handle them. The current concept includes a documented announcement setting and a clear approach for keeping the menu current. Larger design, development, or connection changes are scoped separately.';
    }

    const reservationSystem = findFaq(items, 'existing reservation');
    if (reservationSystem) {
      reservationSystem.querySelector('summary').textContent = 'Does the direct reservation system replace OpenTable, Resy, or Toast?';
      reservationSystem.querySelector('p').textContent = 'No. The working concept is designed for Crush’s direct reservation workflow. It records and communicates reservations reliably, but it is not a marketplace, POS, floor-management, waitlist, deposit, or advanced CRM platform. If those needs grow, an approved larger platform can be adopted or connected later.';
    }

    const ownership = findFaq(items, 'Who controls');
    if (ownership) {
      ownership.querySelector('summary').textContent = 'Who controls the website and business accounts after launch?';
      ownership.querySelector('p').textContent = 'The signed agreement makes ownership, account access, credentials, final files, and post-launch responsibilities clear.';
    }

    if (!findFaq(items, 'What happens after launch')) {
      const finalQuestion = items.at(-1);
      finalQuestion.before(createFaq('What happens after launch, and what might cost extra?', 'Foundation includes 14 days of post-launch adjustments. Optional Website Care is listed separately in the builder; hosting, domains, subscriptions, paid services, and outside vendors are approved only when selected or required.'));
    }
  });
})();
