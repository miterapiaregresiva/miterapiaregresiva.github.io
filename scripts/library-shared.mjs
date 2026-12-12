// Datos y piezas comunes de la Biblioteca y de los estantes de las páginas de
// autor: carga de las fichas, ejemplares en Canarias, tarjetas y estantes.
import { readFile, readdir, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const ROOT = resolve(process.cwd());
export const SITE = 'https://miterapiaregresiva.com';
export const FALLBACK_COVER = '/assets/images/books/portada-no-disponible.webp';

// Orden de los estantes: primero los autores más buscados, después el resto.
export const AUTHOR_ORDER = ['brian-weiss', 'michael-newton', 'raymond-a-moody', 'helen-wambach', 'ian-stevenson', 'edith-fiore', 'roger-j-woolger', 'morris-netherton', 'winafred-blake-lucas', 'hans-tendam', 'joel-l-whitton'];
export const TOPIC_ORDER = ['Regresión y vidas pasadas', 'Vida entre vidas', 'Métodos y práctica', 'Investigación de casos', 'Experiencias cercanas a la muerte', 'Relajación y meditación'];

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const slugify = s => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
// Orden alfabético sin artículos iniciales («Los mensajes…» va en la M).
export const sortKey = t => fold(t).replace(/^(el|la|los|las|un|una|the|a)\s+/, '');
const exists = p => access(p).then(() => true, () => false);

export const url = d => `/autores/${d.authors[0].slug}/libros/${d.slug}/`;
export const authorsText = d => d.authors.map(a => a.name).join(' y ');
export const searchText = d => fold([d.title, d.original_title, authorsText(d), ...(d.topics || [])].filter(Boolean).join(' '));

export const byTitle = (a, b) => sortKey(a.title).localeCompare(sortKey(b.title), 'es');
// Dentro de cada estante, primero los libros con más ejemplares en Canarias
// (suelen ser las obras más conocidas), después los que tienen portada.
export const shelfOrder = (a, b) => (b._copies - a._copies) || (Boolean(b.cover) - Boolean(a.cover)) || byTitle(a, b);

// Todas las fichas, con `_copies`: ejemplares en Canarias según RED BICA.
export async function loadBooks() {
  const base = resolve(ROOT, 'data/book-pages');
  const books = [];
  for (const dir of await readdir(base, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of await readdir(join(base, dir.name))) {
      if (!f.endsWith('.json')) continue;
      const d = JSON.parse(await readFile(join(base, dir.name, f), 'utf8'));
      if (!d.topics?.length) throw new Error(`${dir.name}/${f}: falta «topics».`);
      for (const t of d.topics) if (!TOPIC_ORDER.includes(t)) throw new Error(`${dir.name}/${f}: tema desconocido «${t}».`);
      books.push(d);
    }
  }
  const availability = new Map();
  for (const d of books) {
    d._copies = 0;
    if (d.availability_enabled === false) continue;
    const src = d.availability_source || `/data/availability/${d.authors[0].slug}.json`;
    if (!availability.has(src)) {
      const file = resolve(ROOT, src.replace(/^\//, ''));
      availability.set(src, await exists(file) ? JSON.parse(await readFile(file, 'utf8')) : null);
    }
    const data = availability.get(src);
    d._copies = data?.works?.[d.work_slug]?.copies ?? (data?.records || []).filter(r => r.work_slug === d.work_slug).reduce((n, r) => n + (r.copies_total || 0), 0);
  }
  return books;
}

export function card(d, { showAuthor = true } = {}) {
  const hasCover = Boolean(d.cover?.src);
  const original = d.original_title && !fold(d.original_title).startsWith(fold(d.title)) ? `<span class="library-card-original">${esc(d.original_title)}</span>` : '';
  const author = showAuthor ? `<span class="library-card-author">${esc(authorsText(d))}</span>` : '';
  const loan = d._copies > 0 ? `<span class="library-card-loan">En bibliotecas de Canarias</span>` : '';
  return `<li class="library-card" data-search="${esc(searchText(d))}"><a href="${url(d)}"><span class="library-card-cover"><img src="${esc(hasCover ? d.cover.src : FALLBACK_COVER)}" alt="" width="160" height="240" loading="lazy" decoding="async"></span><span class="library-card-title">${esc(d.title)}</span>${original}${author}${loan}</a></li>`;
}

// `level` permite usar el estante bajo un h2 (h3) o como sección propia (h2).
export function shelf({ id, title, href, list, note, level = 3, showAuthor = true }) {
  const heading = href ? `<a href="${href}">${esc(title)}</a>` : esc(title);
  return `<section class="library-shelf" aria-labelledby="${id}"><div class="library-shelf-head"><h${level} id="${id}">${heading}</h${level}><span class="library-shelf-count" data-shelf-count>${plural(list.length, 'libro', 'libros')}</span></div>${note ? `<p class="library-shelf-note">${esc(note)}</p>` : ''}<div class="library-shelf-row"><ul class="library-books" tabindex="0" aria-label="${esc(title)}">${list.map(d => card(d, { showAuthor })).join('')}</ul></div></section>`;
}
