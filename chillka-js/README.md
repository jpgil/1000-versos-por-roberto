# chillka-js

Biblioteca que compila un libro escrito en Markdown a una página estática y lo lee como libro de hojas: doble hoja con hojas que se doblan al pasar en laptop, una hoja con toques y flechas (sin animación) en celular, e impresión A5. Hoy vive dentro de `1000-versos-por-roberto`; está aquí aislada para separarla más adelante como biblioteca independiente.

| Archivo | Rol |
| --- | --- |
| `build.mjs` | Compilador (Node, sin dependencias). Lee `content/libro.md` de la carpeta del libro y escribe `<salida>/index.html` (por defecto `artefactos/`, propiedad `salida`), `robots.txt` y `sitemap.xml`. |
| `reader.js` | Lector: pagina el texto y lo monta con [StPageFlip](https://github.com/Nodlik/StPageFlip) (MIT, desde jsDelivr). |
| `book.css` | Estructura: paginación, visor, barra, impresión A5. Solo trae valores neutros. |
| `themes/libro-antiguo.css` | **Tema actual**: papel marfil, tinta sepia, EB Garamond, versalitas y adornos. |

## Uso

Desde la carpeta del libro (la que contiene `content/libro.md`):

```bash
node chillka-js/build.mjs            # compila
node chillka-js/build.mjs --revisar  # solo el recuento de versos
node chillka-js/build.mjs ruta/libro # compila otra carpeta
```

El `index.html` generado enlaza `book.css` y `reader.js` con rutas relativas a `chillka-js/` (el compilador calcula la ruta según `salida`), así que la carpeta debe publicarse junto con él.

## Ajustes

- Duración del giro de la hoja: constante `TIEMPO_GIRO` (milisegundos) en `reader.js`.
- Marcas del manuscrito y propiedades del libro: ver `content/instrucciones.md` del libro.

## Temas

El aspecto vive en `themes/<nombre>.css`, que se carga después de `book.css`. Se elige con la propiedad `tema` del front matter del manuscrito (por defecto, `libro-antiguo`). Para crear otro, copia `themes/libro-antiguo.css` y cambia las variables (`--papel`, `--tinta`, `--serif`, `--sombra`…) y los adornos.

## Pendiente para independizarla

Los textos de la interfaz (ayuda, avisos, botones) están escritos para este libro; falta volverlos configurables y definir cómo se versiona la biblioteca.
