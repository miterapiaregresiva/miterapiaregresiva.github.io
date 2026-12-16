/* Consentimiento de cookies analíticas (RGPD/LOPDGDD, guía de cookies AEPD).
   - Google Consent Mode v2: todo empieza denegado («default») y solo se
     actualiza a «granted» si la persona acepta. Modo básico: gtag.js no se
     descarga hasta que hay consentimiento, así que sin aceptar no sale
     ninguna petición hacia Google.
   - La elección se guarda en localStorage (técnica, exenta) durante 12 meses,
     con un identificador aleatorio, la fecha y la versión del aviso, como
     registro de consentimiento que la persona puede consultar.
   - «Rechazar» y «Aceptar» tienen el mismo estilo, tamaño y posición. */
(()=>{
  const GA_ID='G-D6RN3KSVRV';
  const KEY='mtr_consent';
  const NOTICE_VERSION=2;
  const MAX_AGE=365*24*60*60*1000;
  const POLICY='/politica-de-cookies/';
  // GA solo mide en el dominio de producción: copias locales, vistas previas
  // o cualquier otro dominio no cargan gtag.js ni envían datos a la propiedad.
  const MTR_HOST_OK=/^(www\.)?miterapiaregresiva\.com$/.test(location.hostname);

  // Tráfico interno sin depender de la IP: abrir cualquier página con
  // ?interno=1 marca este navegador (localStorage, técnico) y ?interno=0 lo
  // desmarca. El parámetro se quita de la barra de direcciones para que no
  // llegue a GA, al enlace «Notificar un error» ni a lo que se copie o comparta.
  (()=>{
    try{
      const p=new URLSearchParams(location.search);
      if(!p.has('interno'))return;
      if(p.get('interno')==='1')localStorage.setItem('mtr_interno','1');
      if(p.get('interno')==='0')localStorage.removeItem('mtr_interno');
      p.delete('interno');
      const q=p.toString();
      history.replaceState(history.state,'',location.pathname+(q?`?${q}`:'')+location.hash);
    }catch{}
  })();

  // Consent Mode v2: valores por defecto antes de cualquier etiqueta de Google.
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
  window.gtag('consent','default',{
    ad_storage:'denied',
    ad_user_data:'denied',
    ad_personalization:'denied',
    analytics_storage:'denied',
    functionality_storage:'denied',
    personalization_storage:'denied',
    security_storage:'granted',
    wait_for_update:500
  });
  window.gtag('set','ads_data_redaction',true);

  const readRecord=()=>{
    try{
      const v=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!v||(v.analytics!=='granted'&&v.analytics!=='denied'))return null;
      if(!v.date||Date.now()-Date.parse(v.date)>MAX_AGE)return null;
      return v;
    }catch{return null}
  };
  const read=()=>readRecord()?.analytics||null;
  const newId=()=>{
    try{return crypto.randomUUID()}catch{return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}
  };
  const save=value=>{
    const prev=readRecord();
    const record={analytics:value,date:new Date().toISOString(),id:prev?.id||newId(),v:NOTICE_VERSION};
    try{localStorage.setItem(KEY,JSON.stringify(record))}catch{}
    return record;
  };

  let loaded=false;
  const grant=()=>{
    window.gtag('consent','update',{analytics_storage:'granted'});
    if(loaded||!MTR_HOST_OK)return;
    loaded=true;
    let mtrInterno=false;
    try{mtrInterno=localStorage.getItem('mtr_interno')==='1'}catch{}
    const config={allow_google_signals:false,allow_ad_personalization_signals:false};
    if(mtrInterno)config.traffic_type='internal';
    window.gtag('js',new Date());
    window.gtag('config',GA_ID,config);
    window.mtrGaActivo=true;
    const s=document.createElement('script');
    s.async=true;
    s.src=`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  };
  const deny=()=>window.gtag('consent','update',{analytics_storage:'denied'});

  const clearAnalyticsCookies=()=>{
    const host=location.hostname;
    const domains=['',host,`.${host}`,`.${host.split('.').slice(-2).join('.')}`];
    document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>n==='_ga'||n.startsWith('_ga_')||n==='_gid').forEach(name=>{
      domains.forEach(d=>{document.cookie=`${name}=; Max-Age=0; path=/${d?`; domain=${d}`:''}`});
    });
  };

  const ensureStyles=()=>{
    if(document.getElementById('mtr-consent-css')||document.querySelector('link[href*="consent.css"]'))return;
    const l=document.createElement('link');
    l.id='mtr-consent-css';l.rel='stylesheet';l.href='/assets/consent.css?v=20261211-2';
    document.head.appendChild(l);
  };

  let banner=null;
  let opener=null;
  const closeBanner=()=>{
    banner?.remove();banner=null;
    document.documentElement.classList.remove('consent-banner-open');
    if(opener&&document.contains(opener))opener.focus();
    opener=null;
  };
  const showBanner=(fromUser=false)=>{
    ensureStyles();
    if(banner)return banner.querySelector('button')?.focus();
    opener=fromUser?document.activeElement:null;
    banner=document.createElement('section');
    banner.className='consent-banner';
    banner.id='mtr-consent-banner';
    banner.setAttribute('role','dialog');
    banner.setAttribute('aria-modal','false');
    banner.setAttribute('aria-labelledby','mtr-consent-title');
    banner.setAttribute('aria-describedby','mtr-consent-text');
    banner.innerHTML=`<h2 class="consent-title" id="mtr-consent-title">Cookies de analítica</h2><p class="consent-text" id="mtr-consent-text">Usamos <strong>Google Analytics</strong> para saber, de forma agregada, cómo se usa la web y mejorarla. Solo lo activamos si lo aceptas. Si lo rechazas, la web funciona igual. Puedes cambiar tu elección cuando quieras desde «Configurar cookies», al pie de cada página. <a href="${POLICY}">Política de cookies</a>.</p><div class="consent-actions"><button type="button" class="button consent-button" id="mtr-consent-reject" data-consent="denied">Rechazar</button><button type="button" class="button consent-button" id="mtr-consent-accept" data-consent="granted">Aceptar</button></div>`;
    banner.addEventListener('click',e=>{
      const b=e.target.closest('[data-consent]');
      if(!b)return;
      const value=b.dataset.consent;
      const previous=read();
      save(value);
      closeBanner();
      if(value==='granted')grant();
      else{
        deny();
        clearAnalyticsCookies();
        if(previous==='granted'||loaded)location.reload();
      }
      updateStatus();
    });
    banner.addEventListener('keydown',e=>{if(e.key==='Escape'&&read())closeBanner()});
    document.body.appendChild(banner);
    document.documentElement.classList.add('consent-banner-open');
    if(fromUser)banner.querySelector('button')?.focus();
  };

  const fmtDate=iso=>{
    try{return new Date(iso).toLocaleString('es-ES',{dateStyle:'long',timeStyle:'short'})}catch{return iso}
  };
  const updateStatus=()=>{
    const rec=readRecord();
    const state=rec?.analytics||null;
    document.querySelectorAll('[data-consent-status]').forEach(el=>{
      el.textContent=state==='granted'?'Has aceptado la analítica.':state==='denied'?'Has rechazado la analítica.':'Aún no has elegido.';
    });
    document.querySelectorAll('[data-consent-record]').forEach(el=>{
      el.textContent=rec?`Fecha: ${fmtDate(rec.date)} · Identificador: ${rec.id||'—'}`:'Sin registro en este navegador.';
    });
  };

  // Respaldo: si alguna página no tiene el enlace en el HTML, se añade al pie.
  const addFooterLink=()=>{
    if(document.querySelector('.site-footer .consent-open'))return;
    const legal=document.querySelector('.footer-legal p');
    if(!legal)return;
    const b=document.createElement('button');
    b.type='button';b.className='consent-open consent-link';b.textContent='Configurar cookies';
    legal.append(' · ',b);
  };

  // Botón flotante abajo a la izquierda (WhatsApp ocupa la derecha).
  const COOKIE_ICON='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.3A9 9 0 1 1 11.7 3a3 3 0 0 0 3.8 3.8 3 3 0 0 0 3.8 3.8c.5.6 1.1 1.2 1.7 1.7z"/><circle cx="8.5" cy="9.5" r=".9" fill="currentColor"/><circle cx="8" cy="15" r=".9" fill="currentColor"/><circle cx="13" cy="13" r=".9" fill="currentColor"/><circle cx="15.5" cy="17" r=".9" fill="currentColor"/></svg>';
  const addFloatingButton=()=>{
    if(document.querySelector('.consent-float'))return;
    const b=document.createElement('button');
    b.type='button';b.className='consent-open consent-float';
    b.setAttribute('aria-label','Configurar cookies');
    b.innerHTML=`${COOKIE_ICON}<span class="consent-float-label" aria-hidden="true">Configurar cookies</span>`;
    document.body.appendChild(b);
  };

  document.addEventListener('click',e=>{
    if(e.target.closest('.consent-open')){e.preventDefault();showBanner(true)}
  });

  const init=()=>{
    ensureStyles();
    addFooterLink();
    addFloatingButton();
    updateStatus();
    const state=read();
    if(state==='granted')grant();
    else if(state===null||location.hash==='#configurar-cookies')showBanner();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
