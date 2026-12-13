---
Title: Cómo escribir el manuscrito
Updated: 2026-12-13
---
# Cómo escribir `content/libro.md`

El libro entero sale de **un solo archivo Markdown**: `content/libro.md`. Se edita ahí, se ejecuta `node chillka/build.mjs` y el compilador regenera la carpeta `docs/`: el libro (`index.html`), el PDF y el EPUB que pida `chillka.yml`, `robots.txt`, `sitemap.xml` y una copia del lector. Nada de eso se edita a mano.

Qué artefactos se generan (`web`, `pdf`, `epub`), el nombre de los archivos y la carpeta publicada se configuran en `chillka.yml`, en la raíz del repositorio.

## Propiedades del libro (front matter)

Van al inicio del archivo, entre dos líneas `---`.

| Propiedad | Para qué sirve |
| --- | --- |
| `titulo`, `antetitulo`, `subtitulo`, `pie` | Textos de la portada. En el título, « por » se compone en cursiva y salta de línea. |
| `tema` | Tema visual de `chillka/themes/` (por defecto, `libro-antiguo`). |
| `idioma`, `descripcion`, `url` | Metadatos para buscadores y redes. `url` es la dirección pública del libro (la del QR) y genera el `canonical` y el sitemap; debe terminar en `/`. |
| `fecha` | Fecha de edición `AAAA-MM-DD`. Va en los metadatos del EPUB y del PDF; al ser fija, compilar dos veces da archivos idénticos (necesario para el hook de pre-commit). Actualizarla cuando se publique una versión nueva. |
| `titular`, `anio`, `licencia`, `licencia_url` | Autoría y licencia del libro. Se muestran en la última página («© 2026 Titular. Obra bajo licencia …») y en los metadatos (`rel="license"`, JSON-LD). `anio` es opcional (por defecto, el año actual). |
| `prosa` | Lista de capítulos escritos en prosa (se justifican y las líneas se unen en párrafos). |
| `omitir` | Capítulos que no se publican (por ejemplo, el índice de trabajo del autor). |
| `fuera_de_recuento` | Capítulos que no cuentan para los 1000 versos (introducción, colaboradores). |

Los nombres de las listas deben coincidir con el título del capítulo, sin importar mayúsculas.

## Estructura

| Marca en Markdown | Resultado |
| --- | --- |
| `## I - SONETO` | Capítulo: empieza en hoja nueva y entra al índice. Un número romano inicial se muestra grande. |
| `### Título` o `**TÍTULO**` | Pieza dentro de un capítulo. |
| `*(aclaración)*` | Nota en cursiva bajo el título. |
| `3` o `3 - *(aclaración)*` (línea sola) | Marca numerada, por ejemplo cada cueca o brindis. |
| Líneas seguidas, sin línea en blanco | Una estrofa: **nunca se corta** entre dos hojas. |
| Una línea en blanco | Separa estrofas (o párrafos, en los capítulos de prosa). |
| `*Estrella:*`, `1 - *Lupchi:*` (línea sola) | Quién habla; no cuenta como verso. |
| `---` | Salto de hoja forzado. |
| `*cursiva*`, `**negrita**` | Énfasis dentro del texto. |

Lo que se ignora al publicar: los callouts (`> [!success] …`, notas del autor), los comentarios `%% … %%` y los títulos de nivel 1.

## Recuento de versos

`node chillka/build.mjs --revisar` muestra los versos por capítulo y cuántos faltan para 1000, con el mismo criterio del autor: se cuentan los versos y las líneas de los cuentos, no los títulos ni las aclaraciones entre paréntesis.

## Lectura y papel

- **Laptop o pantalla ancha:** libro abierto con dos hojas; la hoja se dobla como papel al pasar: clic en la hoja derecha avanza, en la izquierda retrocede (también se arrastra desde la esquina). Teclas: → ← Inicio Fin, I índice, F pantalla completa, H ayuda.
- **Celular:** una hoja a la vez, sin animación de hoja: se toca el lado derecho para avanzar y el izquierdo para retroceder, o se usan las flechas de la barra.
- **Papel o PDF:** Cmd+P (el botón de imprimir ya no está). Hojas A5 verticales, fondo blanco, márgenes de libro (más ancho junto al lomo), portada sin número, un capítulo por página nueva, estrofas sin cortar y número de página al pie. El índice impreso lista solo los capítulos, sin números de página. En Chrome, desactiva «Encabezados y pies de página» y deja el tamaño en A5. `?imprimir` en la URL muestra ese texto continuo en pantalla.
- **Buscadores y lectores de pantalla:** el HTML trae el texto completo ya escrito; solo la animación de página se carga desde un CDN. Si JavaScript falla, el libro se lee como una columna normal.
