(()=> {
 const KEY='crushDemoSettingsV1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
 function apply(){
   const s=read(); if(!Object.keys(s).length)return;
   document.querySelectorAll('a[href^="tel:"]').forEach(a=>{if(s.phone){a.href='tel:'+s.phone.replace(/[^\d+]/g,'');if(a.textContent.trim().match(/419[-.\s]502[-.\s]9463/))a.textContent=s.phone}});
   document.querySelectorAll('a').forEach(a=>{
     const text=a.textContent.trim().toLowerCase();
     if(s.reservationUrl && (text.includes('reserve a table')||text.includes('reserve on opentable')))a.href=s.reservationUrl;
     if(s.reservationLabel && (text.includes('reserve a table')||text.includes('reserve on opentable')))a.textContent=s.reservationLabel;
     if(s.instagram && a.href.includes('instagram.com'))a.href=s.instagram;
     if(s.facebook && a.href.includes('facebook.com'))a.href=s.facebook;
     if(s.directions && (text.includes('directions')||a.href.includes('maps.google')))a.href=s.directions;
   });
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   const replacements=[['419-502-9463',s.phone],['145 Columbus Avenue',s.address]];
   let n;while(n=walker.nextNode()){replacements.forEach(([oldv,newv])=>{if(newv&&n.nodeValue.includes(oldv))n.nodeValue=n.nodeValue.replaceAll(oldv,newv)})}
 }
 document.addEventListener('DOMContentLoaded',apply);window.addEventListener('storage',e=>{if(e.key===KEY)apply()});
})();