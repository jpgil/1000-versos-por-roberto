# 1000 versos por Roberto

Libro web homenaje de poesía criolla, sonetos y cuentos para la jubilación de Roberto Castillo (Paranal). Se presenta en la despedida del 21 de diciembre de 2026, donde se entrega un cuadro impreso con la portada y un código QR hacia este libro.

**URL pública prevista (la que irá en el QR):** <https://jpgil.github.io/1000-versos-por-roberto/>

> [!warning] URL fija
> Una vez impreso el cuadro (15 dic 2026), no renombrar el repositorio, no cambiar la cuenta ni desactivar GitHub Pages: cualquiera de esas acciones rompe el QR.

## Estado

- Compilador y visor listos en local: manuscrito completo (715 de 1000 versos), hojas que se doblan al pasar (StPageFlip), letra del visor al 85 %, y lectura en laptop, celular e impresión.
- Pendiente: crear el repositorio en GitHub (público), hacer push y activar Pages desde `main`, en la raíz. Hasta entonces la URL no responde.

## Cómo funciona

Es un sitio **estático**, como Prezzme: el manuscrito está en Markdown y un script lo compila a un `index.html` autocontenido. No hay `fetch` ni servidor: se publica tal cual. La única dependencia es la animación de página, [StPageFlip](https://github.com/Nodlik/StPageFlip) (`page-flip` 2.0.7, MIT), cargada desde jsDelivr con verificación de integridad (SRI); sin internet o si el CDN falla, el libro se lee como una columna de texto.

```mermaid
%%{init: {"flowchart": {"useMaxWidth": true}, "theme": "neutral", "themeVariables": {"fontSize": "11px"}}}%%
flowchart LR
    A[content/libro.md<br/>manuscrito] --> B[node build.mjs<br/>compilador]
    B --> C[index.html<br/>texto completo]
    C --> D[reader.js<br/>hojas en pantalla]
    C --> E[book.css<br/>impresión A5]
```

| Archivo | Rol |
| --- | --- |
| `content/libro.md` | Manuscrito y propiedades del libro. |
| `content/instrucciones.md` | Reglas para escribir el manuscrito (marcas, recuento, lectura y papel). |
| `build.mjs` | Compilador (Node, sin dependencias): `libro.md` → `index.html`, `robots.txt`, `sitemap.xml`. |
| `index.html` | **Generado.** Portada, índice y texto completo, con metadatos SEO. |
| `reader.js` | Comportamiento: pagina el texto y lo monta en StPageFlip (hojas que se doblan; doble hoja en laptop, una en celular), con teclado, táctil, ayuda e imprimir. |
| `book.css` | Presentación: papel marfil `#f5efe2`, tinta `#2b241d`, EB Garamond; reglas de impresión A5. |
| `.nojekyll` | Hace que GitHub Pages sirva los archivos tal cual. |

## Uso

```bash
node build.mjs            # compila y muestra el recuento de versos
node build.mjs --revisar  # solo el recuento
```

Después de editar `content/libro.md` hay que recompilar y hacer commit de `index.html` junto con el manuscrito. Las reglas del manuscrito están en [content/instrucciones.md](content/instrucciones.md).

## Publicación

GitHub Pages publica desde la rama `main`, en la raíz, sin paso de compilación en el servidor: lo que se publica es el `index.html` ya generado.
