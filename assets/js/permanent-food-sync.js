(()=> {
const KEY='crushDemoPermanentFoodV1';
const sectionMap={'Small plates':'small-plates','Sushi rolls':'sushi-rolls','Steaks & chops':'steaks-chops','Entrées':'entrees','Pizza & pasta':'pizza-pasta','Desserts':'desserts'};
const esc=s=>{const d=document.createElement('div');d.textContent=s??'';return d.innerHTML};
const linkedItems = [...document.querySelectorAll('.menu-items article[id][data-food-id]')];
const anchorsByRecord = new Map(linkedItems.map(item => [item.dataset.foodId, item.id]));
const anchorsByName = new Map(linkedItems.map(item => [item.querySelector('h2').textContent, item.id]));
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
function syncPairing(items) {
  if (!firstPour) return;
  const oysters = items.find(item => item.id === 'oysters-3-on-the-half-shell' ||
    (!item.id && item.name === 'Oysters (3) On the Half Shell'));
  const servesOysters = oysters
    ? published(oysters) && !oysters.unavailable && Object.hasOwn(sectionMap, oysters.category)
    : !items.some(item => item.category === 'Small plates');
  const wine = readState(wineKey, {})['albariño, martin códax'];
  firstPour.hidden = !servesOysters || wine?.status === 'Hidden / unavailable';
  if (price) price.textContent = oysters ? (oysters.price || 'Ask for price') : defaultPrice;
}
function apply(){
 const records = readState(KEY, []);
 const items = Array.isArray(records) ? records : [];
 let changed=false,now=new Date();
 items.forEach(r=>{if(r.unavailable&&r.unavailableUntil&&new Date(r.unavailableUntil)<=now){r.unavailable=false;r.unavailableUntil=null;r.unavailableLabel=null;changed=true}});
 if(changed){ try { localStorage.setItem(KEY,JSON.stringify(items)); } catch {} }
 syncPairing(items);
 if(firstPour) return;
 Object.entries(sectionMap).forEach(([cat,id])=>{
   const mount=document.querySelector(`#${id} .menu-items`);if(!mount)return;
   const categoryItems=items.filter(x=>x.category===cat);
   // The public menu includes an approved static baseline. Do not erase it
   // until this category has been explicitly managed in the dashboard.
   if(!categoryItems.length)return;
   const visible=categoryItems.filter(published);
   mount.innerHTML=visible.map(x=>{
     const anchor = x.id ? anchorsByRecord.get(x.id) : anchorsByName.get(x.name);
     return `<article${anchor ? ` id="${anchor}"` : ''} class="${x.unavailable?'menu-item-unavailable':''}"><div><h2>${esc(x.name)}</h2>${x.description?`<p>${esc(x.description)}</p>`:''}${x.unavailable?'<span class="availability-badge">Currently unavailable</span>':''}</div><strong>${esc(x.price)}</strong></article>`;
   }).join('');
 });
}
apply();
window.addEventListener('storage',e=>{if(!e.key || e.key===KEY || (firstPour && e.key===wineKey))apply()});
window.addEventListener('focus',apply);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply()});
})();
