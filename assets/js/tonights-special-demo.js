(()=>{
 const KEY='crushDemoTonightSpecialV1';
 const get=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
 const isExpired=r=>r?.expiresAt&&new Date(r.expiresAt)<=new Date();
 function apply(){
   const r=get();
   const food=document.querySelector('#tonights-special');
   const home=document.querySelector('#home-tonights-special');
   const active=r&&!isExpired(r);
   if(food){
     food.hidden=!(active&&r.food!==false);
     const jump=document.querySelector('[data-tonights-special-link]');
     if(jump)jump.hidden=food.hidden;
     if(active&&r.food!==false){
       document.querySelector('#tonights-special-name').textContent=r.name;
       document.querySelector('#tonights-special-desc').textContent=r.description||'';
       document.querySelector('#tonights-special-price').textContent=r.price||'';const dish=document.querySelector('.tonights-special__dish');if(dish){let img=dish.querySelector('.tonights-special__image');if(r.image){if(!img){img=document.createElement('img');img.className='tonights-special__image';dish.prepend(img)}img.src=r.image.replace(/^\.\.\//,'');img.alt=r.name}else if(img){img.remove()}}
       document.querySelector('#tonights-special-callout').textContent=r.callout||'While it lasts';
     }
   }
   if(home){
     home.hidden=!(active&&r.home);
     if(active&&r.home){
       document.querySelector('#home-special-name').textContent=r.name;
       document.querySelector('#home-special-desc').textContent=r.description||'';
       document.querySelector('#home-special-price').textContent=r.price||'';
       document.querySelector('#home-special-callout').textContent=r.callout||'While it lasts';
     }
   }
 }
 window.applyTonightSpecial=apply;
 document.addEventListener('DOMContentLoaded',apply);
 window.addEventListener('focus',apply);
 window.addEventListener('pageshow',apply);
 window.addEventListener('storage',e=>{if(e.key===KEY)apply()});
})();