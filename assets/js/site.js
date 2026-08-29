const header=document.getElementById("siteHeader");

// Match the Pioneer Mill presentation behavior on the restaurant homepage:
// the concept rail is visible at the page origin, then clears away once the
// visitor begins browsing so the Crush guest navigation becomes the top rail.
const presentationRail=document.querySelector('.presentation-nav--auto-hide');
const syncPresentationRail=()=>{
  if(!presentationRail) return;
  document.body.classList.toggle('presentation-nav-hidden',window.scrollY>64);
};
syncPresentationRail();
window.addEventListener('scroll',syncPresentationRail,{passive:true});

const menuButton=document.getElementById("menuButton");
const mobileNav=document.getElementById("mobileNav");

menuButton?.addEventListener("click",()=>{
  const open=header.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded",String(open));
  menuButton.setAttribute("aria-label",open?"Close Crush navigation":"Open Crush navigation");
});

mobileNav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
  header.classList.remove("is-open");
  menuButton?.setAttribute("aria-expanded","false");
  menuButton?.setAttribute("aria-label","Open Crush navigation");
}));

document.addEventListener("pointerdown",event=>{
  if(header?.classList.contains("is-open")&&!header.contains(event.target)){
    header.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded","false");
    menuButton?.setAttribute("aria-label","Open Crush navigation");
  }
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&header?.classList.contains("is-open")){
    header.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded","false");
    menuButton?.setAttribute("aria-label","Open Crush navigation");
    menuButton?.focus();
  }
});

// Let the opening mark introduce the page, then settle it neatly into the
// navigation band once the visitor begins reading.
const syncHeaderState=()=>header?.classList.toggle("is-scrolled",window.scrollY>8);
syncHeaderState();
window.addEventListener("scroll",syncHeaderState,{passive:true});

// The mark is a true home control: return to the page origin so it can resume
// its full introductory scale rather than stopping at the hero section offset.
document.querySelectorAll(".crush-nav__logo, .footer .logo").forEach(logo=>{
  logo.addEventListener("click",event=>{
    event.preventDefault();
    window.scrollTo({top:0,behavior:"smooth"});
  });
});

// These modules are intentionally absent until an owner enables them in
// site-config.js. That keeps the public experience clear when there is no
// current announcement or verified guest quote to share.
function renderBusinessModules(){
  const config=window.CrushSiteConfig||{};
  const announcement=config.announcement;
  document.querySelectorAll(".crush-announcement").forEach(module=>module.remove());
  if(announcement?.enabled&&announcement.headline&&announcement.body){
    const section=document.createElement("aside");
    section.className="crush-announcement";
    section.setAttribute("aria-label","What is happening at Crush");
    const eyebrow=document.createElement("p");
    eyebrow.className="eyebrow burgundy";
    eyebrow.textContent=announcement.eyebrow||"At Crush";
    const heading=document.createElement("h2");
    heading.textContent=announcement.headline;
    const body=document.createElement("p");
    body.textContent=announcement.body;
    section.append(eyebrow,heading,body);
    if(announcement.ctaLabel&&announcement.ctaUrl){
      const link=document.createElement("a");
      link.className="text-link";
      link.href=announcement.ctaUrl;
      link.textContent=announcement.ctaLabel;
      link.dataset.track="announcement_click";
      link.dataset.trackLocation="announcement";
      section.append(link);
    }
    document.querySelector(".positioning")?.before(section);
  }

  const proof=config.socialProof;
  if(proof?.enabled&&proof.quote&&proof.attribution){
    const quote=document.createElement("figure");
    quote.className="crush-social-proof";
    const copy=document.createElement("blockquote");
    copy.textContent=proof.quote;
    const cite=document.createElement("figcaption");
    cite.textContent=proof.attribution;
    quote.append(copy,cite);
    if(proof.url){
      const link=document.createElement("a");
      link.href=proof.url;
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.textContent="Read the source";
      quote.append(link);
    }
    document.querySelector(".closing")?.before(quote);
  }
}
renderBusinessModules();

const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}
  });
},{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));

