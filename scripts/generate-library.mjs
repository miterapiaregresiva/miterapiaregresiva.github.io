#!/usr/bin/env node
// Genera la página de la Biblioteca (/biblioteca-de-terapia-regresiva/) a
// partir de las fichas de data/book-pages/ y de la disponibilidad de RED BICA.
//
// Uso: node scripts/generate-library.mjs
//
// El HTML queda completo sin JavaScript (estantes por autor). assets/library.js
// añade la búsqueda y las vistas por temas y A–Z.
import { writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ROOT, SITE, AUTHOR_ORDER, TOPIC_ORDER, esc, plural, slugify, sortKey, url, authorsText, searchText, byTitle, shelfOrder, loadBooks, shelf } from './library-shared.mjs';

const OUT = 'biblioteca-de-terapia-regresiva/index.html';
const books = await loadBooks();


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
    const search = searchText(d);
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
