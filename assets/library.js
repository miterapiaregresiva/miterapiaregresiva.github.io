// Biblioteca: vistas (autores, temas, A–Z), búsqueda y flechas de los estantes.
// Sin JavaScript la página muestra los estantes por autor, que ya son HTML.
// Flechas de los estantes: en la Biblioteca y en las páginas de autor.
const updateShelfArrows = (() => {
  const rows = [...document.querySelectorAll('.library-shelf-row')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update(row) {
    const list = row.querySelector('.library-books');
    const max = list.scrollWidth - list.clientWidth;
    const [prev, next] = row.querySelectorAll('.library-shelf-arrow');
    const overflow = max > 2;
    prev.hidden = next.hidden = !overflow;
    list.tabIndex = overflow ? 0 : -1;
    prev.disabled = list.scrollLeft <= 2;
    next.disabled = list.scrollLeft >= max - 2;
  }
  rows.forEach(row => {
    const list = row.querySelector('.library-books');
    const mk = (cls, label, text) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `library-shelf-arrow ${cls}`; b.setAttribute('aria-label', label); b.textContent = text;
      row.append(b);
      return b;
    };
    const prev = mk('prev', 'Ver libros anteriores', '‹');
    const next = mk('next', 'Ver más libros', '›');
    const step = () => Math.max(220, list.clientWidth * 0.8);
    prev.addEventListener('click', () => list.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => list.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    list.addEventListener('scroll', () => update(row), { passive: true });
    list.addEventListener('keydown', e => {
      if (e.target !== list) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
  });
  const all = () => rows.forEach(r => { if (r.offsetParent) update(r); });
  addEventListener('resize', all, { passive: true });
  addEventListener('load', all);
  requestAnimationFrame(all);
  return all;
})();

(() => {
  const root = document.querySelector('[data-library]');
  if (!root) return;
  const tools = root.querySelector('[data-library-tools]');
  const input = root.querySelector('#library-search');
  const countEl = root.querySelector('[data-library-count]');
  const empty = root.querySelector('[data-library-empty]');
  const queryEl = root.querySelector('[data-library-query]');
  const archive = root.querySelector('[data-archive-search]');
  const views = [...root.querySelectorAll('[data-view]')];
  const buttons = [...root.querySelectorAll('[data-view-button]')];
  const initialCount = countEl.textContent;
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  tools.hidden = false;
  let current = 'authors';

  function show(view, remember) {
    if (!views.some(v => v.dataset.view === view)) view = 'authors';
    current = view;
    views.forEach(v => { v.hidden = v.dataset.view !== view; });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.viewButton === view)));
    if (remember) store.set('biblioteca-vista', view);
    filter();
  }

  function filter() {
    const q = fold(input.value);
    const view = views.find(v => v.dataset.view === current);
    const items = [...view.querySelectorAll('[data-search]')];
    const seen = new Set();
    items.forEach(li => {
      const match = !q || li.dataset.search.includes(q);
      li.hidden = !match;
      if (match) seen.add(li.querySelector('a').getAttribute('href'));
    });
    view.querySelectorAll('.library-shelf, .library-az-group').forEach(s => {
      const visible = s.querySelectorAll('[data-search]:not([hidden])').length;
      s.hidden = visible === 0;
      const c = s.querySelector('[data-shelf-count]');
      if (c) c.textContent = `${visible} ${visible === 1 ? 'libro' : 'libros'}`;
    });
    const alpha = view.querySelector('.library-alpha');
    if (alpha) alpha.querySelectorAll('a').forEach(a => {
      const group = view.querySelector(a.getAttribute('href'));
      a.hidden = Boolean(group && group.hidden);
    });
    const n = seen.size;
    countEl.textContent = q ? (n ? `${n} ${n === 1 ? 'libro encontrado' : 'libros encontrados'} con «${input.value.trim()}».` : '') : initialCount;
    empty.hidden = n > 0;
    queryEl.textContent = input.value.trim();
    archive.href = 'https://archive.org/search?query=' + encodeURIComponent(input.value.trim() || 'terapia regresiva');
    requestAnimationFrame(updateShelfArrows);
  }

  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.viewButton, true)));
  input.addEventListener('input', filter);

  // ?tema=… abre la vista por temas filtrada; si no, la última vista usada.
  const params = new URLSearchParams(location.search);
  if (params.get('tema')) { input.value = params.get('tema'); show('topics', false); }
  else if (params.get('q')) { input.value = params.get('q'); show(store.get('biblioteca-vista') || 'authors', false); }
  else show(store.get('biblioteca-vista') || 'authors', false);
})();
