const { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { specialMenus } = require('../assets/js/crush-content.js');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const pages = [
  'index.html', 'menu', 'drinks', 'dashboard', 'case-study', 'presenter',
  'proposal', 'events', 'cancel', 'reservation-result.html', 'assets', 'robots.txt', 'sitemap.xml'
];

const eventPage = path.join('events', 'duckhorn-wine-dinner', 'index.html');
const dinner = specialMenus.find(event => event.id === 'duckhorn-portfolio');
const template = readFileSync(path.join(root, eventPage), 'utf8');

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

const courses = dinner.courses.map(([name, ingredients, wine]) => {
  const title = name.replace(/^Course \d+\s*—\s*/, '');
  return `<li><h3>${escapeHtml(title)}</h3><p>${escapeHtml(ingredients)}</p><p class="course-wine">${escapeHtml(wine)}</p></li>`;
});
const fields = {
  eventDate: escapeHtml(dinner.eventDate),
  eventTime: escapeHtml(dinner.eventTime),
  eventPrice: escapeHtml(dinner.price),
  courseList: courses.join('\n')
};
const eventHtml = template.replace(/{{(\w+)}}/g, (_, field) => {
  if (!Object.hasOwn(fields, field)) throw new Error(`Unknown event template field: ${field}`);
  return fields[field];
});

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const entry of pages) {
  cpSync(path.join(root, entry), path.join(output, entry), { recursive: true });
}
writeFileSync(path.join(output, eventPage), eventHtml);

// Guest routes share the measured text correction and an opt-in phone report.
for (const [page, entry] of [
  ['index.html', 'assets/js/guest-text.js'],
  ['menu/index.html', '../assets/js/guest-text.js'],
  ['drinks/index.html', '../assets/js/guest-text.js'],
  ['menu/crispy-duck-wings/index.html', '../../assets/js/guest-text.js'],
  [eventPage, '../../assets/js/guest-text.js']
]) {
  const file = path.join(output, page);
  const script = '<script type="module" src="' + entry + '"></script>';
  writeFileSync(file, readFileSync(file, 'utf8').replace('</body>', script + '\n</body>'));
}
