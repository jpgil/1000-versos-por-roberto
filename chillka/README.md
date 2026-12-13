# chillka

Biblioteca que compila un libro escrito en Markdown a una página estática y lo lee como libro de hojas: doble hoja con hojas que se doblan al pasar en laptop, una hoja con toques y flechas (sin animación) en celular, e impresión A5. Hoy vive dentro de `1000-versos-por-roberto`; está aquí aislada para separarla más adelante como biblioteca independiente.

| Archivo | Rol |
| --- | --- |
| `build.mjs` | Compilador (Node, sin dependencias). Lee `content/libro.md` de la carpeta del libro y escribe en `docs/` (propiedad `salida`) el `index.html`, `robots.txt`, `sitemap.xml` y una copia del lector y del tema.txt` y `sitemap.xml`. |
| `reader.js` | Lector: pagina el texto y lo monta con [StPageFlip](https://github.com/Nodlik/StPageFlip) (MIT, desde jsDelivr). |
| `book.css` | Estructura: paginación, visor, barra, impresión A5. Solo trae valores neutros. |
| `themes/libro-antiguo.css` | **Tema actual**: papel marfil, tinta sepia, EB Garamond, versalitas y adornos. |

## Uso

Desde la carpeta del libro (la que contiene `content/libro.md`):

```bash
node chillka/build.mjs            # compila
node chillka/build.mjs --revisar  # solo el recuento de versos
node chillka/build.mjs ruta/libro # compila otra carpeta
```

El `index.html` generado enlaza `chillka/book.css` y `chillka/reader.js` con rutas relativas; el compilador copia esa carpeta (sin `build.mjs`) junto al libro, para que `docs/` se publique sola.

## Ajustes

- Duración del giro de la hoja: constante `TIEMPO_GIRO` (milisegundos) en `reader.js`.
- Marcas del manuscrito y propiedades del libro: ver `content/instrucciones.md` del libro.

## Temas

El aspecto vive en `themes/<nombre>.css`, que se carga después de `book.css`. Se elige con la propiedad `tema` del front matter del manuscrito (por defecto, `libro-antiguo`). Para crear otro, copia `themes/libro-antiguo.css` y cambia las variables (`--papel`, `--tinta`, `--serif`, `--sombra`…) y los adornos.

## Pendiente para independizarla

Los textos de la interfaz (ayuda, avisos, botones) están escritos para este libro; falta volverlos configurables y definir cómo se versiona la biblioteca.

## Artefactos y configuración

La carpeta del libro lleva un `chillka.yml` con la configuración: `libro` (manuscrito), `salida` (carpeta publicada), `nombre` (base de los archivos) y `artefactos` (`web`, `pdf`, `epub`). `build.mjs` genera lo que se pida y la última página del libro enlaza a los PDF y EPUB activados, con la firma «Generado con chillka».

| Archivo | Rol |
| --- | --- |
| `epub.mjs` | EPUB 3 sin dependencias (zip propio, un XHTML por capítulo, índice de navegación). |
| `pdf.py` | PDF A5 en Python con `fpdf2`; se ejecuta con `uv run` y necesita el `pyproject.toml` de la raíz del libro. |
| `fonts/` | EB Garamond (OFL) para el PDF; no se copia a la carpeta publicada. |

## Hook de pre-commit

`.githooks/pre-commit` (en la raíz del libro) regenera `docs/` antes de cada commit que toque el manuscrito, `chillka/` o `chillka.yml`. Se activa una vez por equipo con `git config core.hooksPath .githooks`. Requiere que el build sea reproducible: por eso `epub.mjs` y `pdf.py` usan la propiedad `fecha` del libro en lugar de la hora actual.