// A quiet section marker keeps both desktop links and the mobile label oriented.
const sectionLinks=[...document.querySelectorAll(".desktop-nav a[href^='#']")];
const currentSectionLabel=header?.querySelector(".crush-nav__current strong");
let navPointerClick=null;

// A sticky header remains beneath the pointer after an in-page click. Without
// this small distinction, the clicked link keeps its hover underline while the
// scroll marker correctly moves on to the next section. Remove the suppression
// as soon as the visitor intentionally moves their pointer again.
sectionLinks.forEach(link=>{
  link.addEventListener("pointerdown",()=>{navPointerClick=link;});
  link.addEventListener("click",()=>{
    if(!navPointerClick)return;
    sectionLinks.forEach(item=>item.classList.remove("nav-pointer-clicked"));
    link.classList.add("nav-pointer-clicked");
    navPointerClick=null;
  });
});
header?.querySelector(".desktop-nav")?.addEventListener("pointermove",()=>{
  sectionLinks.forEach(link=>link.classList.remove("nav-pointer-clicked"));
});

const sectionTargets=[
  {link:null,section:document.querySelector("#top"),label:"Explore Crush"},
  ...sectionLinks.map(link=>({link,section:document.querySelector(link.getAttribute("href")),label:link.textContent.trim()}))
].filter(item=>item.section);
const setCurrentSection=target=>{
  sectionLinks.forEach(item=>{
    const current=item===target?.link;
    item.classList.toggle("is-current",current);
    if(current)item.setAttribute("aria-current","location"); else item.removeAttribute("aria-current");
  });
  if(currentSectionLabel) currentSectionLabel.textContent=target?.label||"Explore Crush";
};
if(sectionTargets.length){
  const syncCurrentSection=()=>{
    const marker=window.scrollY+(header?.offsetHeight||0)+Math.min(window.innerHeight*.22,180);
    let active=sectionTargets[0];
    sectionTargets.forEach(item=>{
      if(item.section.offsetTop<=marker) active=item;
    });
    setCurrentSection(active);
  };
  syncCurrentSection();
  window.addEventListener("scroll",syncCurrentSection,{passive:true});
  window.addEventListener("resize",syncCurrentSection);
}

const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!reduceMotion){
  const scenes=[...document.querySelectorAll("[data-parallax]")];
  const updateParallax=()=>{
    const vh=window.innerHeight;
    scenes.forEach(scene=>{
      const rect=scene.getBoundingClientRect();
      if(rect.bottom<0||rect.top>vh)return;
      const rate=parseFloat(scene.dataset.parallax||"0.05");
      const center=(rect.top+rect.height/2)-(vh/2);
      const layer=scene.querySelector(".media-layer img, img");
      if(layer)layer.style.transform=`translate3d(0,${center*-rate}px,0) scale(1.04)`;
    });
  };
  updateParallax();
  window.addEventListener("scroll",updateParallax,{passive:true});
  window.addEventListener("resize",updateParallax);
}

/* ============================================================
   CRUSH RESERVATION SYSTEM
   Paste the Google Apps Script Web App URL below after deployment.
   ============================================================ */
const CRUSH_RESERVATION_ENDPOINT =
"https://script.google.com/macros/s/AKfycbxqyo2NiOVpqsyq77UZ1AWe6i2LHqUUB0AcJyvX1x1cexp1H9ZGreytHnBsGzk9uXCC/exec";

const bookingTabs=document.querySelectorAll("[data-booking-tab]");
const bookingPanels=document.querySelectorAll("[data-booking-panel]");
function activateBookingTab(tab,focus=false){
  bookingTabs.forEach(t=>{t.classList.remove("active");t.setAttribute("aria-selected","false")});
  bookingTabs.forEach(t=>t.tabIndex=-1);
  bookingPanels.forEach(p=>p.classList.remove("active"));
  tab.classList.add("active");
  tab.setAttribute("aria-selected","true");
  tab.tabIndex=0;
  document.querySelector(`[data-booking-panel="${tab.dataset.bookingTab}"]`)?.classList.add("active");
  if(focus)tab.focus();
}
bookingTabs.forEach((tab,index)=>{
  tab.addEventListener("click",()=>activateBookingTab(tab));
  tab.addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    const nextIndex=event.key==="Home"?0:event.key==="End"?bookingTabs.length-1:(index+(event.key==="ArrowRight"?1:-1)+bookingTabs.length)%bookingTabs.length;
    activateBookingTab(bookingTabs[nextIndex],true);
  });
});

