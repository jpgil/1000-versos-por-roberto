# 1000 versos por Roberto

Libro web homenaje de poesía criolla, sonetos y cuentos para la jubilación de Roberto Castillo (Paranal). Se presenta en la despedida del 21 de diciembre de 2026, donde se entrega un cuadro impreso con la portada y un código QR hacia este libro.

**URL pública (la del QR):** <https://jpgil.github.io/1000-versos-por-roberto/artefactos/>

> [!warning] URL fija
> La URL va impresa en el cuadro (15 dic 2026): no renombrar el repositorio, no cambiar la cuenta ni desactivar GitHub Pages: cualquiera de esas acciones rompe el QR.

## Estado

- Compilador y visor listos en local: manuscrito completo (715 de 1000 versos), hojas que se doblan al pasar (StPageFlip), letra del visor al 85 %, y lectura en laptop, celular e impresión.
- Publicado el 2026-12-13 en GitHub Pages (repositorio público, rama `main`, raíz): <https://github.com/jpgil/1000-versos-por-roberto>.

## Cómo funciona

Es un sitio **estático**, el manuscrito está en Markdown y un script lo compila a un `artefactos/index.html` autocontenido. 

```mermaid
%%{init: {"flowchart": {"useMaxWidth": true}, "theme": "neutral", "themeVariables": {"fontSize": "11px"}}}%%
flowchart LR
    A[content/libro.md<br/>manuscrito] --> B[chillka-js/build.mjs<br/>compilador]
    B --> C[artefactos/index.html<br/>texto completo]
    C --> D[chillka-js/reader.js<br/>hojas en pantalla]
    C --> E[chillka-js/book.css<br/>impresión A5]
```

| Archivo | Rol |
| --- | --- |
| `content/libro.md` | Manuscrito y propiedades del libro. |
| `content/instrucciones.md` | Reglas para escribir el manuscrito (marcas, recuento, lectura y papel). |
| `chillka-js/` | **Biblioteca lectora** (fuente), pensada para separarse después como biblioteca independiente. Ver [chillka-js/README.md](chillka-js/README.md). |
| `chillka-js/build.mjs` | Compilador (Node, sin dependencias): `libro.md` → `artefactos/index.html`, `robots.txt`, `sitemap.xml`. La carpeta de salida es configurable (`salida`). |
| `artefactos/index.html` | **Generado.** El libro: portada, índice y texto completo, con metadatos SEO. |
| `index.html`, `robots.txt`, `sitemap.xml` | **Generados** en la raíz: redirección al libro y archivos para buscadores. |
| `chillka-js/reader.js` | Comportamiento: pagina el texto y lo monta en StPageFlip (hojas que se doblan; doble hoja en laptop, una en celular), con teclado, táctil, ayuda e imprimir. |
| `chillka-js/book.css` | Estructura del visor y reglas de impresión A5. |
| `chillka-js/themes/libro-antiguo.css` | Tema actual: papel marfil `#f5efe2`, tinta `#2b241d`, EB Garamond. |
| `.nojekyll` | Hace que GitHub Pages sirva los archivos tal cual. |

## Uso

```bash
node chillka-js/build.mjs            # compila y muestra el recuento de versos
node chillka-js/build.mjs --revisar  # solo el recuento
```

Después de editar `content/libro.md` hay que recompilar y hacer commit de `artefactos/` y de los archivos generados de la raíz junto con el manuscrito. Las reglas del manuscrito están en [content/instrucciones.md](content/instrucciones.md).

## Publicación

GitHub Pages publica desde la rama `main`, en la raíz, sin paso de compilación en el servidor: lo que se publica son los archivos ya generados (Pages solo sirve la raíz o `/docs`, por eso el libro vive en la subruta `/artefactos/`).
