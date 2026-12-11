# Surface brief: Ficha de libro

Estado: confirmado por la usuaria (2026-12-11). Base: `FICHA-LIBRO.md` v1 de `stg`, revisada.
Modo: **Read** (entender el libro y cómo conseguirlo), con puente hacia la terapia.

## Para quién y para qué
- Llega sobre todo desde Google buscando un libro concreto (Weiss, Newton…). Tiene curiosidad, a menudo una inquietud personal, y aún no conoce la terapia.
- Éxito final: que pase del libro a la terapia (Cómo trabajo o Contacto), sin urgencia comercial.

## Por qué es único
- Indica en qué biblioteca de Canarias (isla, municipio, biblioteca) hay ejemplares del libro y si están disponibles (RED BICA).
- Relaciona los temas del libro con un proceso presencial en Tenerife, sin vender y sin exigir creencias.

## Orden de la página
1. Migas de pan: Inicio → Biblioteca → Autores → Autor → Libro.
2. Hero: eyebrow, H1, autor, título original (si difiere), descripción de 1–2 frases, portada acreditada. Ediciones e ISBN plegados en "Datos de esta obra". Botones "Pedir prestado en Canarias" y "Leer online", ambos con scroll a su sección.
3. Sobre el libro: 2–3 párrafos neutros.
4. Conexión temática (nuevo): bloque sobrio que relaciona los temas del libro con la terapia regresiva; enlaces a Cómo trabajo y Contacto.
5. Cómo conseguir {Título}:
   - Préstamo gratuito en Canarias, con la disponibilidad integrada como listado (isla, municipio, biblioteca, disponible/prestado). Aviso de llamar antes de desplazarse.
   - Leer online: solo ejemplares concretos de Internet Archive.
   - Comprar: TodosTusLibros, IberLibro y OSDAD como tres enlaces de texto del mismo peso, sin logotipos.
6. Otros libros del autor y otros libros sobre terapia regresiva: tarjetas compactas (4 columnas en escritorio, 2 en móvil).
7. Cierre: Terapia regresiva, Preguntas frecuentes, Artículos, Cómo trabajo; pie completo.

Momento principal: la disponibilidad en bibliotecas, legible y no como cifras KPI.

## Alcance
- Todo el catálogo: las 19 fichas existentes entre `stg` y producción, más fichas nuevas para los libros con datos RED BICA de Fiore, Wambach, Stevenson y Moody (datos editoriales redactados por Claude y aprobados por la usuaria).
- Búsqueda en RED BICA (2026-12-11): Tendam, Whitton, Netherton, Woolger y Winafred Blake Lucas no tienen ejemplares; sus fichas usan el aviso honesto de "ningún ejemplar en Canarias".
- URLs que cambian (p. ej. `destino-de-las-almas` frente a `el-destino-de-las-almas`): una URL por libro; las antiguas pasan a páginas de redirección con `canonical` (GitHub Pages no permite redirecciones de servidor).
- Se llevan de `stg` a producción: generador, datos y plantilla, script y workflow diario de BICA, `book-library.js`. En producción, sin `noindex`.
- No se toca: cabecera, pie, banner de cookies, botones flotantes, resto del sitio.
- Fuera: imaginería mística o religiosa, urgencia comercial, logotipos de tiendas, cifras grandes tipo KPI.

## Estados
- BICA cargando o con error: texto estático con enlace al registro de BICA.
- Hay ejemplares pero ninguno disponible: "todos prestados".
- Ningún ejemplar en Canarias: aviso honesto y se destaca la lectura online.
- Muchas islas: agrupación por isla, plegable.
- Sin copia en Internet Archive: se oculta "Leer online" (sección y botón).
- Sin portada: símbolo de la marca sobre lavanda.
- Títulos largos, coautores, título original igual al español (no se repite), libros solo en inglés.
- Móvil: la portada no domina; orden portada → título → acciones; créditos de imagen nunca recortados.

## Restricciones
- Sistema visual de `DESIGN.md`.
- HTML estático generado desde JSON; disponibilidad pintada en cliente desde `data/availability/`.
- JSON-LD Book y BreadcrumbList. WCAG 2.1 AA como referencia.

## Decisiones abiertas
- Texto de la conexión temática por libro: lo redacta Claude y lo aprueba la usuaria. Sin promesas de resultados ni testimonios.
- URL de "Destino de las almas" (decidido): se mantiene `destino-de-las-almas` de producción; se renombra en los datos de `stg`. No hacen falta redirecciones.
