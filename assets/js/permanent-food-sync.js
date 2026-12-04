(()=> {
const KEY='crushDemoPermanentFoodV1';
const sectionMap={'Small plates':'small-plates','Sushi rolls':'sushi-rolls','Steaks & chops':'steaks-chops','Entrées':'entrees','Pizza & pasta':'pizza-pasta','Desserts':'desserts'};
const esc=s=>{const d=document.createElement('div');d.textContent=s??'';return d.innerHTML};
const style=document.createElement('style');
style.textContent='.menu-item-unavailable{opacity:.62}.availability-badge{display:inline-block;margin-top:7px;padding:4px 7px;border:1px solid #7a2535;color:#7a2535;font:700 10px/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase}';
document.head.append(style);
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function apply(){
 let items=load(),changed=false,now=new Date();
 items.forEach(r=>{if(r.unavailable&&r.unavailableUntil&&new Date(r.unavailableUntil)<=now){r.unavailable=false;r.unavailableUntil=null;r.unavailableLabel=null;changed=true}});
 if(changed)localStorage.setItem(KEY,JSON.stringify(items));
 Object.entries(sectionMap).forEach(([cat,id])=>{
   const mount=document.querySelector(`#${id} .menu-items`);if(!mount)return;
   const categoryItems=items.filter(x=>x.category===cat);
   // The public menu includes an approved static baseline. Do not erase it
   // until this category has been explicitly managed in the dashboard.
   if(!categoryItems.length)return;
   const visible=categoryItems.filter(x=>!x.removed&&!x.hidden&&x.status!=='Draft');
   mount.innerHTML=visible.map(x=>`<article class="${x.unavailable?'menu-item-unavailable':''}"><div><h2>${esc(x.name)}</h2>${x.description?`<p>${esc(x.description)}</p>`:''}${x.unavailable?'<span class="availability-badge">Currently unavailable</span>':''}</div><strong>${esc(x.price)}</strong></article>`).join('');
 });
}
apply();
window.addEventListener('storage',e=>{if(e.key===KEY)apply()});
window.addEventListener('focus',apply);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply()});
})();
