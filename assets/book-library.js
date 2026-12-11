/*
 * Disponibilidad diaria de RED BICA en las fichas de libro.
 * Lee data/availability/{autor}.json (actualizado a diario por un workflow)
 * y pinta las bibliotecas agrupadas por isla. Sin JavaScript, la ficha
 * conserva el resumen estático y el enlace a RED BICA que escribe el generador.
 */
(() => {
  const root = document.querySelector('[data-book-library]');
  if (!root) return;

  // Portadas externas: si la imagen falla, se muestra la portada genérica.
  const FALLBACK_COVER = '/assets/images/books/portada-no-disponible.webp';
  root.querySelectorAll('.book-cover img, .book-card-cover').forEach(img => {
    const swap = () => { if (!img.src.endsWith(FALLBACK_COVER)) img.src = FALLBACK_COVER; };
    img.addEventListener('error', swap, {once:true});
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) swap();
  });

  const availabilitySource = root.getAttribute('data-availability-source');
  const workSlug = root.getAttribute('data-work-slug');
  const target = root.querySelector('[data-island-status]');
  if (!availabilitySource || !workSlug || !target) return;
  const directorySource = root.getAttribute('data-library-directory') || '/data/libraries/canarias.json';

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const NEW_TAB = '<span class="visually-hidden"> (abre en una pestaña nueva)</span>';
  const ISLAND_ORDER = ['TF','GC','LZ','FV','LP','LG','EH'];
  const fallbackHtml = target.innerHTML;

  // Municipio por red de RED BICA, para sedes que aún no están en el directorio oficial.
  const NETWORK_MUNICIPALITY = {
    EH03:'El Pinar',EH00:'Frontera',EH01:'Valverde',
    FV03:'Antigua',FV04:'Betancuria',FV01:'La Oliva',FV02:'Puerto del Rosario',FV00:'Puerto del Rosario',FV05:'Pájara',FV07:'Tuineje',FV06:'Tuineje',
    GC19:'Agaete',GC10:'Agüimes',GC20:'Artenara',GC11:'Arucas',GC15:'Firgas',GC17:'Gáldar',GC22:'Gáldar',GC09:'Ingenio',GC41:'La Aldea de San Nicolás',
    GC29:'Las Palmas de Gran Canaria',GC21:'Las Palmas de Gran Canaria',GC00:'Las Palmas de Gran Canaria',GC34:'Las Palmas de Gran Canaria',GC25:'Las Palmas de Gran Canaria',GC24:'Las Palmas de Gran Canaria',GC36:'Las Palmas de Gran Canaria',GC30:'Las Palmas de Gran Canaria',GC26:'Las Palmas de Gran Canaria',GC31:'Las Palmas de Gran Canaria',GC23:'Las Palmas de Gran Canaria',GC33:'Las Palmas de Gran Canaria',GC40:'Las Palmas de Gran Canaria',GC32:'Las Palmas de Gran Canaria',GC37:'Las Palmas de Gran Canaria',GC27:'Las Palmas de Gran Canaria',GC01:'Las Palmas de Gran Canaria',GC28:'Las Palmas de Gran Canaria',
    GC03:'Mogán',GC06:'Moya',GC39:'Moya',GC16:'San Bartolomé de Tirajana',GC07:'Santa Brígida',GC12:'Santa Lucía',GC08:'Santa María de Guía',GC18:'Tejeda',GC38:'Telde',GC04:'Telde',GC14:'Teror',GC13:'Valleseco',GC02:'Valsequillo de Gran Canaria',GC05:'Vega de San Mateo',
    LG00:'San Sebastián de La Gomera',LG01:'Valle Gran Rey',LG02:'Vallehermoso',
    LP07:'Barlovento',LP06:'Breña Alta',LP14:'Breña Baja',LP17:'El Paso',LP01:'El Paso',LP12:'Fuencaliente',LP15:'Garafía',LP02:'Los Llanos de Aridane',LP18:'Los Llanos de Aridane',LP16:'Los Llanos de Aridane',LP13:'Puntagorda',LP05:'Puntallana',LP03:'San Andrés y Sauces',LP00:'Santa Cruz de La Palma',LP11:'Santa Cruz de La Palma',LP10:'Santa Cruz de La Palma',LP09:'Tazacorte',LP08:'Tijarafe',LP04:'Villa de Mazo',
    LZ00:'Arrecife',LZ01:'Arrecife',LZ07:'Haría',LZ03:'San Bartolomé',LZ04:'Teguise',LZ05:'Tinajo',LZ02:'Tías',
    TF15:'Adeje',TF04:'Arafo',TF24:'Arico',TF11:'Arona',TF17:'Buenavista del Norte',TF14:'Candelaria',TF20:'El Rosario',TF23:'El Sauzal',TF31:'El Tanque',TF18:'Fasnia',TF19:'Garachico',TF12:'Granadilla de Abona',TF16:'Guía de Isora',TF26:'Güímar',TF08:'Icod de Los Vinos',TF25:'La Guancha',TF27:'La Matanza de Acentejo',TF10:'La Orotava',TF34:'La Orotava',TF52:'La Orotava',TF33:'La Orotava',TF03:'La Victoria de Acentejo',TF13:'Los Realejos',TF21:'Los Silos',TF07:'Puerto de la Cruz',TF46:'Puerto de la Cruz',TF51:'Puerto de la Cruz',TF36:'San Cristóbal de La Laguna',TF38:'San Cristóbal de La Laguna',TF09:'San Cristóbal de La Laguna',TF54:'San Cristóbal de La Laguna',TF47:'San Cristóbal de La Laguna',TF37:'San Cristóbal de La Laguna',TF35:'San Cristóbal de La Laguna',TF28:'San Juan de La Rambla',TF05:'San Miguel de Abona',TF48:'Santa Cruz de Tenerife',TF42:'Santa Cruz de Tenerife',TF50:'Santa Cruz de Tenerife',TF00:'Santa Cruz de Tenerife',TF39:'Santa Cruz de Tenerife',TF49:'Santa Cruz de Tenerife',TF41:'Santa Cruz de Tenerife',TF01:'Santa Cruz de Tenerife',TF22:'Santa Úrsula',TF29:'Santiago del Teide',TF30:'Tacoronte',TF06:'Tegueste',TF32:'Vilaflor'
  };

  function formatChecked(value) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('es-ES', {timeZone:'Atlantic/Canary', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'}).format(date) + ', hora canaria';
  }

  function libraryLabel(directory, libraryId, library, branchId, branch) {
    const municipality = directory?.municipality || library?.municipality || NETWORK_MUNICIPALITY[libraryId] || '';
    if (directory) return {name: directory.name, municipality};
    const branchName = String(branch?.name || '').trim();
    if (/\b(biblioteca|centro bibliotecario|instituto|universidad|archivo)\b/i.test(branchName)) return {name: branchName, municipality};
    // La cabecera de red que llega del parser puede no ser la de la sede:
    // se usa una denominación funcional y el nombre de la sede aparte.
    const base = /biblioteca pública municipal/i.test(library?.name || '') ? 'Biblioteca Pública Municipal' : 'Biblioteca pública';
    return {name: municipality ? `${base} de ${municipality}` : base, municipality, place: branchName ? `Sede de ${branchName}` : ''};
  }

  function contactDetails(d) {
    if (!d) return '';
    const rows = [];
    if (d.address) rows.push(`<div><dt>Dirección</dt><dd>${esc(d.address)}</dd></div>`);
    if (d.opening_hours) rows.push(`<div><dt>Horario</dt><dd>${[].concat(d.opening_hours).map(esc).join('<br>')}</dd></div>`);
    if (d.phone) rows.push(`<div><dt>Teléfono</dt><dd><a href="tel:${esc(String(d.phone).replace(/\s+/g, ''))}">${esc(d.phone)}</a></dd></div>`);
    if (d.email) rows.push(`<div><dt>Correo</dt><dd><a href="mailto:${esc(d.email)}">${esc(d.email)}</a></dd></div>`);
    if (!rows.length) return '';
    const official = d.directory_url ? `<p><a href="${esc(d.directory_url)}" target="_blank" rel="noopener noreferrer">Ficha oficial de la biblioteca${NEW_TAB}</a></p>` : '';
    return `<details class="branch-contact"><summary>Dirección, horario y teléfono</summary><dl>${rows.join('')}</dl>${official}</details>`;
  }

  function render(data, directory) {
    const work = data?.works?.[workSlug];
    const permalinks = new Map();
    (data?.records || []).filter(r => r.work_slug === workSlug).forEach(r => {
      (r.copies || []).forEach(c => {
        const key = `${c.library_id}:${c.branch_id}`;
        if (!permalinks.has(key)) permalinks.set(key, r.permalink);
      });
    });

    const islands = ISLAND_ORDER.map(code => [code, work?.islands?.[code]])
      .filter(([, island]) => island && Number(island.copies || 0) > 0)
      .map(([code, island]) => {
        const branches = [];
        Object.entries(island.libraries || {}).forEach(([libraryId, library]) => {
          Object.entries(library.branches || {}).forEach(([branchId, branch]) => {
            if (Number(branch?.copies || 0) <= 0) return;
            const dir = directory[`${libraryId}:${branchId}`];
            branches.push({
              ...libraryLabel(dir, libraryId, library, branchId, branch),
              copies: Number(branch.copies || 0),
              available: Number(branch.available || 0),
              permalink: permalinks.get(`${libraryId}:${branchId}`) || '',
              dir
            });
          });
        });
        branches.sort((a, b) => a.municipality.localeCompare(b.municipality, 'es') || a.name.localeCompare(b.name, 'es'));
        return {code, name: island.name || code, branches,
          copies: branches.reduce((s, b) => s + b.copies, 0),
          available: branches.reduce((s, b) => s + b.available, 0)};
      })
      .filter(island => island.branches.length);

    const updated = formatChecked(work?.last_checked || data?.last_checked);
    const updatedWrap = root.querySelector('[data-updated-wrap]');
    if (updated && updatedWrap) {
      root.querySelector('[data-updated]').textContent = updated;
      updatedWrap.hidden = false;
    }

    if (!islands.length) {
      target.innerHTML = '<p>Ahora mismo RED BICA no registra ejemplares prestables de este libro en las bibliotecas de Canarias.</p>' + fallbackHtml;
      return;
    }

    const libraries = islands.reduce((s, i) => s + i.branches.length, 0);
    const copies = islands.reduce((s, i) => s + i.copies, 0);
    const available = islands.reduce((s, i) => s + i.available, 0);
    const summary = root.querySelector('[data-loan-summary]');
    if (summary) {
      summary.innerHTML = available
        ? `Hay <strong>${plural(available, 'ejemplar disponible', 'ejemplares disponibles')}</strong> en ${plural(libraries, 'biblioteca pública', 'bibliotecas públicas')} de Canarias${copies > available ? ` (${copies} en total; el resto está prestado)` : ''}.`
        : `Hay ${plural(copies, 'ejemplar', 'ejemplares')} en ${plural(libraries, 'biblioteca pública', 'bibliotecas públicas')} de Canarias, pero ahora mismo <strong>todos están prestados</strong>. Puedes reservarlo en RED BICA o preguntar en la biblioteca.`;
    }

    const VISIBLE = 6;
    // Con una sola isla se muestra abierta; con varias, todas plegadas.
    const openCode = islands.length === 1 ? islands[0].code : null;
    target.innerHTML = islands.map(island => {
      const municipalities = [...new Set(island.branches.map(b => b.municipality).filter(Boolean))];
      const long = island.branches.length > VISIBLE;
      const filter = long && municipalities.length > 1
        ? `<label class="island-filter"><span>Municipio</span><select data-municipality><option value="">Todos (${island.branches.length} bibliotecas)</option>${municipalities.map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join('')}</select></label>`
        : '';
      return `
      <details class="island" data-island="${esc(island.code)}"${island.code === openCode ? ' open' : ''}>
        <summary><span class="island-name">${esc(island.name)}</span><span class="island-count">${island.available ? plural(island.available, 'disponible', 'disponibles') : 'Todos prestados'} · ${plural(island.branches.length, 'biblioteca', 'bibliotecas')}</span></summary>
        <div class="island-body">${filter}
        <ul class="branch-list">${island.branches.map((b, i) => `
          <li class="branch ${b.available ? 'is-available' : 'is-loaned'}" data-municipality="${esc(b.municipality)}"${long && i >= VISIBLE ? ' data-extra hidden' : ''}>
            <div class="branch-main">
              <p class="branch-name">${esc(b.name)}</p>
              <p class="branch-place">${esc([b.municipality, b.place].filter(Boolean).join(' · '))}</p>
              ${contactDetails(b.dir)}
            </div>
            <p class="branch-state"><span class="branch-dot" aria-hidden="true"></span>${b.available ? `Disponible <span class="branch-count">${b.available} de ${b.copies}</span>` : `Prestado <span class="branch-count">0 de ${b.copies}</span>`}</p>
            ${b.permalink ? `<a class="branch-link" href="${esc(b.permalink)}" target="_blank" rel="noopener noreferrer">Ver en RED BICA${NEW_TAB}</a>` : ''}
          </li>`).join('')}
        </ul>
        ${long ? `<button class="button island-more" type="button" data-show-all>Ver las ${island.branches.length} bibliotecas de ${esc(island.name)}</button>` : ''}
        </div>
      </details>`;
    }).join('');

    target.querySelectorAll('.island').forEach(island => {
      const rows = [...island.querySelectorAll('.branch')];
      const more = island.querySelector('[data-show-all]');
      const select = island.querySelector('[data-municipality]');
      more?.addEventListener('click', () => {
        rows.forEach(r => { if (!select?.value || r.dataset.municipality === select.value) r.hidden = false; });
        more.hidden = true;
      });
      select?.addEventListener('change', () => {
        const m = select.value;
        rows.forEach(r => { r.hidden = m ? r.dataset.municipality !== m : Boolean(more && !more.hidden && r.hasAttribute('data-extra')); });
        if (more && m) more.hidden = true;
        if (more && !m) more.hidden = rows.every(r => !r.hidden);
      });
    });
  }

  const getJson = url => fetch(url, {credentials:'same-origin'}).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
  target.setAttribute('aria-busy', 'true');
  Promise.all([getJson(availabilitySource), getJson(directorySource).then(d => d.libraries || {}).catch(() => ({}))])
    .then(([data, directory]) => render(data, directory))
    .catch(() => {
      target.innerHTML = '<p class="book-loan-error">No hemos podido cargar ahora la lista de bibliotecas.</p>' + fallbackHtml;
    })
    .finally(() => target.removeAttribute('aria-busy'));
})();
