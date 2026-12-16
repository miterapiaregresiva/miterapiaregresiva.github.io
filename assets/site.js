document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.faq').forEach(f=>{const items=[...f.querySelectorAll('details')];items.forEach(i=>i.addEventListener('toggle',()=>{if(i.open)items.forEach(o=>{if(o!==i)o.open=false})}))});


  const webpMap={'assets/images/books/brian-weiss-a-traves-del-tiempo.jpg':'assets/images/webp/atravesdeltiempo.webp','assets/images/books/brian-weiss-los-mensajes-de-los-sabios.jpeg':'assets/images/webp/losmensajesdelos00bria.webp','assets/images/books/brian-weiss-los-milagros-existen.jpeg':'assets/images/webp/losmilagrosexist0000weis.webp','assets/images/books/brian-weiss-muchas-vidas-muchos-maestros.jpeg':'assets/images/webp/muchasvidasmucho0000weis.webp','assets/images/books/brian-weiss-muchos-cuerpos-una-misma-alma.jpeg':'assets/images/webp/muchoscuerposuna0000weis.webp','assets/images/books/helen-wambach-vida-antes-de-la-vida.jpeg':'assets/images/webp/vidaantesdelavid00wamb.webp','assets/images/books/ian-stevenson-cases-of-the-reincarnation-type.jpeg':'assets/images/webp/casesofreincarna02stev.webp','assets/images/books/ian-stevenson-children-who-remember-previous-lives.jpeg':'assets/images/webp/childrenwhoremem0000stev.webp','assets/images/books/ian-stevenson-twenty-cases-suggestive-of-reincarnation.jpeg':'assets/images/webp/twentycasessugge0000stev.webp','assets/images/books/ian-stevenson-where-reincarnation-and-biology-intersect.jpeg':'assets/images/webp/wherereincarnati0000stev.webp','assets/images/books/raymond-moody-life-after-life-french.jpg':'assets/images/webp/lavieapreslavie.webp','assets/images/branding/mi-terapia-regresiva-logo-150.png':'assets/images/webp/miterapiaregresiva.com_-150x150.webp','assets/images/branding/mi-terapia-regresiva-logo.png':'assets/images/webp/miterapiaregresiva.com_-1024x1024.webp'};
  document.querySelectorAll('img').forEach(img=>{const s=img.getAttribute('src');if(!s)return;if(webpMap[s])img.src=webpMap[s];else if(s.startsWith('assets/images/original/')&&/\.(?:jpe?g|png)$/i.test(s))img.src=s.replace('assets/images/original/','assets/images/webp/').replace(/\.(?:jpe?g|png)$/i,'.webp')});

  document.querySelectorAll('main p').forEach(p=>{const n=[...p.childNodes].filter(x=>x.nodeType!==Node.TEXT_NODE||x.textContent.trim());if(n.length===1&&n[0].nodeType===Node.ELEMENT_NODE&&n[0].tagName==='A')n[0].classList.add('button','content-link-button')});

  const hasBC=[...document.querySelectorAll('script[type="application/ld+json"]')].some(s=>s.textContent.includes('BreadcrumbList')),bc=document.querySelector('.breadcrumbs');
  if(bc&&!hasBC){const origin='https://miterapiaregresiva.com',labels=bc.textContent.split('→').map(x=>x.trim()).filter(Boolean),links=[...bc.querySelectorAll('a')],items=labels.map((name,i)=>{let item;if(i<links.length)item=origin+new URL(links[i].href,location.href).pathname;else item=origin+location.pathname;return{'@type':'ListItem',position:i+1,name,item}}),s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items});document.head.appendChild(s)}

  if(!document.querySelector('.whatsapp-float')){const a=document.createElement('a');a.className='whatsapp-float';a.href='https://wa.me/34650805613?text=Hola%2C%20quisiera%20informaci%C3%B3n%20sobre%20las%20sesiones%20de%20terapia%20regresiva.';a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Contactar por WhatsApp');a.textContent='WhatsApp';document.body.appendChild(a)}

  document.querySelectorAll('.site-footer').forEach(f=>{const nav=f.querySelector('nav[aria-label="Recursos y legal"]');if(nav&&!nav.querySelector('a[href$="licencias-de-recursos/"]')){const a=document.createElement('a');a.href='licencias-de-recursos/';a.textContent='Licencias de recursos';nav.appendChild(a)}if(f.querySelector('.footer-legal'))return;const box=document.createElement('div');box.className='wrap footer-legal';box.innerHTML='<p>© 2023–2026 Mi Terapia Regresiva · Código bajo <a href="https://github.com/miterapiaregresiva/miterapiaregresiva.github.io/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">GNU AGPL v3.0</a></p><p class="footer-seal"><a href="https://gofiodesign.eu/" rel="noopener" title="Gofio Design"><img src="/assets/images/branding/gofio-design-sol.svg" alt="Gofio Design" width="40" height="40" loading="lazy" decoding="async"></a></p>';f.appendChild(box)});

  if(!document.getElementById('sprint-4-styles')){const s=document.createElement('style');s.id='sprint-4-styles';s.textContent='.footer-legal{margin-top:2rem;padding-top:1.25rem;border-top:1px solid var(--line);font-size:.84rem}.footer-legal p{margin:0}.content-link-button{margin-top:.2rem;min-height:48px}.card .content-link-button{margin-top:.35rem}.whatsapp-float{position:fixed;right:max(1rem,env(safe-area-inset-right));bottom:max(1rem,env(safe-area-inset-bottom));z-index:50;min-width:58px;height:58px;padding:0 1rem;border-radius:999px;display:flex;align-items:center;justify-content:center;background:#167d3f;color:#fff;font-weight:750;text-decoration:none;box-shadow:0 12px 30px rgba(24,93,50,.28);animation:wa-pop .45s ease-out both,wa-pulse 1.7s ease-in-out 1.5s 2}.whatsapp-float::before{content:"¿Hablamos?";position:absolute;right:calc(100% + .7rem);white-space:nowrap;background:#fff;color:var(--text);border:1px solid var(--line);border-radius:999px;padding:.42rem .72rem;font-size:.88rem;font-weight:650;box-shadow:0 8px 22px rgba(55,34,63,.12);opacity:0;pointer-events:none;animation:wa-tip 7s ease 1.1s 1 both}.whatsapp-float:hover,.whatsapp-float:focus-visible{background:#0e6b37}.whatsapp-float:hover::before,.whatsapp-float:focus-visible::before{opacity:1;animation:none}@keyframes wa-pop{from{opacity:0;transform:translateY(18px) scale(.85)}to{opacity:1;transform:none}}@keyframes wa-pulse{0%,100%{box-shadow:0 12px 30px rgba(24,93,50,.28)}50%{box-shadow:0 12px 30px rgba(24,93,50,.28),0 0 0 9px rgba(37,211,102,.16)}}@keyframes wa-tip{0%,100%{opacity:0;transform:translateX(8px)}12%,72%{opacity:1;transform:none}}@media(max-width:700px){.content-link-button{width:100%}.whatsapp-float{width:56px;min-width:56px;height:56px;padding:0;font-size:0}.whatsapp-float::before{display:none}.whatsapp-float::after{content:"";width:30px;height:30px;background-repeat:no-repeat;background-position:center;background-size:contain;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Cpath fill=%27white%27 d=%27M16.75 2.25c-7.1 0-12.87 5.76-12.87 12.86 0 2.27.6 4.49 1.73 6.44L3.77 28.25l6.86-1.8a12.87 12.87 0 1 0 6.12-24.2zm0 23.33c-1.94 0-3.84-.53-5.49-1.54l-.39-.23-4.07 1.07 1.09-3.97-.26-.41a10.42 10.42 0 1 1 9.12 5.08zm5.72-7.81c-.31-.16-1.85-.91-2.14-1.02-.29-.1-.5-.16-.71.16-.21.31-.81 1.02-.99 1.23-.18.21-.37.24-.68.08-.31-.16-1.32-.49-2.51-1.55-.93-.83-1.55-1.85-1.73-2.16-.18-.31-.02-.48.14-.64.14-.14.31-.37.47-.55.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.25-.63-.51-.54-.71-.55h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.12 3.03 1.28 3.24c.16.21 2.21 3.37 5.35 4.73.75.32 1.33.52 1.78.66.75.24 1.43.21 1.97.13.6-.09 1.85-.76 2.11-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37z%27/%3E%3C/svg%3E")}}@media(prefers-reduced-motion:reduce){.whatsapp-float,.whatsapp-float::before{animation:none}}';document.head.appendChild(s)}
});
// Correos: la dirección va codificada en data-m (base64 del texto invertido)
// para que no aparezca en el HTML; se compone aquí al cargar la página.
document.querySelectorAll('a[data-m]').forEach(a=>{let m;try{m=new TextDecoder().decode(Uint8Array.from(atob(a.dataset.m),c=>c.charCodeAt(0))).split('').reverse().join('')}catch(e){return}const q=[];if(a.dataset.subject)q.push('subject='+encodeURIComponent(a.dataset.subject));if(a.hasAttribute('data-page')){const u=new URL(location.href);u.searchParams.delete('interno');q.push('body='+encodeURIComponent('Página: '+u.href+'\n\nDescribe el error:\n'))};a.href='mailto:'+m+(q.length?'?'+q.join('&'):'');a.querySelectorAll('[data-mail-text]').forEach(t=>t.textContent=m)});
// Cabecera móvil: el botón «Menú» pliega y despliega la navegación (≤700 px).
document.querySelectorAll('.site-header').forEach(header=>{
  const nav=header.querySelector('.nav'),menu=header.querySelector('.menu'),button=header.querySelector('.mobile-menu-toggle');
  if(!nav||!menu||!button)return;
  nav.classList.add('mobile-nav-enhanced');
  const setOpen=open=>{
    nav.classList.toggle('mobile-menu-open',open);
    button.setAttribute('aria-expanded',String(open));
    const label=button.querySelector('.mobile-menu-label'),icon=button.querySelector('.mobile-menu-icon');
    if(label)label.textContent=open?'Cerrar':'Menú';
    if(icon)icon.textContent=open?'×':'☰';
  };
  const close=(restoreFocus=false)=>{
    if(!nav.classList.contains('mobile-menu-open'))return;
    setOpen(false);
    if(restoreFocus)button.focus();
  };
  button.addEventListener('click',()=>setOpen(!nav.classList.contains('mobile-menu-open')));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))close(false)});
  document.addEventListener('click',e=>{if(!nav.contains(e.target))close(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)});
});
// Analítica: eventos de contacto explícitos (correo, WhatsApp y teléfono de
// la consulta). Delegación en document para que cubra todas las páginas, los
// enlaces creados por JS y el botón flotante. Sin preventDefault ni retrasos:
// el enlace se abre igual. Si GA no está cargado (otro dominio o sin
// consentimiento; consent.js marca window.mtrGaActivo) no se hace nada, así
// no quedan en cola clics anteriores a aceptar. No cuenta el correo de Gofio Design
// («Notificar un error»), ni los teléfonos y correos de las bibliotecas.
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href]');
  if(!a||typeof window.gtag!=='function'||!window.mtrGaActivo)return;
  const href=a.getAttribute('href')||'';
  if(/gofiodesign/i.test(href))return;
  const ubicacion=a.classList.contains('whatsapp-float')?'boton_flotante':a.closest('header')?'cabecera':a.closest('footer')?'pie':'contenido';
  const datos=metodo=>({metodo,ubicacion,pagina:location.pathname});
  if(/^mailto:miterapiaregresiva@/i.test(href))window.gtag('event','contacto_email',datos('email'));
  else if(/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)&&/34650805613/.test(href))window.gtag('event','contacto_whatsapp',datos('whatsapp'));
  else if(/^tel:\+?(34)?650805613$/i.test(href.replace(/[\s.-]/g,'')))window.gtag('event','contacto_telefono',datos('telefono'));
},{capture:true});
