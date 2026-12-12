#!/usr/bin/env node
// Estantes de portadas en las páginas de autor, con el estilo de la Biblioteca.
//
//   /autores/{autor}/          «Bibliografía seleccionada»: estante con las
//                              obras que tienen ficha; las demás obras se
//                              conservan debajo, en «Otras obras».
//   /autores/{autor}/libros/   el listado pasa a estante, con «Otras obras»
//                              para lo que no tiene ficha.
//
// Uso: node scripts/generate-author-shelves.mjs
//
// El estante va entre <!-- estante --> y <!-- /estante -->; la primera vez
// el script retira las tarjetas o líneas que ya enlazan a una ficha (su
// contenido está en la ficha) y las siguientes solo renueva el estante.
import { readFile, writeFile, readdir, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { ROOT, loadBooks, shelf, shelfOrder } from './library-shared.mjs';

const exists = p => access(p).then(() => true, () => false);
const MARK = /<!-- estante -->[\s\S]*?<!-- \/estante -->/;
const CSS = '<link rel="stylesheet" href="/assets/library.css?v=20261212-3">';
const JS = '<script src="/assets/library.js?v=20261212-1" defer></script>';

const books = await loadBooks();
const byAuthor = new Map();
for (const d of books) {
  for (const a of d.authors) {
    if (!a.slug) continue;
    if (!byAuthor.has(a.slug)) byAuthor.set(a.slug, []);
    byAuthor.get(a.slug).push(d);
  }
}

// Una tarjeta o línea «enlaza a una ficha» si apunta a /autores/x/libros/y/.
const linksToFicha = html => /href="\/?autores\/[^/"]+\/libros\/[^/"]+\/"/.test(html);

function withAssets(html) {
  if (!html.includes('/assets/library.css')) html = html.replace('</head>', `${CSS}</head>`);
  else html = html.replace(/<link rel="stylesheet" href="\/assets\/library\.css[^"]*">/, CSS);
  if (!html.includes('/assets/library.js')) html = html.replace('</head>', `${JS}</head>`);
  else html = html.replace(/<script src="\/assets\/library\.js[^"]*" defer><\/script>/, JS);
  return html;
}

let changed = 0;
for (const [slug, list] of byAuthor) {
  const sorted = [...list].sort(shelfOrder);
  const name = list[0].authors.find(a => a.slug === slug).name;
  const block = (id, level) => `<!-- estante -->${shelf({ id, title: `En la biblioteca`, list: sorted, level, showAuthor: false })}<!-- /estante -->`;

  // Página del autor.
  const authorFile = resolve(ROOT, 'autores', slug, 'index.html');
  if (await exists(authorFile)) {
    let html = await readFile(authorFile, 'utf8');
    const before = html;
    if (MARK.test(html)) html = html.replace(MARK, block(`estante-${slug}`, 3));
    else {
      const sec = html.match(/<section class="section author-books"><h2>([^<]*)<\/h2><div class="grid[^"]*">((?:<article[\s\S]*?<\/article>)*)<\/div>([\s\S]*?)<\/section>/);
      if (!sec) throw new Error(`${slug}: no encuentro «Bibliografía seleccionada».`);
      const cards = sec[2].match(/<article class="card[^"]*">[\s\S]*?<\/article>/g) || [];
      const others = cards.filter(c => !linksToFicha(c));
      const otherBlock = others.length ? `<h3 class="author-other-title">Otras obras</h3><div class="grid">${others.join('')}</div>` : '';
      html = html.replace(sec[0], `<section class="section author-books"><h2>${sec[1]}</h2>${block(`estante-${slug}`, 3)}${otherBlock}${sec[3]}</section>`);
    }
    html = withAssets(html);
    if (html !== before) { await writeFile(authorFile, html, 'utf8'); changed++; }
  }

  // Página /libros/ del autor, si existe.
  const booksFile = resolve(ROOT, 'autores', slug, 'libros', 'index.html');
  if (await exists(booksFile)) {
    let html = await readFile(booksFile, 'utf8');
    const before = html;
    if (MARK.test(html)) html = html.replace(MARK, block(`estante-libros-${slug}`, 2));
    else {
      const grid = html.match(/<div class="grid">([\s\S]*?)<\/div>(?:<div class="note">[\s\S]*?<\/div>)?<\/main>/);
      // La nota que seguía al listado hablaba de ediciones de Internet Archive;
      // esa información está ahora, al día, en cada ficha.
      const ul = html.match(/<ul class="book-list">([\s\S]*?)<\/ul>(?:<div class="note">[\s\S]*?<\/div>)?<\/main>/);
      const found = grid || ul;
      if (!found) throw new Error(`${slug}/libros: no encuentro el listado.`);
      const items = grid ? (grid[1].match(/<article class="card[^"]*">[\s\S]*?<\/article>/g) || []) : (ul[1].match(/<li>[\s\S]*?<\/li>/g) || []);
      const others = items.filter(x => !linksToFicha(x));
      const otherBlock = others.length ? `<section class="section author-other"><h2>Otras obras</h2>${grid ? `<div class="grid">${others.join('')}</div>` : `<ul class="book-list">${others.join('')}</ul>`}</section>` : '';
      html = html.replace(found[0], `${block(`estante-libros-${slug}`, 2)}${otherBlock}</main>`);
      // La lista «prose» estrecha el estante: se quita esa clase del <main>.
      html = html.replace('<main id="contenido" class="wrap prose">', '<main id="contenido" class="wrap">');
    }
    html = withAssets(html);
    if (html !== before) { await writeFile(booksFile, html, 'utf8'); changed++; }
  }
}
console.log(`Estantes de autor: ${changed} páginas actualizadas.`);