const partyButtons=document.querySelectorAll("[data-party]");
const partyInput=document.getElementById("partySize");
const bookingDate=document.getElementById("bookingDate");
const bookingTime=document.getElementById("bookingTime");
const occasion=document.getElementById("bookingOccasion");
const occasionMessage=document.getElementById("occasionMessage");
const bookingSummary=document.getElementById("bookingSummary");
const largePartyNote=document.getElementById("largePartyNote");
const reservationForm=document.getElementById("tableBookingForm");
const eventForm=document.getElementById("eventInquiryForm");
const reservationStatus=document.getElementById("reservationStatus");
const eventStatus=document.getElementById("eventStatus");
let specialNightConfig=null;
let activeSubmissionToken='';
let reservationRules={openDays:[2,3,4,5,6],openTime:"17:00",lastSeating:"20:30"};
const standardBookingTimes=bookingTime?[...bookingTime.options].map(option=>({value:option.value,label:option.textContent})):[];

function minutesFromTime(value){
  const match=String(value||"").match(/^(\d{1,2}):(\d{2})$/);
  return match?Number(match[1])*60+Number(match[2]):null;
}
function labelForTime(minutes){
  const hour=Math.floor(minutes/60);
  const minute=String(minutes%60).padStart(2,"0");
  const suffix=hour>=12?"PM":"AM";
  const display=hour%12||12;
  return `${display}:${minute} ${suffix}`;
}
function setBookingTimeOptions(options){
  if(!bookingTime)return;
  const selected=bookingTime.value;
  bookingTime.replaceChildren(...options.map(({value,label})=>{
    const option=document.createElement("option");
    option.value=value;
    option.textContent=label;
    return option;
  }));
  bookingTime.value=options.some(option=>option.value===selected)?selected:(options[0]?.value||"");
}
function applySpecialNightConfig(){
  if(!bookingDate||!bookingTime)return;
  const isSpecial=specialNightConfig?.date&&bookingDate.value===specialNightConfig.date;
  if(!isSpecial){
    if(bookingTime.dataset.specialNight==="true") setBookingTimeOptions(standardBookingTimes);
    bookingTime.dataset.specialNight="false";
    bookingTime.disabled=false;
    if(reservationStatus?.textContent.startsWith("Reservations are")) reservationStatus.textContent="";
    return;
  }
  bookingTime.dataset.specialNight="true";
  if(!specialNightConfig.open){
    bookingTime.disabled=true;
    if(reservationStatus) reservationStatus.textContent="Reservations are currently closed for this special night. Please contact Crush for availability.";
    return;
  }
  const now=Date.now();
  const bookingOpens=specialNightConfig.bookingOpens?new Date(specialNightConfig.bookingOpens).getTime():null;
  const bookingCloses=specialNightConfig.bookingCloses?new Date(specialNightConfig.bookingCloses).getTime():null;
  if((bookingOpens&&!Number.isNaN(bookingOpens)&&now<bookingOpens)||(bookingCloses&&!Number.isNaN(bookingCloses)&&now>bookingCloses)){
    bookingTime.disabled=true;
    if(reservationStatus) reservationStatus.textContent="Reservations are not currently open for this special night. Please contact Crush for availability.";
    return;
  }
  const open=minutesFromTime(specialNightConfig.openTime);
  const last=minutesFromTime(specialNightConfig.lastSeating);
  if(open===null||last===null||last<open)return;
  const choices=[];
  for(let minute=open;minute<=last;minute+=30){
    choices.push({value:`${String(Math.floor(minute/60)).padStart(2,"0")}:${String(minute%60).padStart(2,"0")}`,label:labelForTime(minute)});
  }
  setBookingTimeOptions(choices);
  bookingTime.disabled=false;
}
function loadOwnerSettings(){
  if(!endpointReady())return;
  const callbackName="crushOwnerSettings";
  window[callbackName]=payload=>{
    try{
      if(payload?.announcement){
        window.CrushSiteConfig={...(window.CrushSiteConfig||{}),announcement:{...(window.CrushSiteConfig?.announcement||{}),...payload.announcement}};
        renderBusinessModules();
      }
      reservationRules={...reservationRules,...(payload?.reservationRules||{})};
      specialNightConfig=payload?.specialNight||null;
      applySpecialNightConfig();
      updateBooking();
    }finally{
      delete window[callbackName];
      document.getElementById("crush-owner-settings")?.remove();
    }
  };
  const script=document.createElement("script");
  script.id="crush-owner-settings";
  script.src=`${CRUSH_RESERVATION_ENDPOINT}?action=site-config&callback=${callbackName}&_=${Date.now()}`;
  script.onerror=()=>{delete window[callbackName];script.remove();};
  document.head.append(script);
}

