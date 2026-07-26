/* Zenta — après hydratation Framer : retire avis/partenaires, traduit le hero animé, ajoute jour+heure. */
(function(){
  var KILL=/^(Testimonials?|About Partners Wrap)$/;
  var TESTI=/(best dental experience|used to dread|top-notch|found a dentist I trust|full restorative treatment)/i;
  // masquage CSS robuste : FAQ + Offres (survit à l'hydratation)
  function injectCSS(){
    if(document.getElementById('zenta-fix-css')) return;
    var css=[
      '[data-framer-name="FAQ"]{display:none !important}',
      '[data-framer-name="FAQ List"]{display:none !important}',
      '[data-framer-name="Offers"]{display:none !important}',
      '[data-framer-name*="Pricing"]{display:none !important}'
    ].join('');
    var st=document.createElement('style'); st.id='zenta-fix-css'; st.textContent=css;
    (document.head||document.documentElement).appendChild(st);
  }
  // remplacer le TEXTE d'un élément sans casser ses <span> stylés
  function setTxt(el,val){
    var walk=function(n){for(var i=0;i<n.childNodes.length;i++){var c=n.childNodes[i];
      if(c.nodeType===3 && c.nodeValue && c.nodeValue.trim()){c.nodeValue=val;
        for(var j=i+1;j<n.childNodes.length;j++){var d=n.childNodes[j];
          if(d.nodeType===3&&d.nodeValue&&d.nodeValue.trim()) d.nodeValue='';}
        return true;}
      if(c.nodeType===1 && walk(c))return true;}return false;};
    if(!walk(el)) el.textContent=val;
  }
  var NAV={ 'About':'À propos','Services':'Soins','Team':'Équipe','Contact Us':'Contact','Contact us':'Contact' };
  function fixNav(){
    document.querySelectorAll('nav a, header a, [data-framer-name*="Nav"] a, [data-framer-name*="Menu"] a, [data-framer-name*="Header"] a').forEach(function(a){
      var t=(a.textContent||'').replace(/\s+/g,' ').trim();
      var h=a.getAttribute('href')||'';
      if(t==='Offers'||t==='FAQ'||t==='Faq'||/#offers|#faq/i.test(h)){ (a.closest('li')||a).style.display='none'; a.style.display='none'; return; }
      if(NAV[t]){ setTxt(a,NAV[t]); }
    });
  }
  function main(){ return document.querySelector('main[data-framer-root]')||document.querySelector('main'); }
  function topOfMain(el){ var m=main(); if(!m) return el; var p=el; while(p&&p.parentElement&&p.parentElement!==m) p=p.parentElement; return (p&&p.parentElement===m)?p:null; }
  function hide(el){ if(el) el.style.display='none'; }
  var SPLIT={
    "Wecareaboutyoursmile.":"Nous prenons soin de votre sourire.",
    "Wecareaboutyoursmile":"Nous prenons soin de votre sourire",
    "Services":"Soins","Team":"Équipe","Contact":"Contact","AboutUs":"À propos",
    "BookaVisit":"Prendre rendez-vous","MeetTheTeam":"Rencontrez l'équipe",
    "MeetTheFounder":"Rencontrez la fondatrice","CurrentOffers":"Offres du moment",
    "ServicesWeOffer":"Nos soins"
  };
  function fixSplit(){
    document.querySelectorAll('h1,h2,h3,h4,p,a,div').forEach(function(el){
      if(el.getAttribute('data-frfixed')==='1') return;
      var leaves=[].filter.call(el.children,function(c){return c.tagName==='SPAN'&&c.children.length===0&&(c.textContent||'').length>=1&&(c.textContent||'').length<=20&&(c.textContent||'').indexOf(' ')<0;});
      if(leaves.length<3) return;
      var txt=leaves.map(function(s){return s.textContent;}).join('');
      var key=txt.replace(/\s+/g,'');
      while(key.length%2===0 && key.length>0 && key.slice(0,key.length/2)===key.slice(key.length/2)) key=key.slice(0,key.length/2);
      var fr=SPLIT[key]; if(!fr) return;
      var cs=window.getComputedStyle(leaves[0]);
      var sp=document.createElement('span');
      sp.textContent=fr; sp.style.color=cs.color; sp.style.fontFamily=cs.fontFamily;
      sp.style.fontSize=cs.fontSize; sp.style.fontWeight=cs.fontWeight; sp.style.letterSpacing=cs.letterSpacing;
      el.innerHTML=''; el.appendChild(sp); el.setAttribute('data-frfixed','1');
    });
  }
  function addBooking(){
    if(document.getElementById('zenta-booking')) return;
    var form=document.querySelector('form'); if(!form) return;
    var sub=form.querySelector('button[type="submit"],input[type="submit"],[data-framer-name="Submit"]')||form.lastElementChild;
    var wrap=document.createElement('div'); wrap.id='zenta-booking';
    wrap.innerHTML='<div class="zb-field"><label>Jour souhaité</label><input type="date"></div>'+
      '<div class="zb-field"><label>Heure souhaitée</label><select>'+
      '<option>09:00</option><option>10:00</option><option>11:00</option><option>14:00</option>'+
      '<option>15:00</option><option>16:00</option><option>17:00</option></select></div>';
    if(sub&&sub.parentElement) sub.parentElement.insertBefore(wrap,sub); else form.appendChild(wrap);
  }
  var LOGO="/export-kader10-framer-website-mrzfwfoi/assets/framer/images/nlDAVGXHzl0E1n6jsEZKonrrg0.png";
  function forceLogo(){
    document.querySelectorAll('img[src*="nlDAVG"]').forEach(function(img){
      if(img.getAttribute('srcset')) img.removeAttribute('srcset');
      if((img.getAttribute('src')||'').indexOf('framerusercontent')>=0) img.setAttribute('src',LOGO);
    });
  }
  function isHero(s){ var m=main(); return s && m && s===m.firstElementChild; }
  function killSection(el){ var s=topOfMain(el); if(isHero(s)){ hide(el); return; } hide(s); hide(el); }
  function apply(){
    injectCSS();
    forceLogo();
    fixNav();
    document.querySelectorAll('[data-framer-name]').forEach(function(el){
      if(KILL.test((el.getAttribute('data-framer-name')||'').trim())){ killSection(el); }
    });
    // cartes témoignage détectées par contenu
    document.querySelectorAll('[data-framer-name],figure,blockquote').forEach(function(el){
      if(el.offsetParent===null) return;
      if(TESTI.test(el.textContent||'')){ killSection(el); }
    });
    fixSplit();
    addBooking();
    document.querySelectorAll('a[href*="framer.com"],a[href*="cerberus"]').forEach(function(a){ a.style.display='none'; });
  }
  var _t=null;
  function _schedule(){ if(_t) return; _t=setTimeout(function(){ _t=null; apply(); }, 180); }
  function boot(){ apply(); [300,800,1600,3000,5000].forEach(function(ms){setTimeout(apply,ms);});
    var obs=new MutationObserver(_schedule);
    try{ obs.observe(document.body,{childList:true,subtree:true}); }catch(e){}
    setTimeout(function(){ try{obs.disconnect();}catch(e){} }, 14000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
