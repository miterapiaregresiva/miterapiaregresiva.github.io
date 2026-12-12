#!/usr/bin/env node
// Etiquetas para redes sociales (Open Graph y Twitter) en todas las páginas y
// sitemap.xml con la fecha de última modificación de cada página.
//
// Uso: node scripts/seo.mjs   (después de generar fichas y biblioteca)
//
// Cada página toma título, descripción y canonical de su propio <head>. El
// bloque se escribe entre <!-- social --> y <!-- /social -->, así que el
// script puede ejecutarse tantas veces como haga falta.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(process.cwd());
const SITE = 'https://miterapiaregresiva.com';
const DEFAULT_IMAGE = { src: '/assets/images/social/mi-terapia-regresiva-compartir.jpg', width: 1200, height: 630, alt: 'Mi Terapia Regresiva: terapia regresiva presencial en Tenerife' };
const FALLBACK_COVER = '/assets/images/books/portada-no-disponible.webp';
const SKIP_DIRS = new Set(['.git', '.github', '_includes', 'templates', 'scripts', 'data', 'assets', 'node_modules', '.impeccable', 'docs']);

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const unesc = v => String(v ?? '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !e.name.startsWith('.')) out.push(...await htmlFiles(join(dir, e.name))); }
    else if (e.name.endsWith('.html')) out.push(join(dir, e.name));
  }
  return out;
}

function lastModified(file) {
  const rel = relative(ROOT, file).split(sep).join('/');
  try {
    // Con cambios sin confirmar (o archivo nuevo), la fecha es la de hoy.
    const dirty = execFileSync('git', ['status', '--porcelain', '--', rel], { encoding: 'utf8' }).trim();
    if (!dirty) {
      const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], { encoding: 'utf8' }).trim();
      if (d) return d;
    }
  } catch (e) { /* sin git: fecha de hoy */ }
  return new Date().toISOString().slice(0, 10);
}

const pick = (html, re) => unesc(html.match(re)?.[1]?.trim() || '');
const files = (await htmlFiles(ROOT)).sort();
const urls = [];
let updated = 0;

for (const file of files) {
  let html = await readFile(file, 'utf8');
  const canonical = pick(html, /<link rel="canonical" href="([^"]+)"/);
  const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
  // Las redirecciones de URL antiguas (meta refresh) no llevan etiquetas sociales ni van al sitemap.
  const redirect = /<meta http-equiv="refresh"/i.test(html);
  if (!canonical || noindex || redirect) continue;

  const title = pick(html, /<title>([\s\S]*?)<\/title>/);
  const description = pick(html, /<meta name="description" content="([^"]*)"/);
  const path = new URL(canonical).pathname;
  const isBook = /^\/autores\/[^/]+\/libros\/[^/]+\/$/.test(path);
  const isArticle = /^\/articulos\/[^/]+\/$/.test(path);

  let image = DEFAULT_IMAGE;
  if (isBook) {
    const cover = html.match(/<figure class="book-cover">(?:<button[^>]*>|<div class="book-object">)?<img src="([^"]+)" alt="([^"]*)"/);
    if (cover && cover[1] !== FALLBACK_COVER) image = { src: unesc(cover[1]), alt: unesc(cover[2]) };
  }
  const imageUrl = new URL(image.src, SITE).href;
  const large = image === DEFAULT_IMAGE;

  const tags = [
    ['property', 'og:type', isBook ? 'book' : isArticle ? 'article' : 'website'],
    ['property', 'og:site_name', 'Mi Terapia Regresiva'],
    ['property', 'og:locale', 'es_ES'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', canonical],
    ['property', 'og:image', imageUrl],
    ...(image.width ? [['property', 'og:image:width', image.width], ['property', 'og:image:height', image.height]] : []),
    ['property', 'og:image:alt', image.alt],
    ['name', 'twitter:card', large ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', imageUrl],
    ['name', 'twitter:image:alt', image.alt]
  ];
  if (!title || !description) console.warn(`Aviso: ${relative(ROOT, file)} no tiene título o descripción.`);
  const block = `<!-- social -->${tags.map(([a, k, v]) => `<meta ${a}="${k}" content="${esc(v)}">`).join('')}<!-- /social -->`;

  const next = /<!-- social -->[\s\S]*?<!-- \/social -->/.test(html)
    ? html.replace(/<!-- social -->[\s\S]*?<!-- \/social -->/, block)
    : html.replace('</head>', `${block}\n</head>`);
  if (next !== html) { await writeFile(file, next, 'utf8'); updated++; }
  urls.push({ loc: canonical, lastmod: lastModified(file) });
}

const seen = new Set();
const entries = urls.filter(u => !seen.has(u.loc) && seen.add(u.loc))
  .sort((a, b) => (a.loc === `${SITE}/` ? -1 : b.loc === `${SITE}/` ? 1 : a.loc.localeCompare(b.loc)));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(u => `<url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
await writeFile(resolve(ROOT, 'sitemap.xml'), sitemap, 'utf8');
console.log(`Etiquetas sociales: ${updated} páginas actualizadas. Sitemap: ${entries.length} URL.`);
