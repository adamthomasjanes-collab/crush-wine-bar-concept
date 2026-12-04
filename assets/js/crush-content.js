/* Phase 2 concept: one source of truth for temporary/special content.
   In production these records would come from the staff-facing Crush Dashboard. */
const crushContent = {
  specialMenus: [
    {
      id: 'duckhorn-portfolio',
      type: 'wine-dinner',
      eyebrow: 'Wine dinner',
      title: 'The Duckhorn Portfolio',
      dek: 'Six courses. Six pairings.',
      eventDate: 'Tuesday, April 28, 2026',
      eventTime: '6 PM',
      get dateLabel() { return `${this.eventDate} · ${this.eventTime}`; },
      showFrom: '2026-01-01',
      removeAfter: '2026-04-28',
      price: '$125++ per guest',
      reservationNote: 'Reservations required',
      description: [
        'An evening built around duck in six different expressions, paired course by course with wines from the Duckhorn portfolio.',
        'From Decoy Sauvignon Blanc with duck prosciutto to Duckhorn Merlot beside crispy skin duck breast, the menu moves from bright and delicate to deep and savory before finishing with dark chocolate and rosé.'
      ],
      courses: [
        ['Course 1 — Duck Prosciutto','Asian pear · fennel · lemon olive oil · pink peppercorn · micro arugula · crispy duck skin','Decoy Sauvignon Blanc'],
        ['Course 2 — Foie Gras Poêlé','Ginger-apple purée · almond crumble','Sonoma-Cutrer Chardonnay'],
        ['Course 3 — Duck Egg Ravioli','Duck confit · ricotta · spinach · sage-brown butter · toasted pine nut','Goldeneye Pinot Noir'],
        ['Course 4 — Braised Duck Leg','Farro & wild mushroom risotto · duck jus · roast squash','Greenwing Cabernet Sauvignon & Canvasback Cabernet Sauvignon'],
        ['Course 5 — Crispy Skin Duck Breast','Black cherry gastrique · parsnip purée · charred endive','Duckhorn Merlot'],
        ['Course 6 — Dark Chocolate Duck Fat Financier','Orange cream anglais · cocoa nib','Sonoma-Cutrer Rosé of Pinot Noir']
      ],
      placements: ['happening','menu']
    },
    {
      id: 'valentines-at-crush',
      type: 'seasonal-menu',
      eyebrow: 'Seasonal menu',
      title: 'Valentine’s at Crush',
      dek: 'Special features built for a night out—alongside the regular menu.',
      showFrom: '2026-01-01',
      removeAfter: '2026-02-14',
      items: [
        ['Wedge Salad','Butter crunch · blue cheese · bacon lardon · herbed buttermilk dressing'],
        ['Bahn Mi Futomaki','Seared ahi · pickled carrot & daikon · jalapeño · sriracha aioli'],
        ['Surf & Turf','6 oz. filet · lobster tail · whipped Yukon Gold · asparagus · béarnaise'],
        ['Atlantic Halibut','Lobster-saffron risotto · charred peppers & onion · nduja butter']
      ],
      placements: ['happening','menu']
    }
  ]
};
if (typeof window !== 'undefined') window.CRUSH_CONTENT = crushContent;
if (typeof module !== 'undefined' && module.exports) module.exports = crushContent;
