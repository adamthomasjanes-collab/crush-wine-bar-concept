(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const toast = msg => { const t=$('.toast'); if(!t)return; t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2200); };

  // Permanent-menu row operations. Temporary sell-outs stay visible to guests as unavailable.
  const menuStorageKey='crush-demo-menu-records-v1';
  const recordKey=v=>String(v||'').trim().toLowerCase();
  const readMenuState=()=>{try{return JSON.parse(localStorage.getItem(menuStorageKey)||'{}')}catch{return {}}};
  const writeMenuState=state=>{try{localStorage.setItem(menuStorageKey,JSON.stringify(state))}catch{}};
  const tomorrowReturn=()=>{const d=new Date();d.setDate(d.getDate()+1);d.setHours(1,0,0,0);return d.toISOString()};
  const daysReturn=days=>{const d=new Date();d.setDate(d.getDate()+days);d.setHours(1,0,0,0);return d.toISOString()};
  const formatReturn=(iso,label)=>{if(label)return label;if(!iso)return 'manually';const d=new Date(iso);return d.toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})};
  const saveRowState=(row,patch={})=>{
    const edit=row.querySelector('.open-record[data-record-type="dish"]'); if(!edit)return;
    const key=(edit.dataset.storageKey||edit.dataset.originalTitle||edit.dataset.recordTitle||'').trim().toLowerCase();
    edit.dataset.storageKey=key;edit.dataset.originalTitle=edit.dataset.originalTitle||edit.dataset.recordTitle;
    const st=readMenuState();st[key]={...(st[key]||{}),name:edit.dataset.recordTitle,description:edit.dataset.dishDescription,category:edit.dataset.dishCategory,price:edit.dataset.dishPrice,status:edit.dataset.dishStatus,updatedAt:Date.now(),...patch};writeMenuState(st);
  };
  const updateFoodCounts=()=>{
    const rows=$$('[data-view="food"] .record-table tbody tr');
    const available=rows.filter(r=>r.dataset.removed!=='true'&&r.dataset.hidden!=='true'&&r.dataset.unavailable!=='true').length;
    const unavailable=rows.filter(r=>r.dataset.removed!=='true'&&r.dataset.unavailable==='true').length;
    const hidden=rows.filter(r=>r.dataset.removed!=='true'&&r.dataset.hidden==='true').length;
    const menuRow=$$('[data-view="food"] .mini-row').find(r=>r.querySelector('span')?.textContent.trim()==='Menu items');
    if(menuRow){const strong=menuRow.querySelector('strong');if(strong)strong.textContent=`${available} available${unavailable?` · ${unavailable} unavailable`:''}${hidden?` · ${hidden} hidden`:''}`;}
    const pill=$('[data-view="food"] .panel-head .pill');if(pill&&/published/i.test(pill.textContent||''))pill.textContent=`${available} available${unavailable?` · ${unavailable} unavailable`:''}`;
  };
  const syncRowVisual=row=>{
    const pill=row.children[3]?.querySelector('.pill');
    const button=row.querySelector('.availability-item');
    const unavailable=row.dataset.unavailable==='true';const hidden=row.dataset.hidden==='true';
    row.style.opacity=(unavailable||hidden)?'0.62':'';
    if(pill){pill.textContent=hidden?'Hidden':unavailable?'Unavailable':'Published';pill.classList.toggle('live',!unavailable&&!hidden);pill.classList.toggle('draft',unavailable||hidden);}
    if(button)button.textContent=(unavailable||hidden)?'Show now':'Availability';
    const existing=row.querySelector('.availability-note');existing?.remove();
    if(unavailable){const note=document.createElement('span');note.className='availability-note';const until=row.dataset.unavailableUntil;const label=row.dataset.unavailableLabel||'';note.textContent=until?`Returns ${formatReturn(until,label)}`:'Returns manually';row.children[0]?.append(note);}
    updateFoodCounts();
  };
  const setUnavailable=(row,until,label='')=>{row.dataset.unavailable='true';row.dataset.unavailableUntil=until||'';row.dataset.unavailableLabel=label;row.dataset.hidden='false';saveRowState(row,{unavailable:true,unavailableUntil:until||null,unavailableLabel:label||null,hidden:false,removed:false});syncRowVisual(row);toast(until?'Item marked unavailable and scheduled to return.':'Item marked unavailable until staff restores it.');};
  const showNow=row=>{row.dataset.unavailable='false';row.dataset.unavailableUntil='';row.dataset.unavailableLabel='';row.dataset.hidden='false';saveRowState(row,{unavailable:false,unavailableUntil:null,unavailableLabel:null,hidden:false,removed:false});syncRowVisual(row);toast('Menu item is available again.');};
  const hideFromMenu=row=>{row.dataset.hidden='true';row.dataset.unavailable='false';row.dataset.unavailableUntil='';row.dataset.unavailableLabel='';saveRowState(row,{hidden:true,unavailable:false,unavailableUntil:null,unavailableLabel:null});syncRowVisual(row);toast('Menu item hidden from the public menu.');};
  const closeAvailabilityEditors=()=>document.querySelectorAll('.availability-editor-row').forEach(r=>r.remove());
  const openAvailabilityMenu=(row,button)=>{
    const existing=row.nextElementSibling?.classList.contains('availability-editor-row')?row.nextElementSibling:null;
    closeAvailabilityEditors();
    if(existing)return;
    const editor=document.createElement('tr');
    editor.className='availability-editor-row';
    const cell=document.createElement('td');
    cell.colSpan=Math.max(1,row.children.length);
    cell.innerHTML='<div class="availability-editor"><div><strong>Temporarily unavailable</strong><p>Keep the dish on the guest menu and show it as currently unavailable, or hide it completely.</p></div><div class="availability-quick-actions"><button type="button" data-unavailable="tomorrow">Until tomorrow</button><button type="button" data-unavailable="2days">For 2 days</button><button type="button" data-unavailable="manual">Until I turn it back on</button></div><div class="availability-custom"><label>Return date/time<input type="datetime-local" data-return-date></label><button type="button" data-unavailable="custom">Use this date</button></div><div class="availability-secondary"><button type="button" data-unavailable="hide">Hide from menu</button><button type="button" data-availability-cancel>Cancel</button></div></div>';
    editor.append(cell);row.after(editor);
    cell.querySelector('input')?.focus();
  };

  $$('.record-table tbody tr[data-legacy-food-ops]').forEach(row=>{
    if(!row.closest('[data-view="food"]'))return;
    const cell=row.lastElementChild;if(!cell||cell.querySelector('.row-ops'))return;
    const wrap=document.createElement('span');wrap.className='row-ops';wrap.innerHTML='<button class="ghost move-up" type="button" aria-label="Move item up">↑</button><button class="ghost move-down" type="button" aria-label="Move item down">↓</button><button class="ghost availability-item" type="button">Availability</button><button class="ghost remove-item" type="button">Remove</button>';cell.append(wrap);
    const edit=row.querySelector('.open-record[data-record-type="dish"]');if(edit){const key=recordKey(edit.dataset.recordTitle);edit.dataset.storageKey=key;edit.dataset.originalTitle=edit.dataset.recordTitle;const st=readMenuState();let rec=st[key];if(rec?.hidden&&!rec.removed&&!rec.unavailable){rec={...rec,hidden:false,unavailable:true,unavailableUntil:tomorrowReturn()};st[key]=rec;writeMenuState(st);}if(rec){row.dataset.hidden=String(Boolean(rec.hidden));row.dataset.unavailable=String(Boolean(rec.unavailable));row.dataset.unavailableUntil=rec.unavailableUntil||'';row.dataset.unavailableLabel=rec.unavailableLabel||'';row.dataset.removed=String(Boolean(rec.removed));const until=rec.unavailableUntil?new Date(rec.unavailableUntil):null;if(rec.unavailable&&until&&until<=new Date()){row.dataset.unavailable='false';row.dataset.unavailableUntil='';row.dataset.unavailableLabel='';rec.unavailable=false;rec.unavailableUntil=null;rec.unavailableLabel=null;writeMenuState(st);}}}
    syncRowVisual(row);
  });
  document.addEventListener('click',e=>{
    const availabilityEditor=e.target.closest('.availability-editor-row');
    if(availabilityEditor){
      const sourceRow=availabilityEditor.previousElementSibling;
      if(!sourceRow)return;
      if(e.target.closest('[data-availability-cancel]')){availabilityEditor.remove();return;}
      const action=e.target.closest('[data-unavailable]');
      if(!action)return;
      const kind=action.dataset.unavailable;
      if(kind==='tomorrow')setUnavailable(sourceRow,tomorrowReturn(),'tomorrow');
      if(kind==='2days'){const d=new Date();d.setDate(d.getDate()+2);setUnavailable(sourceRow,daysReturn(2),d.toLocaleDateString([], {month:'short',day:'numeric'}));}
      if(kind==='manual')setUnavailable(sourceRow,null,'');
      if(kind==='hide')hideFromMenu(sourceRow);
      if(kind==='custom'){const value=availabilityEditor.querySelector('[data-return-date]')?.value;if(!value){toast('Choose a return date and time first.');return;}setUnavailable(sourceRow,new Date(value).toISOString(),'');}
      availabilityEditor.remove();return;
    }
    const row=e.target.closest('.record-table tbody tr:not(.availability-editor-row)');
    if(!row)return;
    if(e.target.closest('.move-up')&&row.previousElementSibling)row.parentNode.insertBefore(row,row.previousElementSibling);
    if(e.target.closest('.move-down')&&row.nextElementSibling)row.parentNode.insertBefore(row.nextElementSibling,row);
    const availability=e.target.closest('.availability-item');if(availability){if(row.dataset.unavailable==='true'||row.dataset.hidden==='true')showNow(row);else openAvailabilityMenu(row,availability);return;}
    if(e.target.closest('.remove-item')){if(confirm('Archive this menu item from the current menu?')){row.dataset.removed='true';saveRowState(row,{status:'Removed',hidden:true,removed:true,unavailable:false,unavailableUntil:null,unavailableLabel:null});row.remove();updateFoodCounts();toast('Menu item archived from this menu.');}}
  });
  // Add a section/category in-session.
  $('#add-menu-section')?.addEventListener('click', () => {
    const name=prompt('New menu section name'); if(!name)return;
    const bar=$('[data-record-filter="food"]'); const b=document.createElement('button'); b.type='button'; b.dataset.category=name.toLowerCase().replace(/[^a-z0-9]+/g,'-'); b.textContent=name; bar?.append(b); toast(`${name} section added.`);
  });

  const duckhorn=[
    ['Course 1 — Duck Prosciutto','Asian pear · fennel · lemon olive oil · pink peppercorn · micro arugula · crispy duck skin','Decoy Sauvignon Blanc'],
    ['Course 2 — Foie Gras Poêlé','Ginger-apple purée · almond crumble','Sonoma-Cutrer Chardonnay'],
    ['Course 3 — Duck Egg Ravioli','Duck confit · ricotta · spinach · sage-brown butter · toasted pine nut','Goldeneye Pinot Noir'],
    ['Course 4 — Braised Duck Leg','Farro & wild mushroom risotto · duck jus · roast squash','Greenwing Cabernet Sauvignon & Canvasback Cabernet Sauvignon'],
    ['Course 5 — Crispy Skin Duck Breast','Black cherry gastrique · parsnip purée · charred endive','Duckhorn Merlot'],
    ['Course 6 — Dark Chocolate Duck Fat Financier','Orange cream anglais · cocoa nib','Sonoma-Cutrer Rosé of Pinot Noir']
  ];
  const valentines=[['Wedge Salad','Lettuce · cheddar · blue cheese · bacon · tomato · ranch',''],['Surf & Turf','Filet · lobster tail · seasonal accompaniments',''],['Ravioli','Seasonal filled pasta course','']];
  const nye=[['Course 1','Add first course',''],['Course 2','Add second course',''],['Course 3','Add third course','']];
  const menus={duckhorn:{title:'The Duckhorn Portfolio',kind:'Courses',items:duckhorn},valentines:{title:'Valentine’s at Crush',kind:'Menu items',items:valentines},nye:{title:'New Year’s Eve',kind:'Courses',items:nye}};

  function openMenu(key){
    const m=menus[key]||menus.duckhorn;
    const drawer=$('#record-drawer'), title=$('#drawer-title'), eyebrow=$('#drawer-eyebrow'), fields=$('#drawer-fields'); if(!drawer||!fields)return;
    eyebrow.textContent='Structured special menu'; title.textContent=m.title;
    fields.innerHTML=`<div class="record-summary"><strong>${esc(m.kind)}</strong><p>Add, edit, reorder, hide, or remove the actual food served. Event timing and promotion stay in What’s happening.</p></div><div id="special-menu-items"></div><button class="ghost" id="add-special-item" type="button">+ Add ${m.kind==='Courses'?'course':'menu item'}</button>`;
    const render=()=>{const host=$('#special-menu-items'); host.innerHTML=m.items.map((it,i)=>`<div class="menu-builder-row" data-i="${i}"><div><strong>${esc(it[0])}</strong><p>${esc(it[1])}</p>${it[2]?`<em>${esc(it[2])}</em>`:''}</div><div class="menu-builder-actions"><button class="ghost edit-special" type="button">Edit</button><button class="ghost special-up" type="button">↑</button><button class="ghost special-down" type="button">↓</button><button class="ghost remove-special" type="button">Remove</button></div></div>`).join('');};
    render();
    fields.onclick=e=>{const r=e.target.closest('.menu-builder-row'); if(!r)return; const i=+r.dataset.i;
      if(e.target.closest('.edit-special')){const name=prompt('Name / course title',m.items[i][0]); if(name===null)return; const desc=prompt('Description / components',m.items[i][1]); if(desc===null)return; const pair=prompt('Wine pairing (optional)',m.items[i][2]); if(pair===null)return; m.items[i]=[name,desc,pair]; render();}
      if(e.target.closest('.special-up')&&i>0){[m.items[i-1],m.items[i]]=[m.items[i],m.items[i-1]];render();}
      if(e.target.closest('.special-down')&&i<m.items.length-1){[m.items[i+1],m.items[i]]=[m.items[i],m.items[i+1]];render();}
      if(e.target.closest('.remove-special')&&confirm('Remove this item from the menu?')){m.items.splice(i,1);render();}
    };
    fields.querySelector('#add-special-item').onclick=()=>{m.items.push([m.kind==='Courses'?`Course ${m.items.length+1}`:'New menu item','Add description','']);render();};
    $('#drawer-summary-title').textContent='Menu structure'; $('#drawer-summary-copy').textContent='Manage what guests are served without changing the website layout.';
    $('#drawer-save-draft').textContent='Save draft'; $('#drawer-publish').textContent='Update menu';
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  }
  $$('.menu-structure').forEach(b=>b.addEventListener('click',()=>openMenu(b.dataset.menu)));
  $('#manage-special-menu')?.addEventListener('click',()=>openMenu('duckhorn'));

  // Hours are global website data. Remove misleading placement controls from inline Hours/notice editor too.
  const hoursTab=$('[data-event-tab="hours"]');
  hoursTab?.addEventListener('click',()=>setTimeout(()=>{
    const labels=$$('#event-title, #event-description, #event-date, #event-price, #event-show-from, #event-remove-after');
    const placement=$('#event-title')?.closest('.fields')?.querySelector('.checks');
    if(placement){const field=placement.closest('.field'); field.innerHTML='<label>Website sync</label><div class="record-summary"><strong>All hour displays</strong><p>This override updates every website location where hours appear. The notice itself appears in the designated announcement area while active.</p></div>';}
  },0));
})();

