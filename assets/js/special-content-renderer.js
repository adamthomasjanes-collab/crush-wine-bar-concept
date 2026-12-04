(function(){
  const content = window.CRUSH_CONTENT;
  if(!content) return;
  const esc = s => String(s || '').replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const staticRecords = content.specialMenus || [];
  const restaurantDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/New_York'});
  const scheduledRecordIsLive=(item,now=new Date())=>{
    if(item.published===false)return false;
    const today=restaurantDate.format(now);
    if(item.showFrom&&today<item.showFrom)return false;
    const lastDay=item.removeAfter || (item.type==='wine-dinner' && item.date);
    if(lastDay && today>lastDay)return false;
    return true;
  };
  let dynamicRecords=[];let dynamicSeasonalRecords=[];
  try{dynamicRecords=JSON.parse(localStorage.getItem('crushDemoWineDinnersV1')||'[]')}catch(e){}
  try{dynamicSeasonalRecords=JSON.parse(localStorage.getItem('crushDemoSeasonalMenusV1')||'[]')}catch(e){}
  const records = staticRecords.filter(x=>scheduledRecordIsLive(x)).concat(dynamicRecords.filter(x=>scheduledRecordIsLive(x)),dynamicSeasonalRecords.filter(x=>scheduledRecordIsLive(x)));

  const VISIBILITY_KEY='crushDemoSpecialMenuVisibilityV1';
  let visibility={};
  try{visibility=JSON.parse(localStorage.getItem(VISIBILITY_KEY)||'{}')}catch(e){}
  const isPublished=item=>visibility[item.id]!==false;

  const duck = records.find(x => x.id === 'duckhorn-portfolio');
  const val = records.find(x => x.id === 'valentines-at-crush');

  const duckHome = document.querySelector('[data-content-mount="duckhorn-home"]');
  if(duckHome && duck && isPublished(duck)){
    duckHome.innerHTML = `<div class="special-feature__lead"><p class="eyebrow burgundy">${esc(duck.eyebrow)}</p><h3>${esc(duck.title)}</h3><p class="special-feature__dek">${esc(duck.dek)}</p></div><div class="special-feature__body"><div class="special-feature__meta"><span>${esc(duck.dateLabel)}</span><span>${esc(duck.price)}</span><span>${esc(duck.reservationNote)}</span></div><div class="special-feature__copy">${duck.description.map(p=>`<p>${esc(p)}</p>`).join('')}</div><details class="event-menu"><summary>View the six-course menu</summary><ol>${duck.courses.map(c=>`<li><strong>${esc(c[0])}</strong><span>${esc(c[1])}</span><em>${esc(c[2])}</em></li>`).join('')}</ol></details><a class="text-link" data-track="reserve_wine_dinner_click" data-track-location="wine_dinner_feature" href="#booking">Reserve a table →</a></div>`;
  }
  if(duckHome && (!duck || !isPublished(duck))) duckHome.remove();
  const valHome = document.querySelector('[data-content-mount="valentines-home"]');
  if(valHome && val && isPublished(val)){
    valHome.innerHTML = `<div class="seasonal-feature__intro"><p class="eyebrow burgundy">${esc(val.eyebrow)}</p><h3>${esc(val.title)}</h3><p>${esc(val.dek)}</p><a class="text-link" data-track="reserve_seasonal_menu_click" data-track-location="seasonal_menu_feature" href="#booking">Reserve a table →</a></div><details class="seasonal-feature__details"><summary>View Valentine’s menu</summary><div class="seasonal-feature__menu" aria-label="${esc(val.title)} feature menu">${val.items.map(i=>`<div><strong>${esc(i[0])}</strong><span>${esc(i[1])}</span></div>`).join('')}</div></details>`;
    const valDetails=valHome.querySelector('.seasonal-feature__details');
    const syncValentineDetails=()=>{ if(valDetails) valDetails.open=!window.matchMedia('(max-width:720px)').matches; };
    syncValentineDetails();
    window.addEventListener('resize',syncValentineDetails);
  }


  if(valHome && (!val || !isPublished(val))) valHome.remove();

  const dynamicHome=document.querySelector('#dynamic-wine-dinner-home');
  if(dynamicHome){
    const homeItems=dynamicRecords.filter(x=>scheduledRecordIsLive(x)&&x.placements?.includes('happening'));
    const seasonalHomeItems=dynamicSeasonalRecords.filter(x=>scheduledRecordIsLive(x)&&x.placements?.includes('happening'));
    dynamicHome.innerHTML=homeItems.map(item=>`<article class="dynamic-wine-home"><p class="eyebrow burgundy">${esc(item.eyebrow||'Wine dinner')}</p><h3>${esc(item.title)}</h3><p>${esc(item.dek||'')}</p><div class="special-feature__meta"><span>${esc(item.dateLabel||'')}</span><span>${esc(item.price||'')}</span><span>${esc(item.reservationNote||'')}</span></div><a class="text-link" data-track="reserve_wine_dinner_click" data-track-location="published_wine_dinner" href="#booking">Reserve a table →</a></article>`).join('')+seasonalHomeItems.map(item=>`<article class="dynamic-wine-home"><p class="eyebrow burgundy">${esc(item.eyebrow||'Seasonal menu')}</p><h3>${esc(item.title)}</h3><p>${esc(item.dek||'')}</p><a class="text-link" data-track="reserve_seasonal_menu_click" data-track-location="published_seasonal_menu" href="#booking">Reserve a table →</a></article>`).join('');
  }

  const menuMount = document.querySelector('[data-content-mount="special-menus"]');
  if(menuMount){
    const visibleMenuRecords=records.filter(x=>x.placements.includes('menu')&&isPublished(x));
    menuMount.innerHTML = visibleMenuRecords.map(item => {
      if(item.type === 'wine-dinner') return `<article class="menu-special menu-special--dinner menu-special--editorial"><div class="menu-special__editorial-grid"><div class="menu-special__editorial-title"><p class="eyebrow">${esc(item.eyebrow)}</p><h2>${esc(item.title)}</h2><p class="menu-special__dek">${esc(item.dek)}</p></div><div class="menu-special__editorial-body"><div class="menu-special__meta"><span>${esc(item.dateLabel)}</span><span>${esc(item.price)}</span><span>${esc(item.reservationNote||'Reservations required')}</span></div><div class="menu-special__copy">${item.description.map(p=>`<p>${esc(p)}</p>`).join('')}</div><details class="menu-special__details menu-special__details--inline"><summary>View the six-course menu</summary><div>${item.courses.map(c=>`<article><div><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><em>${esc(c[2])}</em></div></article>`).join('')}</div></details><a class="menu-crosslink" href="../#booking">Reserve a table →</a></div></div></article>`;
      return `<article class="menu-special menu-special--seasonal"><div class="menu-special__intro"><p class="eyebrow">${esc(item.eyebrow)}</p><h2>${esc(item.title)}</h2><p>${esc(item.dek)}</p><a class="menu-crosslink" href="../#booking">Reserve a table →</a></div><div class="menu-special__items">${item.items.map(i=>`<article><h3>${esc(i[0])}</h3><p>${esc(i[1])}</p></article>`).join('')}</div></article>`;
    }).join('');
    const section=menuMount.closest('#special-menus');
    const indexLink=document.querySelector('[data-special-menus-link]');
    const option=document.querySelector('#foodCategorySelect option[value="#special-menus"]');
    const hasVisible=visibleMenuRecords.length>0;
    if(section)section.hidden=!hasVisible;
    if(indexLink)indexLink.hidden=!hasVisible;
    if(option){option.disabled=!hasVisible; option.hidden=!hasVisible;}
  }
  window.addEventListener('storage',e=>{if([VISIBILITY_KEY,'crushDemoWineDinnersV1','crushDemoSeasonalMenusV1'].includes(e.key))location.reload()});
})();
