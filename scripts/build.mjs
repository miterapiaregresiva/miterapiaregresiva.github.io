#!/usr/bin/env node
// Regenera todo lo que sale de los datos, en este orden:
//   1. fichas de libro (data/book-pages → autores/*/libros/*/)
//   2. página de la Biblioteca y estantes de las páginas de autor
//   3. etiquetas para redes sociales y sitemap.xml (leen el HTML ya generado)
//
// Uso: node scripts/build.mjs
import { execFileSync } from 'node:child_process';

const run = (...args) => execFileSync(process.execPath, args, { stdio: 'inherit' });
run('scripts/generate-book-pages.mjs', '--all', '--no-seo');
run('scripts/generate-library.mjs');
run('scripts/generate-author-shelves.mjs');
run('scripts/seo.mjs');
