(() => {
  const key = 'crush-demo-menu-records-v1';
  const norm = v => String(v || '').trim().toLowerCase();
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
  const write = state => { try { localStorage.setItem(key, JSON.stringify(state)); } catch {} };
  const tomorrowReturn=()=>{const d=new Date();d.setDate(d.getDate()+1);d.setHours(16,0,0,0);return d.toISOString()};
  const style=document.createElement('style');
  style.textContent='.menu-item-unavailable{opacity:.62}.menu-item-unavailable strong{opacity:.7}.availability-badge{display:inline-block;margin-top:7px;padding:4px 7px;border:1px solid #7a2535;color:#7a2535;font:700 10px/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase}.menu-item-hidden-demo{display:none!important}';
  document.head.append(style);
  const apply = () => {
    const state = read(); let changed=false;
    document.querySelectorAll('.menu-items article').forEach(article => {
      const title = article.querySelector('h2'); if (!title) return;
      const original = article.dataset.demoOriginalTitle || title.textContent.trim(); article.dataset.demoOriginalTitle = original;
      let record = state[norm(original)];
      article.classList.remove('menu-item-unavailable','menu-item-hidden-demo');article.hidden=false;article.querySelector('.availability-badge')?.remove();
      if (!record) return;
      if(record.hidden&&!record.removed&&!record.unavailable){record={...record,hidden:false,unavailable:true,unavailableUntil:tomorrowReturn()};state[norm(original)]=record;changed=true;}
      if(record.unavailable&&record.unavailableUntil&&new Date(record.unavailableUntil)<=new Date()){record.unavailable=false;record.unavailableUntil=null;state[norm(original)]=record;changed=true;}
      if (record.removed || record.hidden || record.status === 'Draft') { article.hidden = true; article.classList.add('menu-item-hidden-demo'); return; }
      if (record.name) title.textContent = record.name;
      let desc = article.querySelector('p');
      if (record.description) { if (!desc) { desc = document.createElement('p'); title.parentElement.append(desc); } desc.textContent = record.description; } else if (desc) desc.remove();
      const price = article.querySelector('strong'); if (price && record.price) price.textContent = record.price;
      if(record.unavailable){article.classList.add('menu-item-unavailable');const badge=document.createElement('span');badge.className='availability-badge';badge.textContent='Currently unavailable';title.parentElement.append(badge);}
    });
    if(changed)write(state);
  };
  apply();
  window.addEventListener('storage', e => { if (e.key === key) apply(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
  window.addEventListener('focus', apply);
})();
