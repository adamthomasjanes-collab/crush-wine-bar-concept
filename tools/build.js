const { cpSync, mkdirSync, rmSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const pages = [
  'index.html', 'menu', 'drinks', 'dashboard', 'case-study', 'presenter',
  'proposal', 'cancel', 'reservation-result.html', 'assets', 'robots.txt', 'sitemap.xml'
];

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const entry of pages) {
  cpSync(path.join(root, entry), path.join(output, entry), { recursive: true });
}
