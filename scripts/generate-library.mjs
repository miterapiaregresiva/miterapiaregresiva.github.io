#!/usr/bin/env node
// Genera la página de la Biblioteca (/biblioteca-de-terapia-regresiva/) a
// partir de las fichas de data/book-pages/ y de la disponibilidad de RED BICA.
//
// Uso: node scripts/generate-library.mjs
//
// El HTML queda completo sin JavaScript (estantes por autor). assets/library.js
// añade la búsqueda y las vistas por temas y A–Z.
import { readFile, writeFile, readdir, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const SITE = 'https://miterapiaregresiva.com';
const FALLBACK_COVER = '/assets/images/books/portada-no-disponible.webp';
const OUT = 'biblioteca-de-terapia-regresiva/index.html';

// Orden de los estantes: primero los autores más buscados, después el resto.
const AUTHOR_ORDER = ['brian-weiss', 'michael-newton', 'raymond-a-moody', 'helen-wambach', 'ian-stevenson', 'edith-fiore', 'roger-j-woolger', 'morris-netherton', 'winafred-blake-lucas', 'hans-tendam', 'joel-l-whitton'];
const TOPIC_ORDER = ['Regresión y vidas pasadas', 'Vida entre vidas', 'Métodos y práctica', 'Investigación de casos', 'Experiencias cercanas a la muerte', 'Relajación y meditación'];

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const exists = p => access(p).then(() => true, () => false);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const slugify = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Orden alfabético sin artículos iniciales («Los mensajes…» va en la M).
const sortKey = t => fold(t).replace(/^(el|la|los|las|un|una|the|a)\s+/, '');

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

// Ejemplares en Canarias por obra, según el último refresco de RED BICA.
const availability = new Map();
async function copiesFor(d) {
  if (d.availability_enabled === false) return 0;
  const src = d.availability_source || `/data/availability/${d.authors[0].slug}.json`;
  if (!availability.has(src)) {
    const file = resolve(ROOT, src.replace(/^\//, ''));
    availability.set(src, await exists(file) ? JSON.parse(await readFile(file, 'utf8')) : null);
  }
  const work = availability.get(src)?.works?.[d.work_slug];
  return work?.copies ?? (availability.get(src)?.records || []).filter(r => r.work_slug === d.work_slug).reduce((n, r) => n + (r.copies_total || 0), 0);
}
for (const d of books) d._copies = await copiesFor(d);

const url = d => `/autores/${d.authors[0].slug}/libros/${d.slug}/`;
const authorsText = d => d.authors.map(a => a.name).join(' y ');

function card(d) {
  const hasCover = Boolean(d.cover?.src);
  const search = fold([d.title, d.original_title, authorsText(d), ...d.topics].filter(Boolean).join(' '));
  const original = d.original_title && !fold(d.original_title).startsWith(fold(d.title)) ? `<span class="library-card-original">${esc(d.original_title)}</span>` : '';
  const loan = d._copies > 0 ? `<span class="library-card-loan">En bibliotecas de Canarias</span>` : '';
  return `<li class="library-card" data-search="${esc(search)}"><a href="${url(d)}"><img src="${esc(hasCover ? d.cover.src : FALLBACK_COVER)}" alt="" width="160" height="240" loading="lazy" decoding="async"><span class="library-card-title">${esc(d.title)}</span>${original}<span class="library-card-author">${esc(authorsText(d))}</span>${loan}</a></li>`;
}

function shelf({ id, title, href, list, note }) {
  const heading = href ? `<a href="${href}">${esc(title)}</a>` : esc(title);
  return `<section class="library-shelf" aria-labelledby="${id}"><div class="library-shelf-head"><h3 id="${id}">${heading}</h3><span class="library-shelf-count" data-shelf-count>${plural(list.length, 'libro', 'libros')}</span></div>${note ? `<p class="library-shelf-note">${esc(note)}</p>` : ''}<div class="library-shelf-row"><ul class="library-books" tabindex="0" aria-label="${esc(title)}">${list.map(card).join('')}</ul></div></section>`;
}

const byTitle = (a, b) => sortKey(a.title).localeCompare(sortKey(b.title), 'es');
// Dentro de cada estante, primero los libros con más ejemplares en Canarias
// (suelen ser las obras más conocidas), después los que tienen portada.
const shelfOrder = (a, b) => (b._copies - a._copies) || (Boolean(b.cover) - Boolean(a.cover)) || byTitle(a, b);

const authorsSeen = AUTHOR_ORDER.filter(a => books.some(d => d.authors[0].slug === a));
const missing = [...new Set(books.map(d => d.authors[0].slug))].filter(a => !AUTHOR_ORDER.includes(a));
if (missing.length) throw new Error(`Autores sin orden en AUTHOR_ORDER: ${missing.join(', ')}`);

// Un estante por autor con varios libros; los autores con un solo libro
// comparten el estante «Más autores» para no llenar la página de estantes casi vacíos.
const bookshelfOf = slug => books.filter(d => d.authors[0].slug === slug).sort(shelfOrder);
const multi = authorsSeen.filter(slug => bookshelfOf(slug).length > 1);
const single = authorsSeen.filter(slug => bookshelfOf(slug).length === 1);
const authorsView = [
  ...multi.map(slug => {
    const list = bookshelfOf(slug);
    return shelf({ id: `autor-${slug}`, title: list[0].authors[0].name, href: `/autores/${slug}/`, list });
  }),
  single.length ? shelf({ id: 'mas-autores', title: 'Más autores', list: single.map(s => bookshelfOf(s)[0]) }) : ''
].join('\n');

const topicsView = TOPIC_ORDER.map(t => {
  const list = books.filter(d => d.topics.includes(t)).sort(shelfOrder);
  return list.length ? shelf({ id: `tema-${slugify(t)}`, title: t, list }) : '';
}).join('\n');

const sorted = [...books].sort(byTitle);
const letters = [...new Set(sorted.map(d => sortKey(d.title)[0].toUpperCase()))];
const azNav = `<nav class="library-alpha" aria-label="Índice alfabético">${letters.map(l => `<a href="#letra-${l}">${l}</a>`).join('')}</nav>`;
const azView = azNav + letters.map(l => {
  const items = sorted.filter(d => sortKey(d.title)[0].toUpperCase() === l).map(d => {
    const search = fold([d.title, d.original_title, authorsText(d), ...d.topics].filter(Boolean).join(' '));
    return `<li class="library-az-item" data-search="${esc(search)}"><a href="${url(d)}">${esc(d.title)}</a><span>${esc(authorsText(d))}</span>${d._copies > 0 ? '<span class="library-card-loan">En bibliotecas de Canarias</span>' : ''}</li>`;
  }).join('');
  return `<section class="library-az-group" id="letra-${l}" aria-labelledby="letra-${l}-h"><h3 id="letra-${l}-h" class="library-az-letter">${l}</h3><ul class="library-az-list">${items}</ul></section>`;
}).join('');

const inCanarias = books.filter(d => d._copies > 0).length;
const count = `${plural(books.length, 'libro', 'libros')} de ${plural(authorsSeen.length, 'autor', 'autores')}; ${inCanarias} con ejemplares en bibliotecas públicas de Canarias.`;
const description = `${books.length} libros sobre terapia regresiva y vidas pasadas, de Brian Weiss a Michael Newton, y en qué bibliotecas de Canarias encontrarlos.`;

const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage', '@id': `${SITE}/biblioteca-de-terapia-regresiva/`, url: `${SITE}/biblioteca-de-terapia-regresiva/`,
      name: 'Biblioteca de terapia regresiva', description, inLanguage: 'es',
      isPartOf: { '@type': 'WebSite', name: 'Mi Terapia Regresiva', url: `${SITE}/` },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: books.length,
        itemListElement: sorted.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${url(d)}`, name: d.title }))
      }
    },
    {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Biblioteca', item: `${SITE}/biblioteca-de-terapia-regresiva/` }
      ]
    }
  ]
}).replace(/</g, '\\u003c');

const values = { DESCRIPTION: esc(description), JSON_LD: jsonLd, COUNT: esc(count), AUTHORS_VIEW: authorsView, TOPICS_VIEW: topicsView, AZ_VIEW: azView };
for (const [k, v] of Object.entries(values)) if (/{{|{%/.test(v)) throw new Error(`${k} contiene sintaxis Liquid.`);
let html = await readFile(resolve(ROOT, 'templates/library.html'), 'utf8');
for (const [k, v] of Object.entries(values)) html = html.split(`{{${k}}}`).join(v);
if (/{{[A-Z0-9_]+}}/.test(html)) throw new Error('La plantilla contiene variables sin resolver.');
await writeFile(resolve(ROOT, OUT), html, 'utf8');
console.log(`Generada: ${OUT} (${books.length} libros, ${inCanarias} con ejemplares en Canarias)`);