function endpointReady(){
  return CRUSH_RESERVATION_ENDPOINT.startsWith("https://script.google.com/");
}
function setFormActions(){
  if(endpointReady()){
    reservationForm.action=CRUSH_RESERVATION_ENDPOINT;
    eventForm.action=CRUSH_RESERVATION_ENDPOINT;
  }
}
setFormActions();

function localDateValue(date=new Date()){
  const year=date.getFullYear();
  const month=String(date.getMonth()+1).padStart(2,"0");
  const day=String(date.getDate()).padStart(2,"0");
  return `${year}-${month}-${day}`;
}
function nextReservableDate(){
  const candidate=new Date();
  candidate.setHours(12,0,0,0);
  const currentMinutes=new Date().getHours()*60+new Date().getMinutes();
  const firstDefaultTime=standardBookingTimes.length?minutesFromTime(standardBookingTimes[0].value):minutesFromTime(reservationRules.openTime);
  // The concept should open in a neutral, bookable-looking state. If today's
  // first displayed slot has already passed, begin on the next service day
  // instead of immediately presenting the buyer with an error condition.
  if(firstDefaultTime!==null&&currentMinutes>=firstDefaultTime) candidate.setDate(candidate.getDate()+1);
  const openDays=(reservationRules.openDays||[2,3,4,5,6]).map(Number);
  for(let attempts=0;attempts<7;attempts+=1){
    if(openDays.includes(candidate.getDay())) return localDateValue(candidate);
    candidate.setDate(candidate.getDate()+1);
  }
  return localDateValue(candidate);
}
const todayValue=localDateValue();
if(bookingDate){
  bookingDate.min=todayValue;
  bookingDate.value=nextReservableDate();
  bookingDate.defaultValue=bookingDate.value;
}
const eventDateInput=eventForm?.querySelector('input[name="date"]');
if(eventDateInput){
  eventDateInput.min=todayValue;
}

const occasionCopy={
  "Just dinner":"Come in, settle in, and let the evening take its time.",
  "Date night":"A table for two, a good bottle, and no reason to rush.",
  "Anniversary":"Celebrating something? Start with a table worthy of the occasion.",
  "Business dinner":"A polished setting that still leaves room for an easy conversation.",
  "Birthday":"Bring the people. Crush can take care of the atmosphere.",
  "Celebration":"Some evenings deserve to feel a little more memorable."
};

