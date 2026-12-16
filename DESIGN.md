---
name: Mi Terapia Regresiva
description: Explora tu historia. Comprende tu presente.
colors:
  amatista: "#6b3f78"
  amatista-oscura: "#4d2958"
  amatista-velo: "#eee4f1"
  amatista-foco: "#9a5caf"
  lavanda-alba: "#fbf9fc"
  lavanda-bruma: "#f4eef6"
  lavanda-pie: "#f6f1f7"
  blanco: "#ffffff"
  tinta: "#241f25"
  tinta-suave: "#474047"
  ceniza: "#625963"
  ceniza-lockup: "#514b52"
  linea: "#d9cfdd"
  whatsapp: "#167d3f"
  whatsapp-hover: "#0e6b37"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(2.45rem, 6vw, 5rem)"
    fontWeight: 330
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  display-accent:
    fontFamily: "Georgia, Times New Roman, serif"
    fontWeight: 400
  headline:
    fontFamily: "Georgia, Times New Roman, serif"
    fontSize: "clamp(1.7rem, 3.2vw, 2.65rem)"
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
  lead:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(1.08rem, 2vw, 1.35rem)"
    lineHeight: 1.7
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  eyebrow:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    letterSpacing: "0.14em"
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 400
rounded:
  pill: "999px"
  card: "30px"
  panel: "18px"
  banner: "20px"
  mark: "4px"
spacing:
  gutter: "1.25rem"
  card: "1.4rem"
  section: "clamp(3rem, 6vw, 5rem)"
  hero: "clamp(3rem, 7vw, 6rem)"
  max: "1120px"
  measure: "74ch"
components:
  button-primary:
    backgroundColor: "{colors.amatista}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.pill}"
    padding: "0.72rem 1.05rem"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.amatista-oscura}"
  button-secondary:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.amatista-oscura}"
    rounded: "{rounded.pill}"
    padding: "0.72rem 1.05rem"
    height: "46px"
  button-secondary-hover:
    backgroundColor: "{colors.amatista-velo}"
  card:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.card}"
    padding: "1.4rem"
  menu-link:
    textColor: "{colors.tinta}"
    rounded: "{rounded.pill}"
    padding: "0.55rem 0.7rem"
    height: "44px"
  menu-link-active:
    backgroundColor: "{colors.amatista-velo}"
    textColor: "{colors.amatista-oscura}"
  tag:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 0.55rem"
    typography: "{typography.label}"
  note:
    backgroundColor: "{colors.amatista-velo}"
    padding: "1.1rem 1.25rem"
  faq-item:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.panel}"
    padding: "1rem 1.15rem"
  whatsapp-float:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.pill}"
    height: "58px"
---

# Design System: Mi Terapia Regresiva

## Overview

**Creative North Star: "La lavanda al atardecer"**

La web se siente como la última luz de la tarde: blanca casi lavanda, suave, cálida y dispuesta a la introspección. La amatista aparece solo donde hay que actuar o detenerse (botones, enlaces, el menú activo, una nota), y todo lo demás descansa en blancos con un leve tinte violeta y en texto de tinta oscura y legible. El tono es emotivo sin dramatismo: invita a mirar hacia dentro, nunca a impresionar.

La tipografía mezcla dos voces. La fuente del sistema lleva la información con claridad y sin adornos; Georgia, en los titulares de sección y en la palabra destacada del hero, aporta el registro íntimo y pausado. Las formas son redondeadas y amables: tarjetas de 30px y botones en píldora, con sombras amplias y muy tenues que apenas separan los planos.

Se rechazan expresamente la imaginería mística o esotérica (galaxias, chakras, ojos, velas, dorados místicos), cualquier alusión religiosa, la estética clínica (azul sanitario, iconos médicos), la urgencia comercial (contadores, ofertas, llamadas agresivas) y las fotos de stock genéricas.

**Key Characteristics:**
- Fondo blanco que se funde en lavanda (degradado de `#fff` a lavanda alba en las primeras 26rem).
- Un único acento, la amatista, usado con moderación.
- Titulares de sección en Georgia; interfaz y lectura en la fuente del sistema.
- Píldoras y esquinas generosas; sombras ambientales casi imperceptibles.
- Lectura cómoda: interlineado de 1.7 y medida máxima de 74 caracteres.

## Colors

Una paleta de un solo acento: amatista sobre blancos lavanda, con neutros de tinta cálida ligeramente violácea.

