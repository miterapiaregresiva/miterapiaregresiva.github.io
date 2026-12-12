#!/usr/bin/env node
/**
 * Generador de fichas de libro.
 *
 * Uso:
 *   node scripts/generate-book-pages.mjs data/book-pages/brian-weiss/lazos-de-amor.json [...más JSON]
 *   node scripts/generate-book-pages.mjs --all
 *
 * Al terminar ejecuta scripts/seo.mjs para rehacer las etiquetas de redes
 * sociales (Open Graph y Twitter) y el sitemap. Con --no-seo no lo hace (lo usa
 * scripts/build.mjs, que ya ejecuta seo.mjs al final). Aun así, cada ficha
 * conserva el bloque <!-- social --> que tuviera, para que nunca se quede sin él.
 *
 * El HTML generado se versiona en el repositorio; la web no necesita Node.
 * La disponibilidad diaria la pinta assets/book-library.js en el navegador;
 * aquí solo se escribe un resumen estático para quien no ejecuta JavaScript.
 */
import { readFile, writeFile, mkdir, readdir, access } from 'node:fs/promises';
import { dirname, resolve, join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(process.cwd());
const SITE = 'https://miterapiaregresiva.com';
const FALLBACK_COVER = '/assets/images/books/portada-no-disponible.webp';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Texto con enlaces internos opcionales: [texto](/ruta/) o [texto](#ancla).
const inline = v => esc(v).replace(/\[([^\]]+)\]\(((?:\/|#)[^)\s]*)\)/g, (_, t, href) => `<a href="${href}">${t}</a>`);
const plain = v => String(v ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
const exists = p => access(p).then(() => true, () => false);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const LANG = {es:'español', en:'inglés', de:'alemán', fr:'francés', it:'italiano', pt:'portugués'};
const ISLAND_ORDER = ['TF','GC','LZ','FV','LP','LG','EH'];

// Resumen de cada autor para la solapa: el «lead» de su página.
const authorBios = new Map();
async function authorBio(slug) {
  if (!authorBios.has(slug)) {
    const file = resolve(ROOT, `autores/${slug}/index.html`);
    const html = await exists(file) ? await readFile(file, 'utf8') : '';
    const m = html.match(/<p class="lead">([\s\S]*?)<\/p>/);
    // Retrato con licencia (si la página de autor lo tiene) y su crédito, que debe acompañarlo.
    const photo = html.match(/<span class="author-photo"><img src="([^"]+)"/);
    const credit = html.match(/<figure class="author-portrait">[\s\S]*?<figcaption>([\s\S]*?)<\/figcaption>/);
    authorBios.set(slug, { bio: m ? m[1] : '', photo: photo ? (/^(\/|https?:)/.test(photo[1]) ? photo[1] : '/' + photo[1]) : '', credit: photo && credit ? credit[1] : '' });
  }
  return authorBios.get(slug);
}
const initials = name => name.split(/\s+/).filter(w => /^[A-ZÁÉÍÓÚ]/.test(w) && w.length > 2).map(w => w[0]).slice(0, 2).join('') || name[0];

async function listBookPages() {
  const base = resolve(ROOT, 'data/book-pages');
  const out = [];
  for (const dir of await readdir(base, {withFileTypes:true})) {
    if (!dir.isDirectory()) continue;
    for (const f of await readdir(join(base, dir.name))) if (f.endsWith('.json')) out.push(join(base, dir.name, f));
  }
  return out;
}

const flags = new Set(['--all', '--no-seo']);
const args = process.argv.slice(2);
const files = args.filter(a => !flags.has(a));
if (!files.length && !args.includes('--all')) throw new Error('Indica uno o más JSON de data/book-pages/ o --all.');
const inputs = args.includes('--all') ? await listBookPages() : files.map(a => resolve(ROOT, a));
const template = await readFile(resolve(ROOT, 'templates/book-detail.html'), 'utf8');
const availabilityCache = new Map();

async function loadAvailability(path) {
  if (!path) return null;
  if (!availabilityCache.has(path)) {
    const file = resolve(ROOT, path.replace(/^\//, ''));
    availabilityCache.set(path, await exists(file) ? JSON.parse(await readFile(file, 'utf8')) : null);
  }
  return availabilityCache.get(path);
}

/** Resumen estático de RED BICA: bibliotecas e islas con ejemplares. */
function loanSummary(availability, workSlug, title) {
  const work = availability?.works?.[workSlug];
  if (!work) return null;
  let libraries = 0;
  const islands = [];
  for (const code of ISLAND_ORDER) {
    const island = work.islands?.[code];
    if (!island || Number(island.copies || 0) <= 0) continue;
    islands.push(island.name || code);
    for (const lib of Object.values(island.libraries || {}))
      for (const branch of Object.values(lib.branches || {}))
        if (Number(branch.copies || 0) > 0) libraries++;
  }
  const permalink = (availability.records || []).find(r => r.work_slug === workSlug)?.permalink || '';
  if (!libraries) return {libraries:0, islands:[], permalink};
  const where = islands.length === 7 ? 'las siete islas' : islands.length === 1 ? islands[0] : `${islands.slice(0,-1).join(', ')} y ${islands.at(-1)}`;
  return {
    libraries, islands, permalink,
    text: `Según RED BICA, hay ejemplares de ${esc(title)} en ${plural(libraries, 'biblioteca pública', 'bibliotecas públicas')} de ${esc(where)}.`
  };
}

// Título para buscadores: la opción más completa que quepa en 65 caracteres,
// que es lo que Google suele mostrar sin cortar.
function pageTitle(title, authors, firstAuthor, hasLoan) {
  const suffix = hasLoan ? ' | Préstamo en Canarias' : ' | Mi Terapia Regresiva';
  const options = [`${title}, de ${authors}${suffix}`, `${title}, de ${firstAuthor}${suffix}`, `${title}, de ${firstAuthor}`, `${title}${suffix}`, title];
  return options.find(t => t.length <= 65) || title;
}

// Descripción de 70–160 caracteres: la más completa que quepa.
function metaDescription(title, authors, firstAuthor, hasLoan, hasArchive) {
  const what = [
    'de qué trata',
    hasLoan ? 'en qué bibliotecas públicas de Canarias puedes pedirlo prestado' : '',
    hasArchive ? 'cómo leerlo online' : '',
    hasLoan ? '' : 'dónde comprarlo'
  ].filter(Boolean);
  const list = what.length > 1 ? `${what.slice(0, -1).join(', ')} y ${what.at(-1)}` : what[0];
  const options = [
    `${title}, de ${authors}: ${list}.`,
    `${title}, de ${firstAuthor}: ${list}.`,
    `${title}: ${list}.`
  ];
  return options.find(d => d.length <= 160) || options.at(-1);
}

function creditLine(source, url) {
  if (!source) return '';
  return url
    ? `<p class="book-credit">Portada: <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(source)}</a></p>`
    : `<p class="book-credit">Portada: ${esc(source)}</p>`;
}

async function relatedCards(items, authorSlug, known) {
  const cards = [];
  for (const x of items || []) {
    const slugAuthor = x.author_slug || authorSlug;
    if (!known.has(`${slugAuthor}/${x.slug}`)) console.warn(`  Aviso: relación sin ficha publicada todavía: ${slugAuthor}/${x.slug}`);
    const hasCover = Boolean(x.cover);
    if (hasCover && (!x.credit?.source)) throw new Error(`Falta crédito de portada relacionada: ${x.title}`);
    const original = x.original_title && x.original_title !== x.title ? `<p class="book-card-original"><em>${esc(x.original_title)}</em></p>` : '';
    cards.push(`<li class="book-card"><a class="book-card-link" href="/autores/${esc(slugAuthor)}/libros/${esc(x.slug)}/"><img class="book-card-cover" src="${esc(hasCover ? x.cover : FALLBACK_COVER)}" alt="" width="190" height="285" loading="lazy" decoding="async"><span class="book-card-title">${esc(x.title)}</span></a>${original}${hasCover ? creditLine(x.credit.source, x.credit.url) : ''}</li>`);
  }
  return cards.join('');
}

function archiveItem(x) {
  const lang = LANG[x.language] || String(x.language || '').toUpperCase();
  const access = {
    preview: ['Vista previa', 'Ver la vista previa'],
    borrow: ['Préstamo digital, según disponibilidad', 'Pedir el préstamo digital'],
    read: ['Lectura libre', 'Leer en Internet Archive']
  }[x.access] || ['Préstamo o consulta digital, según disponibilidad', 'Abrir en Internet Archive'];
  return `<li><span class="book-option-name">Ejemplar en ${esc(lang)}</span><span class="book-option-note">${access[0]}</span><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${access[1]}<span class="visually-hidden"> (abre en una pestaña nueva)</span></a></li>`;
}

const known = new Set((await listBookPages()).map(p => relative(resolve(ROOT, 'data/book-pages'), p).replace(/\\/g, '/').replace(/\.json$/, '')));

for (const input of inputs) {
  const data = JSON.parse(await readFile(input, 'utf8'));
  for (const key of ['title','slug','authors','lead','about','work_slug']) {
    if (!data[key] || (Array.isArray(data[key]) && !data[key].length)) throw new Error(`${input}: falta el campo obligatorio ${key}`);
  }
  const author = data.authors[0];
  const authorSlug = author.slug;
  const authorsDisplay = data.authors.map(x => x.name).join(' y ');
  const authorsLinked = data.authors.map(x => x.slug ? `<a href="/autores/${esc(x.slug)}/">${esc(x.name)}</a>` : esc(x.name)).join(' y ');
  const canonical = `${SITE}/autores/${authorSlug}/libros/${data.slug}/`;
  const title = data.title;
  const hasOriginal = data.original_title && data.original_title !== title;

  // Portada
  const hasCover = Boolean(data.cover?.src);
  const coverSrc = hasCover ? data.cover.src : FALLBACK_COVER;
  const coverAlt = hasCover ? (data.cover.alt || `Portada de ${title}`) : `Portada no disponible de ${title}`;
  // La portada se presenta como un objeto (lomo, esquinas y sombra de libro); si es real, se puede ampliar.
  const coverImg = `<img src="${esc(coverSrc)}" alt="${esc(coverAlt)}" width="300" height="450" fetchpriority="high" decoding="async">`;
  const coverBlock = hasCover
    ? `<figure class="book-cover"><button class="book-object" type="button" data-cover-zoom aria-haspopup="dialog">${coverImg}<span class="book-zoom-hint" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"/></svg></span><span class="visually-hidden">Ampliar la portada</span></button><figcaption>${creditLine(data.cover.credit_source, data.cover.credit_url).replace(/^<p class="book-credit">|<\/p>$/g, '')}</figcaption>`
      + `<dialog class="book-zoom" aria-label="Portada de ${esc(title)}"><form method="dialog"><button class="book-zoom-close" type="submit" aria-label="Cerrar la portada ampliada">×</button></form><img src="${esc(coverSrc)}" alt="${esc(coverAlt)}" loading="lazy" decoding="async"></dialog></figure>`
    : `<figure class="book-cover"><div class="book-object">${coverImg}</div></figure>`;

  // Solapa: quién escribió el libro, como en la solapa de un ejemplar impreso.
  const flapAuthors = [];
  for (const a of data.authors) if (a.slug) flapAuthors.push({...a, ...(await authorBio(a.slug))});
  const flap = flapAuthors.some(a => a.bio)
    ? `<details class="book-flap" open><summary>Solapa · sobre ${esc(flapAuthors.map(a => a.name).join(' y '))}</summary>${flapAuthors.filter(a => a.bio).map(a => `<div class="book-flap-author">${a.photo ? `<span class="book-flap-mark book-flap-photo"><img src="${esc(a.photo)}" alt="" width="52" height="52" loading="lazy" decoding="async"></span>` : `<span class="book-flap-mark" aria-hidden="true">${esc(initials(a.name))}</span>`}<div><p class="book-flap-name">${esc(a.name)}</p><p>${a.bio}</p><a href="/autores/${esc(a.slug)}/">Ver su estante</a>${a.credit ? `<p class="book-flap-credit">${a.credit}</p>` : ''}</div></div>`).join('')}</details>`
    : '';

  // Disponibilidad
  const availabilityEnabled = data.availability_enabled !== false;
  const availabilitySource = availabilityEnabled ? (data.availability_source || `/data/availability/${authorSlug}.json`) : '';
  const summary = availabilityEnabled ? loanSummary(await loadAvailability(availabilitySource), data.work_slug, title) : null;
  const hasLoan = Boolean(summary?.libraries);

  // Internet Archive
  const archive = data.archive_copies || [];
  const hasArchive = archive.length > 0;

  const heroActions = [
    hasLoan ? '<a class="button primary" href="#bibliotecas-canarias">Pedir prestado en Canarias</a>' : '',
    hasArchive ? `<a class="button${hasLoan ? '' : ' primary'}" href="#leer-online">Leer online</a>` : ''
  ].filter(Boolean).join('');

  const isbns = (data.isbns || [data.primary_isbn]).filter(Boolean);
  const languages = (data.languages || ['es']).map(c => LANG[c] || c);
  const editionDetails = `<details class="book-edition"><summary>Datos de esta obra</summary><dl>${data.first_published ? `<div><dt>Primera edición</dt><dd>${esc(String(data.first_published))}${hasOriginal ? ` (<em>${esc(data.original_title)}</em>)` : ''}</dd></div>` : ''}<div><dt>${languages.length > 1 ? 'Idiomas' : 'Idioma'}</dt><dd>${esc(languages.join(', '))}</dd></div>${isbns.length ? `<div><dt>${isbns.length > 1 ? 'ISBN localizados' : 'ISBN'}</dt><dd><ul class="book-isbns">${isbns.map(x => `<li>${esc(x)}</li>`).join('')}</ul></dd></div>` : ''}</dl></details>`;

  const loanBlock = hasLoan
    ? `<div class="book-loan" id="bibliotecas-canarias">
<h3>Préstamo gratuito en las bibliotecas de Canarias</h3>
<p class="book-loan-summary" data-loan-summary>${summary.text}</p>
<p class="book-loan-notice">La disponibilidad se actualiza una vez al día<span data-updated-wrap hidden> (última comprobación: <span data-updated></span>)</span>. Antes de ir, te recomendamos llamar a la biblioteca.</p>
<div class="book-islands" data-island-status>${summary.permalink ? `<p><a href="${esc(summary.permalink)}" target="_blank" rel="noopener noreferrer">Consultar ${esc(title)} en RED BICA<span class="visually-hidden"> (abre en una pestaña nueva)</span></a></p>` : ''}</div>
<p class="book-source">Datos de RED BICA, la red de bibliotecas públicas de Canarias. Esta página no reserva ejemplares: la reserva se hace en RED BICA o en la propia biblioteca.</p>
</div>`
    : `<div class="book-loan book-loan-empty" id="bibliotecas-canarias">
<h3>Préstamo en las bibliotecas de Canarias</h3>
<p>Ahora mismo no hay ejemplares de ${esc(title)} en la red de bibliotecas públicas de Canarias (RED BICA).${hasArchive ? ' Puedes consultarlo online en Internet Archive.' : ''}</p>
</div>`;

  const onlineBlock = hasArchive
    ? `<div class="book-option-group" id="leer-online"><h3>Leer online</h3><p>Internet Archive funciona como una biblioteca digital: según la edición, permite leer, pedir un préstamo temporal o ver una vista previa.</p><ul class="book-options">${archive.map(archiveItem).join('')}</ul></div>`
    : '';

  const p = data.purchase || {};
  const shops = [
    p.todostuslibros && ['TodosTusLibros', 'Libro nuevo en librerías de España', p.todostuslibros],
    p.iberlibro && ['IberLibro', 'Ejemplares de segunda mano', p.iberlibro],
    p.osdad && ['OSDAD', 'Libros solidarios de segunda mano en Gran Canaria', p.osdad]
  ].filter(Boolean);
  const purchaseBlock = shops.length
    ? `<div class="book-option-group"><h3>Comprar</h3><p>No comprobamos si hay existencias: cada enlace lleva a la búsqueda del libro en la tienda.</p><ul class="book-options">${shops.map(([name, note, url]) => `<li><span class="book-option-name">${name}</span><span class="book-option-note">${note}</span><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Buscar en ${name}<span class="visually-hidden"> (abre en una pestaña nueva)</span></a></li>`).join('')}</ul></div>`
    : '';

  const bridge = (data.therapy_bridge || []).length
    ? `<section class="section alt book-bridge" aria-labelledby="puente"><div class="wrap"><div class="prose"><h2 id="puente">${esc(data.bridge_heading || `${title} y la terapia regresiva`)}</h2>${data.therapy_bridge.map(x => `<p>${esc(x)}</p>`).join('')}</div><div class="actions"><a class="button" href="/como-trabajo/">Conoce cómo trabajo</a><a class="button primary" href="/contacto/">Contacta conmigo</a></div></div></section>`
    : '';

  // Secciones propias opcionales (temas, para quién es…) dentro de «Sobre…».
  // Los textos admiten enlaces internos con la sintaxis [texto](/ruta/).
  const extraSections = (data.sections || []).map(sec => {
    if (!sec.heading || !sec.id) throw new Error(`${input}: cada sección necesita id y heading.`);
    const paras = (sec.paragraphs || []).map(x => `<p>${inline(x)}</p>`).join('');
    const list = (sec.list || []).length ? `<ul class="plain-list">${sec.list.map(x => `<li>${inline(x)}</li>`).join('')}</ul>` : '';
    return `<h2 id="${esc(sec.id)}">${esc(sec.heading)}</h2>${paras}${list}`;
  }).join('');

  // Preguntas frecuentes opcionales: bloque visible y FAQPage en el JSON-LD.
  const faq = data.faq || [];
  for (const f of faq) if (!f.q || !f.a) throw new Error(`${input}: cada pregunta necesita q y a.`);
  const faqBlock = faq.length
    ? `<section class="section faq book-faq" aria-labelledby="preguntas"><div class="wrap"><div class="prose"><h2 id="preguntas">${esc(data.faq_heading || `Preguntas frecuentes sobre ${title}`)}</h2>${faq.map((f, i) => `<details name="preguntas-libro"${i === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${inline(f.a)}</p></details>`).join('')}</div></div></section>`
    : '';

  const relAuthor = await relatedCards(data.related_author_books, authorSlug, known);
  const relRegression = await relatedCards(data.related_regression_books, authorSlug, known);
  const related = [
    relAuthor && `<section class="section book-related" aria-labelledby="otros-autor"><div class="wrap"><h2 id="otros-autor">Otros libros de ${esc(author.name)}</h2><ul class="book-cards">${relAuthor}</ul><p class="book-more-link"><a href="/autores/${esc(authorSlug)}/">Ver todos los libros de ${esc(author.name)}</a></p></div></section>`,
    relRegression && `<section class="section book-related" aria-labelledby="otros-tema"><div class="wrap"><h2 id="otros-tema">Otros libros sobre terapia regresiva</h2><ul class="book-cards">${relRegression}</ul></div></section>`
  ].filter(Boolean).join('\n');

  const bookLd = {
    '@type': 'Book', '@id': `${canonical}#libro`, name: title, url: canonical,
    ...(hasOriginal ? {alternateName: data.original_title} : {}),
    author: data.authors.map(x => ({'@type':'Person', name:x.name, ...(x.slug ? {url:`${SITE}/autores/${x.slug}/`} : {})})),
    inLanguage: data.languages || ['es'],
    ...(data.primary_isbn ? {isbn: data.primary_isbn} : {}),
    ...(hasCover ? {image: `${SITE}${coverSrc}`} : {}),
    ...(data.book_description ? {description: data.book_description} : {}),
    ...(data.first_published ? {copyrightYear: String(data.first_published)} : {}),
    ...(data.keywords ? {keywords: data.keywords.join(', ')} : {})
  };
  const faqLd = faq.length ? {
    '@type': 'FAQPage', '@id': `${canonical}#preguntas`, url: canonical, about: {'@id': `${canonical}#libro`},
    mainEntity: faq.map(f => ({'@type':'Question', name: f.q, acceptedAnswer: {'@type':'Answer', text: plain(f.a)}}))
  } : null;
  // El BreadcrumbList lo genera _includes/migas.html a partir de la URL.
  const jsonLd = JSON.stringify(faqLd ? {'@context':'https://schema.org', '@graph':[bookLd, faqLd]} : {'@context':'https://schema.org', ...bookLd}).replace(/</g, '\\u003c');

  const values = {
    MIGAS: JSON.stringify(title),
    TITLE: esc(title), AUTHOR: esc(author.name), AUTHORS_DISPLAY: esc(authorsDisplay), AUTHORS_LINKED: authorsLinked, AUTHOR_SLUG: esc(authorSlug),
    ORIGINAL_LINE: hasOriginal ? `<p class="book-original">Título original: <em>${esc(data.original_title)}</em></p>` : '',
    LEAD: esc(data.lead), COVER_BLOCK: coverBlock, HERO_ACTIONS: heroActions ? `<div class="actions">${heroActions}</div>` : '', EDITION_DETAILS: editionDetails, FLAP: flap,
    ABOUT_HEADING: esc(data.about_heading || `Sobre ${title}`),
    ABOUT: data.about.map(x => `<p>${esc(x)}</p>`).join('') + extraSections, BRIDGE: bridge, FAQ: faqBlock,
    LOAN_BLOCK: loanBlock, MORE_OPTIONS: (onlineBlock || purchaseBlock) ? `<div class="book-more-options">${onlineBlock}${purchaseBlock}</div>` : '',
    RELATED: related, JSON_LD: jsonLd, CANONICAL: canonical,
    DESCRIPTION: esc(data.meta_description || metaDescription(title, authorsDisplay, author.name, hasLoan, hasArchive)),
    PAGE_TITLE: esc(data.page_title || pageTitle(title, authorsDisplay, author.name, hasLoan)),
    AVAILABILITY_SOURCE: esc(hasLoan ? availabilitySource : ''), WORK_SLUG: esc(data.work_slug)
  };
  // Jekyll procesa las fichas (para incluir el pie común): ningún dato puede
  // contener sintaxis Liquid, o GitHub Pages la interpretaría.
  for (const [k, v] of Object.entries(values)) {
    if (/{{|{%/.test(v)) throw new Error(`${input}: el campo ${k} contiene «{{» o «{%», que Jekyll interpretaría.`);
  }
  let html = template;
  for (const [k, v] of Object.entries(values)) html = html.split(`{{${k}}}`).join(v);
  if (/{{[A-Z0-9_]+}}/.test(html)) throw new Error(`${input}: la plantilla contiene variables sin resolver.`);
  const output = resolve(ROOT, `autores/${authorSlug}/libros/${data.slug}/index.html`);
  await mkdir(dirname(output), {recursive:true});
  // Conserva el bloque de etiquetas sociales que escribe scripts/seo.mjs.
  const previous = await exists(output) ? await readFile(output, 'utf8') : '';
  const social = previous.match(/<!-- social -->[\s\S]*?<!-- \/social -->/);
  if (social && !html.includes('<!-- social -->')) html = html.replace('</head>', () => `${social[0]}\n</head>`);
  await writeFile(output, html, 'utf8');
  console.log(`Generada: ${relative(ROOT, output)}`);
}

// Etiquetas sociales y sitemap al día con lo que se acaba de generar.
if (!args.includes('--no-seo')) execFileSync(process.execPath, [resolve(ROOT, 'scripts/seo.mjs')], { stdio: 'inherit', cwd: ROOT });