function validateBookingWindow(){
  if(!bookingDate||!bookingTime)return true;
  const selectedDate=new Date(`${bookingDate.value}T12:00:00`);
  if(Number.isNaN(selectedDate.getTime()))return false;
  const isSpecial=specialNightConfig?.date&&bookingDate.value===specialNightConfig.date;
  const openDays=(reservationRules.openDays||[2,3,4,5,6]).map(Number);
  if(!isSpecial&&!openDays.includes(selectedDate.getDay())){
    if(reservationStatus){reservationStatus.textContent="Crush accepts standard reservations Tuesday through Saturday. Please choose another date.";reservationStatus.className="booking-status error";}
    return false;
  }
  const chosen=minutesFromTime(bookingTime.value);
  const open=minutesFromTime(isSpecial&&specialNightConfig?.openTime?specialNightConfig.openTime:reservationRules.openTime);
  const last=minutesFromTime(isSpecial&&specialNightConfig?.lastSeating?specialNightConfig.lastSeating:reservationRules.lastSeating);
  if(chosen!==null&&((open!==null&&chosen<open)||(last!==null&&chosen>last))){
    if(reservationStatus){reservationStatus.textContent="Please choose a time within the current reservation hours.";reservationStatus.className="booking-status error";}
    return false;
  }
  if(bookingDate.value===localDateValue()&&chosen!==null){
    const now=new Date();
    if(chosen<=now.getHours()*60+now.getMinutes()){
      if(reservationStatus){reservationStatus.textContent="That time has already passed. Please choose a later time or another date.";reservationStatus.className="booking-status error";}
      return false;
    }
  }
  if(reservationStatus?.classList.contains("error")&&!bookingTime.disabled){reservationStatus.textContent="";reservationStatus.className="booking-status";}
  return !bookingTime.disabled;
}
function updateBooking(){
  applySpecialNightConfig();
  const party=partyInput?.value||"2";
  const timeText=bookingTime?.options[bookingTime.selectedIndex]?.text||"";
  if(occasionMessage) occasionMessage.querySelector("p").textContent=occasionCopy[occasion?.value]||occasionCopy["Just dinner"];
  if(bookingSummary) bookingSummary.innerHTML=`<span>${party==="7"?"7+ guests":party+" guest"+(party==="1"?"":"s")}</span><span>${timeText}</span><span>Indoor dining</span>`;
  const large=party==="7";
  if(largePartyNote) largePartyNote.hidden=!large;
  const submit=document.getElementById("reservationSubmit");
  if(submit){ submit.hidden=large; submit.disabled=!large&&!validateBookingWindow(); }
}
partyButtons.forEach(btn=>btn.addEventListener("click",()=>{
  partyButtons.forEach(b=>b.classList.remove("selected"));
  btn.classList.add("selected");
  partyInput.value=btn.dataset.party;
  if(reservationStatus?.classList.contains("error")){ reservationStatus.textContent=""; reservationStatus.className="booking-status"; }
  const submit=document.getElementById("reservationSubmit");
  if(submit){ submit.disabled=false; submit.textContent=submit.dataset.originalText||"Check availability & reserve"; }
  updateBooking();
}));
[bookingDate,bookingTime,occasion].forEach(el=>el&&el.addEventListener("change",()=>{
  if(reservationStatus?.classList.contains("error")){
    reservationStatus.textContent="";
    reservationStatus.className="booking-status";
  }
  const submit=document.getElementById("reservationSubmit");
  if(submit){ submit.disabled=false; submit.textContent=submit.dataset.originalText||"Check availability & reserve"; }
  updateBooking();
}));
updateBooking();
loadOwnerSettings();

document.getElementById("switchToEvent")?.addEventListener("click",()=>{
  document.querySelector('[data-booking-tab="event"]')?.click();
  document.getElementById("eventInquiryForm")?.scrollIntoView({behavior:"smooth",block:"center"});
});

