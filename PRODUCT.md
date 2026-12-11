# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas adultas, principalmente de Tenerife, que quieren comprender el origen de emociones, bloqueos, miedos o patrones que se repiten en su vida y valoran si iniciar un proceso de terapia regresiva presencial. Llegan sobre todo desde búsqueda orgánica, con dudas previas (qué se siente, si se pierde el control, cuántas sesiones, por qué solo presencial) y necesitan información clara antes de escribir.

Audiencia secundaria: lectores interesados en profundizar en la terapia regresiva y la continuidad de la conciencia a través de los artículos y la biblioteca de autores y libros. Con las fichas de libros, además, quieren saber dónde conseguir cada libro en préstamo en una biblioteca pública de Canarias.

## Product Purpose

Sitio estático de **Mi Terapia Regresiva** (miterapiaregresiva.com): presenta la terapia regresiva, la forma de trabajar y a la terapeuta, y resuelve dudas para que la persona decida con información suficiente.

El éxito tiene dos partes con el mismo peso:
- **Visibilidad orgánica:** posicionamiento SEO local y tráfico desde búsqueda (ver `docs/ANALISIS-GSC-Y-PLAN-SEO-90-DIAS.md` en producción).
- **Contacto informado:** que escriban por WhatsApp o correo personas adecuadas para el proceso y que ya entienden cómo funciona.

## Positioning

Una terapeuta con más de 20 años en los ámbitos social, educativo y terapéutico, formada en Terapia Regresiva en Barcelona en 2011 (en una escuela cuya creadora es discípula de Brian Weiss), que ha vivido la regresión también como paciente. Proceso individual, estructurado y con final: entrevista inicial, primera sesión de unas dos horas, siguientes de hora y media, y de forma orientativa no más de ocho o nueve sesiones. Exclusivamente presencial en San Cristóbal de La Laguna. Contempla recuerdos de esta vida y experiencias que se presentan como vidas anteriores sin exigir que la persona comparta esas creencias.

## Operating Context

- El visitante suele investigar en el móvil antes de contactar; el contacto se hace por WhatsApp o correo electrónico (no hay formulario ni reserva online).
- Instagram `@miterapiaregresiva` como canal complementario.
- Desarrollo en el repo `stg` y promoción manual al repo de producción `miterapiaregresiva.github.io` (GitHub Pages, dominio miterapiaregresiva.com).

## Capabilities and Constraints

- Sitio HTML/CSS/JS estático sin framework, alojado en GitHub Pages. Estilos en `assets/styles.css` y hojas complementarias; JS en `assets/site.js`.
- **La referencia de lo publicado es el repo de producción**, no `stg`: los dos se han separado. Producción tiene cambios que `stg` no tiene (política de cookies, banner de consentimiento actualizado, cambios en portada y sitemap, plan SEO en `docs/`).
- Núcleo publicado: Inicio, Terapia regresiva, Cómo trabajo, Sobre mí, Preguntas frecuentes, Artículos, Contacto.
- Recursos secundarios publicados: Biblioteca, índice y fichas de autores, y bibliografías básicas. La biblioteca es deliberadamente secundaria, no eje de navegación.
- **Pendiente de llevar a producción (solo existe en `stg`):** fichas de libros y fichas de autores ampliadas, con disponibilidad en las bibliotecas públicas de Canarias a través del catálogo **RED BICA**, que indica en qué biblioteca e isla hay ejemplares y cuántos están disponibles.
  - Contenido editorial en JSON (`data/book-pages/`, `data/books/`, `data/library/`), generado con `scripts/generate-book-pages.mjs` y `templates/book-detail.html` (ver `BOOK-PAGE-GENERATOR.md`, `FICHA-LIBRO.md`).
  - Disponibilidad en `data/availability/*.json`, refrescada a diario por `scripts/refresh_bica_availability.py` (workflow `bica-daily-refresh.yml`, solo consultas GET públicas) y pintada en cliente por `assets/book-library.js`. La disponibilidad nunca va incrustada en el HTML.
  - Aviso obligatorio: la disponibilidad se actualiza una vez al día y se recomienda llamar a la biblioteca antes de desplazarse.
- Banner de consentimiento de cookies (`assets/consent.js`, `assets/consent.css`) y páginas legales (privacidad, cookies, licencias).
- `TODO.md` es solo de staging y nunca se promociona. `PRODUCT.md` (y `DESIGN.md` cuando exista) se mantienen en ambos repos con el mismo contenido; en producción `_config.yml` los excluye de GitHub Pages.

## Brand Commitments

- **Tono sobrio, no sensacionalista.** La regresión no se presenta como curiosidad ni espectáculo; no se intenta convencer a nadie ni se prometen resultados.
- **Solo presencial y solo con adultos.** Sin terapia online. Se indica que el acompañamiento no sustituye la atención médica, psicológica o psiquiátrica, y que si la terapia no es adecuada se comunica antes de empezar.
- **Privacidad y cumplimiento.** Consentimiento de cookies conforme a la AEPD, seguimiento mínimo y confidencialidad como valor central.
- Valores declarados: responsabilidad, puntualidad, confidencialidad, respeto y atención individual. La terapeuta acompaña, no posee respuestas superiores a las de la persona.

## Evidence on Hand

- Textos propios: páginas del núcleo y artículos en `articulos/`.
- Biblioteca de autores y libros con datos en `data/`.
- Recursos de marca e imágenes en `assets/` (lockup, iconos, imágenes); licencias en `licencias-de-recursos/`.
- No hay testimonios, reseñas, precios publicados ni casos de éxito en el sitio: no inventarlos.

## Product Principles

1. Informar antes de convencer: la persona decide con información clara y honesta.
2. Sobriedad y respeto por encima de lo llamativo; nada que trivialice la experiencia.
3. Lo local y presencial como rasgo central (Tenerife, La Laguna), no como limitación.
4. El núcleo manda; la biblioteca apoya sin competir con él.
5. Privacidad por defecto.

## Accessibility & Inclusion

Sin estándar formal confirmado. El sitio ya incluye enlace para saltar al contenido; tomar WCAG 2.1 AA como referencia de trabajo.
