# Cabecera, menú y migas de pan

Las tres piezas comunes de cada página son includes de Jekyll, que GitHub Pages procesa al publicar:

| Pieza | Archivo | En la página |
|---|---|---|
| Cabecera y menú | `_includes/cabecera.html` | `{% include cabecera.html %}` |
| Migas de pan | `_includes/migas.html` | `{% include migas.html %}` |
| Pie | `_includes/pie.html` | `{% include pie.html %}` |

## Menú

El orden y los textos están en `_data/menu.yml`. La cabecera marca:

- la página actual con `aria-current="page"`;
- la sección, con `aria-current="true"`: **Artículos** dentro de `/articulos/…` y **Biblioteca** dentro de `/autores/…`.

## Migas de pan

Se construyen solas a partir de la URL. Cada página indica su etiqueta en el front matter:

```yaml
---
migas: "Sobre mí"
---
```

- Cada nivel de la ruta que tenga página con `migas` aparece en las migas; los que no, se omiten.
- `/autores/` cuelga de la Biblioteca aunque la URL no lo diga.
- Sin `migas` (portada, 404, contacto) no se pintan migas.
- El mismo include genera el `BreadcrumbList` en JSON-LD, así que las migas visibles y las que leen los buscadores siempre coinciden. No hay que añadir `BreadcrumbList` a mano.

Las fichas de libro y la Biblioteca reciben `migas` desde sus generadores (`scripts/build.mjs`).

## Página nueva

```html
---
migas: "Título corto"
---
<!doctype html>
…
<body>
{% include cabecera.html %}
<main id="contenido">
{% include migas.html %}
…
</main>
{% include pie.html %}
</body>
```
