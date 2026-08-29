/* Provider-neutral business-event bridge. It is safe with no analytics vendor installed. */
(function(){
  window.trackEvent=function(name,details={}){
    const payload={event:name,...details};
    if(window.CrushSiteConfig?.analytics?.enabled===false)return payload;
    window.dataLayer?.push(payload);
    if(typeof window.plausible==="function")window.plausible(name,{props:details});
    document.dispatchEvent(new CustomEvent("crush:analytics",{detail:payload}));
    return payload;
  };
  document.addEventListener("click",event=>{
    const target=event.target.closest("[data-track]");
    if(!target)return;
    window.trackEvent(target.dataset.track,{location:target.dataset.trackLocation||"unspecified"});
  });
})();
