// Barra de contacto de una línea en las fichas de libro.
// Aparece bajo la cabecera cuando la portada del libro ya no se ve (al bajar
// o al saltar a un ancla como «Préstamo en Canarias») y se oculta mientras se
// ve el bloque «… y la terapia regresiva», que ya lleva los mismos enlaces.
// Si la persona la cierra, no vuelve a salir en esa sesión del navegador.
(() => {
  const KEY = 'mtr_barra_contacto';
  const main = document.querySelector('main.book-page');
  const hero = main && main.querySelector('.book-hero');
  const header = document.querySelector('.site-header');
  if (!main || !hero || !header || !('IntersectionObserver' in window)) return;
  try { if (sessionStorage.getItem(KEY) === 'cerrada') return; } catch (e) { /* sin almacenamiento: se muestra igual */ }

  const h1 = main.querySelector('h1');
  const title = h1 ? h1.textContent.trim() : '';

  const bar = document.createElement('aside');
  bar.className = 'book-contact-bar';
  bar.setAttribute('aria-label', 'Terapia regresiva en La Laguna');
  bar.hidden = true;

  const inner = document.createElement('div');
  inner.className = 'wrap book-contact-bar-inner';

  const text = document.createElement('p');
  text.className = 'book-contact-bar-text';
  const ask = document.createElement('span');
  ask.className = 'book-contact-bar-ask';
  if (title) {
    const long = document.createElement('span');
    long.className = 'book-contact-bar-long';
    const em = document.createElement('em');
    em.textContent = title;
    long.append('¿Te resuena ', em, '?');
    const short = document.createElement('span');
    short.className = 'book-contact-bar-short';
    short.textContent = '¿Te resuena este libro?';
    ask.append(long, short);
  } else {
    ask.textContent = '¿Te resuena este libro?';
  }
  const service = document.createElement('span');
  service.className = 'book-contact-bar-service';
  const serviceLong = document.createElement('span');
  serviceLong.className = 'book-contact-bar-long';
  serviceLong.textContent = 'Terapia regresiva presencial en La Laguna (Tenerife)';
  const serviceShort = document.createElement('span');
  serviceShort.className = 'book-contact-bar-short';
  serviceShort.textContent = 'Terapia regresiva en La Laguna';
  service.append(serviceLong, serviceShort);
  text.append(ask, ' ', service);

  const link = document.createElement('a');
  link.className = 'button primary book-contact-bar-cta';
  link.href = '/contacto/';
  link.textContent = 'Contacta';

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'book-contact-bar-close';
  close.setAttribute('aria-label', 'Cerrar este aviso');
  close.textContent = '×';

  inner.append(text, link, close);
  bar.append(inner);
  header.after(bar);

  // Altura real de la cabecera (cambia entre escritorio y móvil).
  const root = document.documentElement;
  const setHeader = () => root.style.setProperty('--site-header-h', header.offsetHeight + 'px');
  setHeader();
  if ('ResizeObserver' in window) new ResizeObserver(setHeader).observe(header);
  else window.addEventListener('resize', setHeader);

  // Margen para los saltos a anclas, aunque la barra aún no se vea: tras el
  // salto aparece y no debe tapar el título de la sección.
  root.classList.add('has-book-contact-bar');

  let heroVisible = true;
  let bridgeVisible = false;
  let closed = false;
  const update = () => {
    const show = !closed && !heroVisible && !bridgeVisible;
    if (show === !bar.hidden) return;
    bar.hidden = !show;
  };

  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
  const bridge = main.querySelector('.book-bridge');
  if (bridge) new IntersectionObserver(([e]) => { bridgeVisible = e.isIntersecting; update(); }, { rootMargin: '-30% 0px -30% 0px' }).observe(bridge);

  close.addEventListener('click', () => {
    closed = true;
    try { sessionStorage.setItem(KEY, 'cerrada'); } catch (e) { /* nada */ }
    update();
    root.classList.remove('has-book-contact-bar');
    bar.remove();
    // El foco estaba en el botón que desaparece: se devuelve al título.
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  });
})();
