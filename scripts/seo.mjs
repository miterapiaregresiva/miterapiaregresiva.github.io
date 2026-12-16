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
// Imagen para compartir de cada página principal (JPG de 1200×630 en
// assets/images/social). Las demás páginas, incluidas las de autores y libros,
// usan DEFAULT_IMAGE: las portadas de libros no se usan como og:image.
const social = (file, alt) => ({ src: `/assets/images/social/${file}`, width: 1200, height: 630, alt });
const PAGE_IMAGES = {
  '/terapia-regresiva/': social('og-terapia-regresiva.jpg', 'Hilo de tinta en espiral que recorre las montañas de Anaga hasta el mar'),
  '/como-trabajo/': social('og-como-trabajo.jpg', 'Sala tranquila con sillón reclinable y una espiral en la pared'),
  '/sobre-mi/': social('og-sobre-mi.jpg', 'Ilustración de una mujer con gafas y un libro azul, con una espiral que nace de su melena'),
  '/preguntas-frecuentes/': social('og-preguntas-frecuentes.jpg', 'Dos tazas de té junto a un cuaderno con una espiral dibujada'),
  '/articulos/': social('og-articulos.jpg', 'Dos ventanas abiertas a la misma costa canaria'),
  '/articulos/como-es-el-estado-regresivo/': social('og-como-es-el-estado-regresivo.jpg', 'Ondas en espiral sobre el agua en calma al amanecer'),
  '/articulos/que-es-la-hipnosis-regresiva/': social('og-que-es-la-hipnosis-regresiva.jpg', 'Amanecer sobre las colinas de Anaga con el sol en espiral'),
  '/articulos/terapia-regresiva-vs-regresion/': social('og-terapia-regresiva-vs-regresion.jpg', 'Dos espirales de nubes sobre el Teide'),
  '/biblioteca-de-terapia-regresiva/': social('og-biblioteca.jpg', 'Álbum antiguo abierto con paisajes difuminados y una espiral'),
  '/contacto/': social('og-contacto.jpg', 'Banco de madera con cojines en un mirador frente al mar de Tenerife al atardecer, con una espiral en el cielo')
};
// Tipos de JSON-LD que describen la propia página y llevan la misma imagen.
const PAGE_TYPES = new Set(['Article', 'WebPage', 'CollectionPage', 'FAQPage', 'AboutPage', 'ContactPage']);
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

  const image = PAGE_IMAGES[path] || DEFAULT_IMAGE;
  const imageUrl = new URL(image.src, SITE).href;

  const tags = [
    ['property', 'og:type', isBook ? 'book' : isArticle ? 'article' : 'website'],
    ['property', 'og:site_name', 'Mi Terapia Regresiva'],
    ['property', 'og:locale', 'es_ES'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', canonical],
    ['property', 'og:image', imageUrl],
    ['property', 'og:image:type', 'image/jpeg'],
    ['property', 'og:image:width', image.width],
    ['property', 'og:image:height', image.height],
    ['property', 'og:image:alt', image.alt],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', imageUrl],
    ['name', 'twitter:image:alt', image.alt]
  ];
  if (!title || !description) console.warn(`Aviso: ${relative(ROOT, file)} no tiene título o descripción.`);
  const block = `<!-- social -->${tags.map(([a, k, v]) => `<meta ${a}="${k}" content="${esc(v)}">`).join('')}<!-- /social -->`;

  let next = /<!-- social -->[\s\S]*?<!-- \/social -->/.test(html)
    ? html.replace(/<!-- social -->[\s\S]*?<!-- \/social -->/, () => block)
    : html.replace('</head>', () => `${block}\n</head>`);
  if (PAGE_IMAGES[path]) {
    next = next.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, open, json, close) => {
      const data = JSON.parse(json);
      const node = [data, ...(data['@graph'] || [])].find(n => PAGE_TYPES.has(n['@type']));
      if (!node || node.image === imageUrl) return all;
      node.image = imageUrl;
      return open + JSON.stringify(data).replace(/</g, '\\u003c') + close;
    });
  }
  if (next !== html) { await writeFile(file, next, 'utf8'); updated++; }
  urls.push({ loc: canonical, lastmod: lastModified(file) });
}

const seen = new Set();
const entries = urls.filter(u => !seen.has(u.loc) && seen.add(u.loc))
  .sort((a, b) => (a.loc === `${SITE}/` ? -1 : b.loc === `${SITE}/` ? 1 : a.loc.localeCompare(b.loc)));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(u => `<url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
await writeFile(resolve(ROOT, 'sitemap.xml'), sitemap, 'utf8');
console.log(`Etiquetas sociales: ${updated} páginas actualizadas. Sitemap: ${entries.length} URL.`);
