(() => {
  const header=document.getElementById("siteHeader");
  const button=document.getElementById("menuButton");
  const panel=document.getElementById("mobileNav");
  if(!header||!button||!panel) return;
  const close=()=>{header.classList.remove("is-open");button.setAttribute("aria-expanded","false");button.setAttribute("aria-label","Open Crush navigation");};
  button.addEventListener("click",()=>{const open=!header.classList.contains("is-open");header.classList.toggle("is-open",open);button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",open?"Close Crush navigation":"Open Crush navigation");});
  panel.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&header.classList.contains("is-open")){close();button.focus();}});
  const sync=()=>header.classList.toggle("is-scrolled",window.scrollY>24);
  sync();window.addEventListener("scroll",sync,{passive:true});
})();