### Primary
- **Amatista** (#6b3f78): botón principal, bordes de botones secundarios, eyebrows, borde izquierdo de las notas.
- **Amatista oscura** (#4d2958): enlaces, texto de botones secundarios, estado hover del botón principal y del logotipo.
- **Velo amatista** (#eee4f1): hover de botones secundarios, menú activo, fondo de notas.
- **Amatista foco** (#9a5caf): anillo de foco de teclado (3px, separado 4px).

### Neutral
- **Lavanda alba** (#fbf9fc): fondo de página y cabecera translúcida.
- **Bruma lavanda** (#f4eef6): secciones alternas y fondos de imagen.
- **Lavanda de pie** (#f6f1f7): fondo del pie de página.
- **Blanco** (#ffffff): tarjetas, FAQ, banner de cookies, etiquetas.
- **Tinta** (#241f25): texto principal.
- **Tinta suave** (#474047): entradillas (`.lead`).
- **Ceniza** (#625963): metadatos, migas de pan, letra pequeña, pie.
- **Ceniza del lockup** (#514b52): `.com`, filetes y línea de servicio del logotipo.
- **Línea** (#d9cfdd): bordes de tarjetas, separadores de sección y tablas.

### Functional
- **Verde WhatsApp** (#167d3f, hover #0e6b37): exclusivo del botón flotante de WhatsApp. Es la única excepción a la paleta.

### Named Rules
**The One Gem Rule.** La amatista es la única gema de la paleta. Ningún otro color de acento entra en la interfaz salvo el verde funcional de WhatsApp.

**The Tinted Neutral Rule.** Ningún gris es neutro puro: fondos, líneas y textos secundarios llevan siempre un matiz violeta.

## Typography

**Display / Body Fonts:** fuente del sistema (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`). Clara, rápida y sin descargas.
**Headline Font:** Georgia (`Georgia, "Times New Roman", serif`). Aporta el registro íntimo y literario.

### Hierarchy
- **Display** (330, clamp(2.45rem, 6vw, 5rem), 1.02, -0.035em): solo el titular del hero. Una palabra o frase puede ir en `<em>` con Georgia 400 como acento emotivo.
- **Headline** (Georgia 400, clamp(1.7rem, 3.2vw, 2.65rem), 1.15): títulos `h2` de sección y de prosa.
- **Title** (700, 1.35rem / 1.18rem, 1.2): títulos de tarjeta `h2` / `h3`.
- **Lead** (clamp(1.08rem, 2vw, 1.35rem), color tinta suave, máx. 760px): entradilla bajo el titular.
- **Body** (400, 1rem, 1.7; 1.0625rem en móvil): lectura. Medida máxima de 74ch en `.prose`.
- **Eyebrow** (700, 0.78rem, mayúsculas, 0.14em, amatista): antetítulo sobre el titular.
- **Label** (0.82rem–0.95rem, ceniza): etiquetas, metadatos y migas de pan.

### Named Rules
**The Two Voices Rule.** Georgia habla en los titulares de sección; la fuente del sistema habla en todo lo demás. Nunca Georgia en párrafos, botones ni menús.

## Layout

- Contenedor `.wrap` de ancho máximo 1120px con 1.25rem de margen lateral (0.75rem por debajo de 700px).
- Prosa limitada a 74ch.
- Secciones con padding vertical clamp(3rem, 6vw, 5rem) separadas por una línea de 1px; las secciones `.alt` usan bruma lavanda.
- Hero dividido en dos columnas (1.12fr / 0.88fr) que pasa a una sola columna a 900px; en la portada el logotipo se coloca arriba en móvil.
- Rejillas de tarjetas de 2 o 3 columnas con 1.25rem de separación; 3 columnas pasan a 1 a 900px y 2 columnas pasan a 1 a 700px.
- Cabecera fija y translúcida (lavanda alba al 94% con desenfoque de 14px). En móvil el menú es una rejilla de 3 columnas con objetivos táctiles de 48px.
- Pie en 3 columnas (marca, navegación principal, recursos y legal), centrado en móvil.
- Puntos de corte: 1110px, 900px, 700px y 520px.

## Elevation & Depth

Planos casi planos con sombras ambientales amplias y muy tenues, teñidas de violeta oscuro. La profundidad se insinúa, no se marca.

**Shadow Vocabulary:**
- `0 18px 42px rgba(55,34,63,.10)`: imágenes de hero, retratos de autor y paneles destacados.
- `0 9px 26px rgba(55,34,63,.05)`: tarjetas.
- `0 18px 42px rgba(55,34,63,.18)`: banner de cookies.
- `0 10px 26px rgba(55,34,63,.18)`: botón flotante de cookies.
- `0 8px 22px rgba(55,34,63,.12)`: burbujas de ayuda de los botones flotantes.
- `0 12px 30px rgba(24,93,50,.28)`: botón flotante de WhatsApp.

### Named Rules
**The Dusk Shadow Rule.** Las sombras siempre se tiñen con violeta oscuro (`rgba(55,34,63,…)`), nunca con negro puro, y su opacidad no supera 0.18.

## Shapes

- Tarjetas, imágenes destacadas y retratos: 30px.
- Paneles secundarios (FAQ, datos de autor, licencias): 18px.
- Banner de cookies: 20px.
- Botones, menú, etiquetas y botones flotantes: píldora (999px).
- Notas: borde izquierdo amatista de 5px y esquinas derechas de 18px.
- Bordes de 1px en color línea; botones secundarios con 1.5px en amatista.
- Imágenes recortadas con `object-fit: cover` en proporciones fijas: 4/3 (hero, destacados), 3/2 (tarjetas), 4/5 (retratos).

## Components

### Buttons
Píldoras amables con una altura mínima de 46px (48px cuando un enlace suelto en un párrafo se convierte en botón, y a ancho completo en móvil).
- **Primario:** fondo amatista, texto blanco, peso 600. Hover: amatista oscura.
- **Secundario:** fondo blanco, borde de 1.5px amatista, texto amatista oscura. Hover: velo amatista.
- **Foco:** anillo amatista foco de 3px separado 4px.

### Navigation
Cabecera fija con el logotipo completo (símbolo de 68px, dominio, lema y línea de servicio) y enlaces en píldora de 44px de alto. El enlace activo (`aria-current="page"`) y el hover usan velo amatista con texto amatista oscura. Existe un enlace "Saltar al contenido".

### Cards
Superficie blanca, borde de 1px en color línea, radio de 30px, padding de 1.4rem y sombra mínima. La imagen superior sangra hasta los bordes. En listas de libros y autores el botón se ancla al final de la tarjeta.

### Note
Bloque de aviso con fondo velo amatista, borde izquierdo amatista de 5px y esquinas derechas de 18px.

### FAQ
Acordeones `<details>` blancos con radio de 18px. El `summary` va en peso 650 con una altura mínima de 48px.

### Tags
Píldoras pequeñas (0.82rem) blancas con borde de 1px en color línea.

### Author hero and facts
Ficha de autor con texto y retrato 4/5 en tarjeta de 30px. Sin foto, se muestra el símbolo de la marca sobre un degradado lavanda. Debajo, una rejilla de 4 datos con etiquetas en mayúsculas.

### Brand lockup
Símbolo, dominio **miterapiaregresiva** en 720 con `.com` en 300 y ceniza, lema con tracking amplio y línea de servicio entre filetes. Hay variantes para cabecera, hero de portada y pie.

### Floating actions
- **WhatsApp:** píldora verde de 58px abajo a la derecha, con burbuja "¿Hablamos?". Entra con una animación breve y late dos veces; respeta `prefers-reduced-motion`.
- **Configurar cookies:** botón circular blanco de 48px con borde amatista abajo a la izquierda.

### Consent banner
Tarjeta blanca fija abajo, de 44rem como máximo y radio de 20px. Los botones de aceptar y rechazar tienen el mismo peso visual.

## Do's and Don'ts

### Do:
- **Do** usar la amatista (#6b3f78) solo en elementos de acción, foco o énfasis puntual.
- **Do** usar Georgia 400 en los `h2` de sección y como acento en `<em>` dentro del titular del hero.
- **Do** mantener la prosa en 74ch como máximo y el interlineado en 1.7.
- **Do** usar radios de 30px en tarjetas y 999px en botones y etiquetas.
- **Do** teñir las sombras con `rgba(55,34,63,…)` y mantenerlas por debajo de 0.18 de opacidad.
- **Do** garantizar objetivos táctiles de al menos 44px (48px en móvil) y el anillo de foco amatista.
- **Do** dar el mismo peso visual a aceptar y rechazar en el consentimiento de cookies.
- **Do** respetar `prefers-reduced-motion` en cualquier animación.

### Don't:
- **Don't** usar imaginería mística o esotérica: galaxias, chakras, ojos, velas ni dorados místicos. La espiral sí se usa: es el motivo común de las ilustraciones en acuarela del sitio (paisajes de Canarias y escenas cotidianas).
- **Don't** incluir símbolos ni alusiones a ninguna religión.
- **Don't** usar estética clínica: azul sanitario, iconos médicos ni apariencia de hospital.
- **Don't** usar urgencia comercial: contadores, ofertas, banners llamativos ni llamadas a la acción agresivas.
- **Don't** usar fotos de stock genéricas, como personas meditando en la playa.
- **Don't** añadir otros colores de acento; el verde #167d3f es exclusivo del botón de WhatsApp.
- **Don't** usar negro puro en textos ni sombras.
- **Don't** usar Georgia en párrafos, botones ni menús.
