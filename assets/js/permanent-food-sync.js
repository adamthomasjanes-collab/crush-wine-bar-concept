(()=> {
const KEY='crushDemoPermanentFoodV1';
const sectionMap={'Small plates':'small-plates','Sushi rolls':'sushi-rolls','Steaks & chops':'steaks-chops','Entrées':'entrees','Pizza & pasta':'pizza-pasta','Desserts':'desserts'};
const esc=s=>{const d=document.createElement('div');d.textContent=s??'';return d.innerHTML};
const sections = Object.entries(sectionMap).flatMap(([category, id]) => {
  const mount = document.querySelector(`#${id} .menu-items`);
  if (!mount || !document.body.classList.contains('food-page')) return [];
  return [{category, mount, baseline: [...mount.children], managed: false}];
});
const anchorsByRecord = new Map(
  [...document.querySelectorAll('.menu-items article[id][data-food-id]')].map(item => [item.dataset.foodId, item.id])
);
const winePairings = [...document.querySelectorAll('.wine-pairing[data-food-id]')].map(container => {
  const link = container.matches('a') ? container : container.querySelector('a');
  return {container, link, label: link.textContent};
});
const style=document.createElement('style');
style.textContent='.menu-item-unavailable{opacity:.62}.availability-badge{display:inline-block;margin-top:7px;padding:4px 7px;border:1px solid #7a2535;color:#7a2535;font:700 10px/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase}';
if(document.body.classList.contains('food-page')) document.head.append(style);

const wineKey = 'crushDemoWineRecordsV1';
const firstPour = document.getElementById('first-pour');
const price = document.getElementById('first-pour-price');
const defaultPrice = price?.textContent;
function readState(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function published(item) {
  return !item.removed && !item.hidden && item.status !== 'Draft';
}
// Older saved dishes may have only a name. Match the dashboard’s original foodSlug.
function nameId(name) {
  return String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function recordId(item) {
  return item.id || nameId(item.name);
}
function offered(item, category, categories) {
  if (!item) return !categories.has(category);
  return published(item) && !item.unavailable && Object.hasOwn(sectionMap, item.category);
}
function syncPairings(byId, categories) {
  for (const {container, link, label} of winePairings) {
    const {foodId, category} = container.dataset;
    const item = byId.get(foodId);
    container.hidden = !offered(item, category, categories);
    link.textContent = item?.name && nameId(item.name) !== foodId ? item.name : label;
  }
  if (!firstPour) return;
  const oysters = byId.get('oysters-3-on-the-half-shell');
  const wine = readState(wineKey, {})['albariño, martin códax'];
  firstPour.hidden = !offered(oysters, 'Small plates', categories) || wine?.status === 'Hidden / unavailable';
  if (price) price.textContent = oysters ? (oysters.price || 'Ask for price') : defaultPrice;
}
function apply(){
 const records = readState(KEY, []);
 const items = Array.isArray(records) ? records : [];
 let changed=false,now=new Date();
 items.forEach(r=>{if(r.unavailable&&r.unavailableUntil&&new Date(r.unavailableUntil)<=now){r.unavailable=false;r.unavailableUntil=null;r.unavailableLabel=null;changed=true}});
 if(changed){ try { localStorage.setItem(KEY,JSON.stringify(items)); } catch {} }
 const byId = new Map(items.map(item => [recordId(item), item]));
 const categories = new Set(items.map(item => item.category));
 syncPairings(byId, categories);
 for (const section of sections) {
   const {category, mount, baseline} = section;
   if (!categories.has(category)) {
     // An untouched category keeps its static dishes, except linked ones moved elsewhere.
     const remaining = baseline.filter(node => !byId.has(node.dataset.foodId));
     if (section.managed || remaining.length !== baseline.length) mount.replaceChildren(...remaining);
     section.managed = remaining.length !== baseline.length;
     continue;
   }
   section.managed = true;
   mount.innerHTML = items.filter(item => item.category === category && published(item)).map(item => {
     const anchor = anchorsByRecord.get(recordId(item));
     return `<article${anchor ? ` id="${anchor}"` : ''} class="${item.unavailable?'menu-item-unavailable':''}"><div><h2>${esc(item.name)}</h2>${item.description?`<p>${esc(item.description)}</p>`:''}${item.unavailable?'<span class="availability-badge">Currently unavailable</span>':''}</div><strong>${esc(item.price)}</strong></article>`;
   }).join('');
 }
}
apply();
window.addEventListener('storage',e=>{if(!e.key || e.key===KEY || (firstPour && e.key===wineKey))apply()});
window.addEventListener('focus',apply);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply()});
})();