function prepSubmit(form,statusEl,button){
  if(!endpointReady()){
    statusEl.textContent="Setup needed: paste the deployed Google Apps Script Web App URL into assets/js/site.js.";
    statusEl.className="booking-status error";
    return false;
  }
  if(!form.reportValidity()) return false;
  statusEl.textContent="Sending…";
  statusEl.className="booking-status";
  button.disabled=true;
  if(!button.dataset.originalText) button.dataset.originalText=button.textContent;
  button.classList.remove("success");
  button.textContent="Submitting…";
  const token=`${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let tokenInput=form.querySelector('input[name="requestToken"]');
  if(!tokenInput){
    tokenInput=document.createElement("input");
    tokenInput.type="hidden";
    tokenInput.name="requestToken";
    form.appendChild(tokenInput);
  }
  tokenInput.value=token;
  activeSubmissionToken=token;

  // Tell the backend where this copy of the site lives. This lets the same
  // deployed Apps Script return to localhost during QA and to the production
  // Crush site after launch. The backend validates this value before using it.
  const siteBase=`${window.location.origin}${window.location.pathname.replace(/\/[^/]*$/, "/")}`;
  let callbackInput=form.querySelector('input[name="callbackUrl"]');
  if(!callbackInput){
    callbackInput=document.createElement("input");
    callbackInput.type="hidden";
    callbackInput.name="callbackUrl";
    form.appendChild(callbackInput);
  }
  callbackInput.value=new URL("reservation-result.html",siteBase).href;
  let siteBaseInput=form.querySelector('input[name="siteBaseUrl"]');
  if(!siteBaseInput){
    siteBaseInput=document.createElement("input");
    siteBaseInput.type="hidden";
    siteBaseInput.name="siteBaseUrl";
    form.appendChild(siteBaseInput);
  }
  siteBaseInput.value=siteBase;
  return token;
}
reservationForm?.addEventListener("submit",e=>{
  const btn=document.getElementById("reservationSubmit");
  if(!validateBookingWindow()){ e.preventDefault(); return; }
  const token=prepSubmit(reservationForm,reservationStatus,btn);
  if(!token) e.preventDefault(); else {
    window.trackEvent?.("reservation_submit",{location:"reservation_form"});
    startResultPolling(token);
  }
});
eventForm?.addEventListener("submit",e=>{
  const btn=document.getElementById("eventSubmit");
  const token=prepSubmit(eventForm,eventStatus,btn);
  if(!token) e.preventDefault(); else {
    window.trackEvent?.("private_event_submit",{location:"private_event_form"});
    startResultPolling(token);
  }
});

function finishSubmission(data){
  clearInterval(window.__crushResultPoll);
  clearTimeout(window.__crushResultTimeout);
  const isEvent=data.kind==="event";
  const form=isEvent?eventForm:reservationForm;
  const statusEl=isEvent?eventStatus:reservationStatus;
  const btn=document.getElementById(isEvent?"eventSubmit":"reservationSubmit");
  const message=data.message || (data.ok ? "Your request has been received." : "Please try again.");

  if(btn){
    btn.disabled=false;
    if(data.ok){
      btn.textContent=isEvent ? "Inquiry received" : "Confirmed";
      btn.classList.add("success");
    }else{
      btn.textContent=btn.dataset.originalText || (isEvent ? "Send private-event inquiry" : "Request reservation");
      btn.classList.remove("success");
    }
  }

  if(data.ok){
    window.trackEvent?.(isEvent?"private_event_success":"reservation_success",{location:isEvent?"private_event_form":"reservation_form"});
    const heading=isEvent ? "Inquiry received — not yet confirmed" : "Reservation confirmed";
    statusEl.innerHTML=`<strong>${heading}</strong><br>${message}`;
    statusEl.className="booking-status success";
    form?.reset();
    if(!isEvent){
      partyButtons.forEach(button=>button.classList.toggle("selected",button.dataset.party==="2"));
      if(partyInput) partyInput.value="2";
      if(bookingDate) bookingDate.value=nextReservableDate();
      updateBooking();
    }
  }else{
    window.trackEvent?.(isEvent?"private_event_error":"reservation_error",{location:isEvent?"private_event_form":"reservation_form"});
    statusEl.textContent=message;
    statusEl.className="booking-status error";
  }
}

window.crushReservationResult=data=>{ if(data) finishSubmission(data); };

// Primary acknowledgement channel: Apps Script completes the POST inside the
// hidden iframe, redirects that iframe back to our same-origin result page,
// and the result page sends this message to the parent window. This avoids
// relying on cross-origin JSONP timing for normal successful submissions.
window.addEventListener("message",event=>{
  if(event.origin!==window.location.origin)return;
  const data=event.data;
  if(!data||data.source!=="crush-reservation-result")return;
  if(data.requestToken && activeSubmissionToken && data.requestToken!==activeSubmissionToken)return;
  finishSubmission(data);
});

function startResultPolling(token){
  clearInterval(window.__crushResultPoll);
  clearTimeout(window.__crushResultTimeout);
  const poll=()=>{
    const script=document.createElement("script");
    script.src=`${CRUSH_RESERVATION_ENDPOINT}?action=status&token=${encodeURIComponent(token)}&callback=crushReservationResult&_=${Date.now()}`;
    script.onerror=()=>script.remove();
    document.head.appendChild(script);
    setTimeout(()=>script.remove(),5000);
  };
  poll();
  window.__crushResultPoll=setInterval(poll,1000);
  window.__crushResultTimeout=setTimeout(()=>{
    clearInterval(window.__crushResultPoll);
    const activeForm=document.querySelector(`form input[name="requestToken"][value="${CSS.escape(token)}"]`)?.form;
    const isEvent=activeForm===eventForm;
    const statusEl=isEvent?eventStatus:reservationStatus;
    const btn=document.getElementById(isEvent?"eventSubmit":"reservationSubmit");
    if(statusEl){
      statusEl.textContent="We could not confirm the result yet. Please check your email before submitting again, or contact Crush for help.";
      statusEl.className="booking-status error";
    }
    if(btn){
      btn.disabled=false;
      btn.textContent=btn.dataset.originalText || (isEvent?"Send private-event inquiry":"Check availability & reserve");
    }
  },30000);
}

// Keep the private-events route close to the reservation flow.
document.querySelectorAll("[data-open-event]").forEach(link=>link.addEventListener("click",()=>{
  document.querySelector('[data-booking-tab="event"]')?.click();
}));

// An editorial gallery that remains fully usable by keyboard and touch.
const galleryItems=[...document.querySelectorAll("[data-gallery-image]")];
const lightbox=document.getElementById("galleryLightbox");
const lightboxImage=lightbox?.querySelector("img");
const lightboxClose=lightbox?.querySelector(".lightbox-close");
const lightboxPrev=lightbox?.querySelector(".lightbox-prev");
const lightboxNext=lightbox?.querySelector(".lightbox-next");
let galleryIndex=0;
let galleryTrigger=null;
let touchStartX=0;

function showGalleryImage(index){
  if(!galleryItems.length||!lightboxImage)return;
  galleryIndex=(index+galleryItems.length)%galleryItems.length;
  const image=galleryItems[galleryIndex].querySelector("img");
  lightboxImage.src=image.currentSrc||image.src;
  lightboxImage.alt=image.alt;
}
function closeLightbox(){
  if(!lightbox)return;
  lightbox.hidden=true;
  lightbox.setAttribute("aria-hidden","true");
  document.body.classList.remove("lightbox-open");
  galleryTrigger?.focus();
}
function openLightbox(index,trigger){
  if(!lightbox)return;
  galleryTrigger=trigger;
  showGalleryImage(index);
  lightbox.hidden=false;
  lightbox.setAttribute("aria-hidden","false");
  document.body.classList.add("lightbox-open");
  lightboxClose?.focus();
}
galleryItems.forEach((item,index)=>item.addEventListener("click",()=>openLightbox(index,item)));
lightboxClose?.addEventListener("click",closeLightbox);
lightboxPrev?.addEventListener("click",()=>showGalleryImage(galleryIndex-1));
lightboxNext?.addEventListener("click",()=>showGalleryImage(galleryIndex+1));
lightbox?.addEventListener("click",event=>{if(event.target===lightbox)closeLightbox();});
lightbox?.addEventListener("touchstart",event=>{touchStartX=event.changedTouches[0].screenX;},{passive:true});
lightbox?.addEventListener("touchend",event=>{
  const distance=event.changedTouches[0].screenX-touchStartX;
  if(Math.abs(distance)>45)showGalleryImage(galleryIndex+(distance>0?-1:1));
},{passive:true});
document.addEventListener("keydown",event=>{
  if(!lightbox||lightbox.hidden)return;
  if(event.key==="Escape")closeLightbox();
  if(event.key==="ArrowLeft")showGalleryImage(galleryIndex-1);
  if(event.key==="ArrowRight")showGalleryImage(galleryIndex+1);
  if(event.key==="Tab"){
    const controls=[lightboxClose,lightboxPrev,lightboxNext].filter(Boolean);
    if(!controls.length)return;
    const first=controls[0];
    const last=controls[controls.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});