// Phase 4 staff-simulation fix: searchable food records + immediate in-session state sync.
(() => {
  const table = document.querySelector('[data-view="food"] .record-table');
  const filterBar = document.querySelector('[data-record-filter="food"]');
  if (!table || !filterBar) return;

  // Add search ahead of category filters.
  if (!document.querySelector('#food-record-search')) {
    const searchWrap = document.createElement('div');
    searchWrap.className = 'food-record-search';
    searchWrap.innerHTML = '<label for="food-record-search">Search menu items</label><input id="food-record-search" type="search" placeholder="Search dishes or descriptions…" autocomplete="off">';
    filterBar.parentNode.insertBefore(searchWrap, filterBar);
    const style=document.createElement('style');
    style.textContent='.food-record-search{max-width:430px;margin:0 0 22px}.food-record-search label{display:block;margin:0 0 7px}.food-record-search input{width:100%;box-sizing:border-box}.row-ops{position:relative}.availability-editor-row td{padding:0!important;background:#f4eee4}.availability-editor{display:grid;grid-template-columns:1.2fr auto;gap:14px 22px;padding:18px 20px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.availability-editor p{margin:5px 0 0;max-width:650px}.availability-quick-actions,.availability-secondary{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.availability-custom{display:flex;gap:10px;align-items:end}.availability-editor button{min-height:40px;border:1px solid var(--line);background:#fff;padding:9px 12px;cursor:pointer}.availability-editor button:hover,.availability-editor button:focus-visible{border-color:var(--wine);color:var(--wine)}.availability-editor label{display:grid;gap:5px;font-size:11px;text-transform:uppercase;letter-spacing:.08em}.availability-editor input{min-width:220px;box-sizing:border-box}.availability-secondary{justify-content:flex-end}.availability-note{display:block;margin-top:4px;color:var(--burgundy);font-size:11px;font-weight:700}.pill.draft{border-color:#c8ad73;color:#6a4f1f}@media(max-width:620px){.food-record-search{max-width:none;margin-bottom:18px}.availability-editor{grid-template-columns:1fr}.availability-custom{display:grid;align-items:stretch}.availability-editor input{min-width:0;width:100%}.availability-secondary{justify-content:flex-start}}';
    document.head.append(style);
  }

  let activeCategory = 'all';
  let query = '';
  const rows = () => [...table.querySelectorAll('tbody tr')];
  const applyFoodFilters = () => rows().forEach(row => {
    const categoryMatch = activeCategory === 'all' || row.dataset.foodCategory === activeCategory;
    const textMatch = !query || row.textContent.toLowerCase().includes(query);
    row.classList.toggle('filter-hide', !(categoryMatch && textMatch));
  });

  document.querySelector('#food-record-search').addEventListener('input', e => {
    query = e.target.value.trim().toLowerCase();
    applyFoodFilters();
  });
  filterBar.addEventListener('click', e => {
    const button = e.target.closest('button[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category;
    setTimeout(applyFoodFilters, 0);
  });

  // Remember which row owns the drawer currently being edited.
  let editingButton = null;
  document.addEventListener('click', e => {
    const button = e.target.closest('.open-record[data-record-type="dish"]');
    if (button) editingButton = button;
  }, true);

  const menuStorageKey = 'crush-demo-menu-records-v1';
  const readMenuState = () => { try { return JSON.parse(localStorage.getItem(menuStorageKey) || '{}'); } catch { return {}; } };
  const writeMenuState = state => { try { localStorage.setItem(menuStorageKey, JSON.stringify(state)); } catch {} };
  const recordKey = value => String(value || '').trim().toLowerCase();

  // Capture save/publish before the original drawer handler closes the editor.
  document.addEventListener('click', e => {
    const action = e.target.closest('#drawer-save-draft, #drawer-publish');
    if (!action || !editingButton || !document.querySelector('#drawer-dish')) return;

    const name = document.querySelector('#drawer-dish').value.trim() || 'Untitled menu item';
    const description = document.querySelector('#drawer-dish-desc').value.trim();
    const category = document.querySelector('#drawer-category').value;
    const price = document.querySelector('#drawer-price').value.trim();
    let status = document.querySelector('#drawer-availability').value;
    if (action.id === 'drawer-save-draft') status = 'Draft';

    editingButton.dataset.recordTitle = name;
    editingButton.dataset.dishDescription = description;
    editingButton.dataset.dishCategory = category;
    editingButton.dataset.dishPrice = price;
    editingButton.dataset.dishStatus = status;

    // Persist this demonstration record across Dashboard/Public Menu pages on the same origin.
    const state = readMenuState();
    const originalKey = editingButton.dataset.storageKey || recordKey(editingButton.dataset.originalTitle || editingButton.dataset.recordTitle || name);
    editingButton.dataset.storageKey = originalKey;
    editingButton.dataset.originalTitle = editingButton.dataset.originalTitle || name;
    state[originalKey] = { name, description, category, price, status, hidden: false, updatedAt: Date.now() };
    writeMenuState(state);

    const row = editingButton.closest('tr');
    if (row) {
      const categoryKeys = {'Small plates':'small','Sushi rolls':'sushi','Steaks & chops':'steaks','Entrées':'entrees','Pizza & pasta':'pizza','Desserts':'desserts'};
      row.dataset.foodCategory = categoryKeys[category] || row.dataset.foodCategory;
      const cells = row.children;
      const title = cells[0].querySelector('.record-title');
      let sub = cells[0].querySelector('.record-sub');
      title.textContent = name;
      if (description) {
        if (!sub) { sub = document.createElement('span'); sub.className = 'record-sub'; cells[0].append(sub); }
        sub.textContent = description;
      } else if (sub) sub.remove();
      cells[1].textContent = category;
      cells[2].textContent = price;
      const pill = cells[3].querySelector('.pill');
      if (pill) {
        pill.textContent = status;
        pill.classList.toggle('live', status === 'Published');
      }
    }
    applyFoodFilters();
  }, true);
})();

// Phase 4 Scenario 3: operational hours mental model — Today / Regular / Future.
(() => {
  const view=document.querySelector('[data-view="hours"]'); if(!view)return;
  const editor=view.querySelector('.editor'); if(!editor)return;
  const storageKey='crush-demo-hours-v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{return {}}};
  const write=v=>{try{localStorage.setItem(storageKey,JSON.stringify(v))}catch{}};
  const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const regularFor=d=>[0,1].includes(d)?'Closed':[2,3,4].includes(d)?'4–9 PM':'4–10 PM';
  const tomorrowLabel=()=>{const d=new Date();d.setDate(d.getDate()+1);return dayNames[d.getDay()];};
  const current=()=>{const s=read(), now=new Date(); if(s.todayDate!==now.toLocaleDateString('en-CA'))return null;return s;};
  const todayCard=document.createElement('article');todayCard.className='manage-card today-hours-card';
  const render=()=>{const now=new Date(), day=dayNames[now.getDay()], saved=current(), hours=saved?.hours||regularFor(now.getDay());todayCard.innerHTML=`<div class="meta">Today’s hours</div><div class="notice-title-row"><h3>${day} · <span data-today-hours>${hours}</span></h3>${saved?'<span class="pill draft">Temporary</span>':'<span class="pill live">Regular</span>'}</div><p>${saved?'Temporary change active everywhere hours appear.':'Using the regular weekly schedule.'}</p>${saved?`<div class="mini-row"><span>Regular schedule returns</span><strong>Tomorrow · ${tomorrowLabel()}</strong></div>`:''}<button class="primary" id="change-today-hours" type="button">Change today’s hours</button>${saved?'<button class="ghost" id="restore-today-hours" type="button">Restore regular hours now</button>':''}<div id="today-hours-editor"></div>`;};
  render();
  const grid=editor.querySelector('.section-grid'); if(grid){grid.before(todayCard);grid.classList.add('hours-secondary-grid');}
  const future=grid?.querySelector('.notice-card'); if(future){future.querySelector('.meta').textContent='Upcoming exception';const h=future.querySelector('h3');if(h)h.insertAdjacentHTML('beforebegin','<span class="hours-card-kicker">Future hours</span>');}
  const regular=grid?.querySelector('.manage-card:not(.notice-card)'); if(regular){regular.querySelector('.meta').textContent='Regular weekly hours';}
  const rule=editor.querySelector('.rule');if(rule)rule.innerHTML='<strong>Today / Regular / Future</strong>Use Today for an unexpected change that should disappear overnight. Edit Regular weekly hours only when the normal schedule changes. Use Upcoming exceptions for holidays and known future closures.';
  const panelHead=view.querySelector('.panel-head'); if(panelHead){panelHead.querySelector('.publish-note').textContent='Handle today’s change first. Regular hours stay reusable; future exceptions schedule themselves.';const add=panelHead.querySelector('.primary');if(add){add.textContent='+ Add future hours';add.dataset.recordTitle='New future hours';}}
  const summary=view.querySelector('.operations-summary');if(summary)summary.innerHTML='<div><span>Today</span><strong>Ready to change</strong></div><div><span>Regular schedule</span><strong>Active</strong></div><div><span>Upcoming exceptions</span><strong>1</strong></div>';
  document.addEventListener('click',e=>{
    if(e.target.closest('#change-today-hours')){
      const host=document.querySelector('#today-hours-editor'); if(!host)return;
      host.innerHTML='<div class="today-hours-editor"><strong>What changed today?</strong><div class="today-hours-choices"><button type="button" data-today-choice="early">Closing early</button><button type="button" data-today-choice="late">Opening late</button><button type="button" data-today-choice="closed">Closed today</button><button type="button" data-today-choice="custom">Custom hours</button></div><div data-today-fields></div></div>';return;
    }
    if(e.target.closest('#restore-today-hours')){localStorage.removeItem(storageKey);render();window.updateOperationsOverview?.();return;}
    const choice=e.target.closest('[data-today-choice]');if(choice){const fields=document.querySelector('[data-today-fields]');const kind=choice.dataset.todayChoice;if(kind==='closed'){saveToday('Closed');return;}if(kind==='early')fields.innerHTML='<label>Close today at <input type="time" value="19:00" data-close-time></label><button class="primary" type="button" data-save-early>Publish today’s hours</button>';else if(kind==='late')fields.innerHTML='<label>Open today at <input type="time" value="17:00" data-open-time></label><label>Close at <input type="time" value="21:00" data-close-time></label><button class="primary" type="button" data-save-custom>Publish today’s hours</button>';else fields.innerHTML='<label>Open at <input type="time" value="16:00" data-open-time></label><label>Close at <input type="time" value="21:00" data-close-time></label><button class="primary" type="button" data-save-custom>Publish today’s hours</button>';return;}
    if(e.target.closest('[data-save-early]')){const close=document.querySelector('[data-close-time]')?.value;saveToday(`4–${fmt(close)}`);return;}
    if(e.target.closest('[data-save-custom]')){const open=document.querySelector('[data-open-time]')?.value,close=document.querySelector('[data-close-time]')?.value;if(open&&close)saveToday(`${fmt(open)}–${fmt(close)}`);return;}
  });
  function fmt(v){if(!v)return'';let [h,m]=v.split(':').map(Number),ap=h>=12?'PM':'AM';h=h%12||12;return `${h}${m?':'+String(m).padStart(2,'0'):''} ${ap}`;}
  function saveToday(hours){const now=new Date();write({todayDate:now.toLocaleDateString('en-CA'),hours,expires:'tomorrow 1:00 AM',updatedAt:Date.now()});render();window.updateOperationsOverview?.();const t=document.querySelector('.toast');if(t){t.textContent='Today’s hours published everywhere. Regular hours return tomorrow.';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}}
})();
